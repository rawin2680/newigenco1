// Copy content from the old Strapi database (strapi_db, read-only) into the new cms_* tables (igenco_cms).
// Safe to run again: rows are matched by Strapi document_id (then slug/title), so a re-run updates instead of duplicating.
//
//   docker exec -w /app verdant_frontend node scripts/strapi-migration/migrate.mjs            # real run
//   docker exec -w /app -e DRY_RUN=1 verdant_frontend node scripts/strapi-migration/migrate.mjs  # rehearsal, rolls back
//
// Env: DATABASE_URL (target), SOURCE_DATABASE_URL (default: same server, database strapi_db),
//      UPLOADS_DIR (old Strapi public/uploads copy, default .strapi-migration/uploads), DRY_RUN=1
// Undo: pg_restore the backup taken before the run (see scripts/strapi-migration/README.md).
import pg from 'pg'
import { readFileSync, existsSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, basename } from 'node:path'

const base = process.env.DATABASE_URL || 'postgres://strapi_user:strapi_secure_pass@postgres:5432/igenco_cms'
const SRC = process.env.SOURCE_DATABASE_URL || base.replace(/\/[^/?]+(\?|$)/, '/strapi_db$1')
const DST = process.env.TARGET_DATABASE_URL || base
const UPLOADS_DIR = process.env.UPLOADS_DIR || '.strapi-migration/uploads'
const DRY = process.env.DRY_RUN === '1'
const MAX_BYTES = 1.5 * 1024 * 1024
if (SRC === DST) throw new Error('Source and target database are the same')

const report = { dryRun: DRY, startedAt: new Date().toISOString(), tables: {}, warnings: [] }
const warn = (m) => { report.warnings.push(m); console.warn('WARN', m) }

const src = new pg.Client({ connectionString: SRC })
const dst = new pg.Client({ connectionString: DST })
await src.connect(); await dst.connect()
await src.query('SET default_transaction_read_only = on') // never write to Strapi
const sq = async (sql, p) => (await src.query(sql, p)).rows
const dq = async (sql, p) => (await dst.query(sql, p)).rows
const srcTables = new Set((await sq(`select table_name from information_schema.tables where table_schema='public'`)).map(r => r.table_name))
const count = async (t) => Number((await dq(`select count(*)::int n from ${t}`))[0].n)

// Strapi 5 keeps a draft row and a published row per document. Take the published one (else the newest draft).
const latestPerDocument = async (table) => {
  if (!srcTables.has(table)) return []
  const rows = await sq(`select * from "${table}" order by document_id, (published_at is null), updated_at desc, id desc`)
  const out = new Map()
  for (const r of rows) if (!out.has(r.document_id)) out.set(r.document_id, r)
  report.tables[table] = { sourceRows: rows.length, sourceDocuments: out.size }
  return [...out.values()]
}
const json = (v) => (v === undefined || v === null ? null : JSON.stringify(v))

await dst.query('BEGIN')
try {
  // 1. New nullable columns (same as server/utils/db.ts)
  await dst.query(`
    ALTER TABLE cms_products ADD COLUMN IF NOT EXISTS seo_title TEXT, ADD COLUMN IF NOT EXISTS seo_description TEXT,
      ADD COLUMN IF NOT EXISTS detail_route TEXT, ADD COLUMN IF NOT EXISTS fallback_image_url TEXT;
    ALTER TABLE cms_news_articles ADD COLUMN IF NOT EXISTS seo_title TEXT, ADD COLUMN IF NOT EXISTS seo_description TEXT,
      ADD COLUMN IF NOT EXISTS blocks JSONB, ADD COLUMN IF NOT EXISTS legacy_id INTEGER;
    ALTER TABLE cms_portfolio_cases ADD COLUMN IF NOT EXISTS location TEXT, ADD COLUMN IF NOT EXISTS service_points TEXT,
      ADD COLUMN IF NOT EXISTS queue_mode TEXT, ADD COLUMN IF NOT EXISTS results JSONB, ADD COLUMN IF NOT EXISTS tags JSONB,
      ADD COLUMN IF NOT EXISTS fallback_image_url TEXT;
    ALTER TABLE cms_inquiries ADD COLUMN IF NOT EXISTS blueprint_spec TEXT, ADD COLUMN IF NOT EXISTS admin_note TEXT;`)

  const before = {}
  for (const t of ['cms_products', 'cms_news_articles', 'cms_portfolio_cases', 'cms_inquiries', 'cms_contact_page', 'cms_media_files', 'activity_logs', 'cms_admin_users']) before[t] = await count(t)
  report.before = before

  // 2. Images: Strapi files -> cms_media_files (bytes stored in the DB). Map every old /uploads URL to /api/media/<id>.
  const urlMap = new Map()
  const files = srcTables.has('files') ? await sq(`select * from files order by id`) : []
  const fileUrlById = new Map()
  let mediaNew = 0, mediaKept = 0, mediaMissing = 0
  for (const f of files) {
    const candidates = [{ url: f.url, size: Number(f.size) * 1024 }]
    for (const k of ['large', 'medium', 'small']) if (f.formats?.[k]?.url) candidates.push({ url: f.formats[k].url, size: Number(f.formats[k].size) * 1024 })
    let chosen = null
    for (const c of candidates) {
      const p = join(UPLOADS_DIR, basename(c.url))
      if (!existsSync(p)) continue
      const buf = readFileSync(p)
      if (buf.length <= MAX_BYTES) { chosen = { buf, url: c.url }; break }
    }
    if (!chosen) { mediaMissing++; warn(`image file not found or too big: ${f.url}`); continue }
    if (chosen.url !== f.url) warn(`${f.name}: original over 1.5 MB, used smaller Strapi version ${basename(chosen.url)}`)
    const existing = await dq(`select id from cms_media_files where name = $1 and size_bytes = $2 limit 1`, [f.name, chosen.buf.length])
    let id
    if (existing.length) { id = existing[0].id; mediaKept++ } else {
      id = (await dq(`insert into cms_media_files (url, name, mime, data, size_bytes, created_at) values ('', $1, $2, $3, $4, $5) returning id`,
        [f.name, f.mime, chosen.buf, chosen.buf.length, f.created_at || new Date()]))[0].id
      await dq(`update cms_media_files set url = $1 where id = $2`, [`/api/media/${id}`, id])
      mediaNew++
    }
    const newUrl = `/api/media/${id}`
    fileUrlById.set(f.id, newUrl)
    urlMap.set(f.url, newUrl)
    for (const v of Object.values(f.formats || {})) if (v?.url) urlMap.set(v.url, newUrl)
  }
  report.tables.files = { sourceRows: files.length, inserted: mediaNew, alreadyThere: mediaKept, missing: mediaMissing }

  const unknownUploads = new Set()
  const rewrite = (value) => {
    if (value === null || value === undefined) return value
    let s = typeof value === 'string' ? value : JSON.stringify(value)
    s = s.replace(/(?:https?:\/\/[^"'\s)]*?)?(\/uploads\/[^"'\s)\\]+)/g, (m, path) => {
      if (urlMap.has(path)) return urlMap.get(path)
      unknownUploads.add(path); return m
    })
    return typeof value === 'string' ? s : JSON.parse(s)
  }

  // Media relations (Strapi files_related_mph): which file belongs to which item/field
  const rel = srcTables.has('files_related_mph') ? await sq(`select * from files_related_mph order by "order" nulls last, id`) : []
  const mediaFor = async (type, table, row, field) => {
    const ids = (await sq(`select id from "${table}" where document_id = $1`, [row.document_id])).map(r => r.id)
    const hit = rel.find(r => r.related_type === type && r.field === field && ids.includes(r.related_id))
    return hit ? fileUrlById.get(hit.file_id) || null : null
  }

  // Find the target row: same Strapi document_id first, then slug, then title (rows seeded earlier from a JSON backup)
  const findTarget = async (table, row, tries) => {
    for (const [col, val] of tries) {
      if (val === null || val === undefined || val === '') continue
      const r = await dq(`select id from ${table} where ${col} = $1 order by id limit 1`, [val])
      if (r.length) return r[0].id
    }
    return null
  }
  const upsert = async (table, srcTable, row, tries, cols) => {
    const id = await findTarget(table, row, tries)
    const keys = Object.keys(cols)
    if (id) {
      await dq(`update ${table} set ${keys.map((k, i) => `${k} = $${i + 1}`).join(', ')} where id = $${keys.length + 1}`, [...keys.map(k => cols[k]), id])
      report.tables[srcTable].updated = (report.tables[srcTable].updated || 0) + 1
    } else {
      await dq(`insert into ${table} (${keys.join(', ')}) values (${keys.map((_, i) => `$${i + 1}`).join(', ')})`, keys.map(k => cols[k]))
      report.tables[srcTable].inserted = (report.tables[srcTable].inserted || 0) + 1
    }
  }

  // 3. Products
  for (const p of await latestPerDocument('products')) {
    const img = await mediaFor('api::product.product', 'products', p, 'image')
    const cols = {
      document_id: p.document_id, name: p.name || 'Untitled Product', slug: p.slug || null, category: p.category || '',
      short_desc: rewrite(p.short_desc) || '', full_details: rewrite(p.full_details) || '', badge: p.badge || '',
      sort_order: p.sort_order ?? 0, features: json(rewrite(p.features) ?? []), blocks: json(rewrite(p.blocks)),
      seo_title: p.seo_title, seo_description: p.seo_description, detail_route: p.detail_route,
      fallback_image_url: rewrite(p.fallback_image_url), published_at: p.published_at, created_at: p.created_at, updated_at: p.updated_at
    }
    if (img) cols.image_url = img
    await upsert('cms_products', 'products', p, [['document_id', p.document_id], ['slug', p.slug], ['name', p.name]], cols)
  }

  // 4. News
  for (const n of await latestPerDocument('news_articles')) {
    const img = await mediaFor('api::news-article.news-article', 'news_articles', n, 'coverImage')
    const cols = {
      document_id: n.document_id, title: n.title || 'Untitled News', slug: n.slug || null, category: n.category || '',
      date_text: n.date_text || '', read_time: n.read_time || '', excerpt: rewrite(n.excerpt) || '', content: rewrite(n.content) || '',
      sort_order: n.sort_order ?? 0, fallback_image_url: rewrite(n.fallback_image_url) || '', detail: json(rewrite(n.detail)),
      seo_title: n.seo_title, seo_description: n.seo_description, blocks: json(rewrite(n.blocks)), legacy_id: n.legacy_id,
      published_at: n.published_at, created_at: n.created_at, updated_at: n.updated_at
    }
    if (img) cols.cover_image_url = img
    await upsert('cms_news_articles', 'news_articles', n, [['document_id', n.document_id], ['slug', n.slug], ['title', n.title]], cols)
  }

  // 5. Portfolio (Strapi highlight -> metric_highlight, description -> summary)
  for (const c of await latestPerDocument('portfolio_cases')) {
    const img = await mediaFor('api::portfolio-case.portfolio-case', 'portfolio_cases', c, 'image')
    const cols = {
      document_id: c.document_id, title: c.title || 'Portfolio Case', client_name: c.client_name || '', category: c.category || '',
      metric_highlight: c.highlight || '', summary: rewrite(c.description) || '', location: c.location, service_points: c.service_points,
      queue_mode: c.queue_mode, results: json(rewrite(c.results)), tags: json(c.tags), fallback_image_url: rewrite(c.fallback_image_url),
      published_at: c.published_at, created_at: c.created_at, updated_at: c.updated_at
    }
    if (img) cols.cover_image_url = img
    await upsert('cms_portfolio_cases', 'portfolio_cases', c, [['document_id', c.document_id], ['title', c.title]], cols)
  }

  // 6. Inquiries (Strapi follow_up_status -> status)
  for (const i of await latestPerDocument('inquiries')) {
    await upsert('cms_inquiries', 'inquiries', i, [['document_id', i.document_id]], {
      document_id: i.document_id, name: i.name || '', email: i.email || '', phone: i.phone || '',
      project_summary: i.project_summary || '', blueprint_spec: i.blueprint_spec, admin_note: i.admin_note,
      status: i.follow_up_status || 'new', created_at: i.created_at, updated_at: i.updated_at
    })
  }

  // 7. Contact page (single row, JSON). Non-empty Strapi values win over what is there now.
  const contact = (await latestPerDocument('contact_pages'))[0]
  if (contact) {
    const camel = (k) => k.replace(/_([a-z])/g, (_, c) => c.toUpperCase())
    const skip = new Set(['id', 'created_by_id', 'updated_by_id', 'locale'])
    const data = {}
    for (const [k, v] of Object.entries(contact)) if (!skip.has(k)) data[camel(k)] = v
    const cur = (await dq(`select data from cms_contact_page where id = 1`))[0]?.data || {}
    const merged = { ...cur }
    for (const [k, v] of Object.entries(data)) if (v !== null && v !== '' || !(k in merged)) merged[k] = rewrite(v)
    await dq(`insert into cms_contact_page (id, data, updated_at) values (1, $1::jsonb, now())
              on conflict (id) do update set data = excluded.data, updated_at = now()`, [JSON.stringify(merged)])
    report.tables.contact_pages.upserted = 1
  }

  // 8. Activity logs (Strapi login history). Marked meta.strapiDocumentId so a re-run skips them.
  if (srcTables.has('activity_logs')) {
    const logs = await sq(`select * from activity_logs order by id`)
    let added = 0
    for (const l of logs) {
      const exists = await dq(`select 1 from activity_logs where meta->>'strapiDocumentId' = $1 limit 1`, [l.document_id])
      if (exists.length) continue
      await dq(`insert into activity_logs (actor_email, actor_role, action, entity, entity_id, summary, meta, created_at)
                values ($1, 'strapi-admin', $2, $3, $4, $5, $6::jsonb, $7)`,
        [l.user_email || 'system', String(l.action || 'unknown').toUpperCase(), l.entity_type === 'admin::user' ? 'auth' : (l.entity_type || 'strapi'),
          l.entity_id || '', `[ระบบเดิม Strapi] ${l.action || ''} ${l.entity_title || ''} (${l.status || ''})`.trim(),
          JSON.stringify({ source: 'strapi', strapiDocumentId: l.document_id, ip: l.ip_address, changes: l.changes ?? null }), l.created_at])
      added++
    }
    report.tables.activity_logs = { sourceRows: logs.length, inserted: added, alreadyThere: logs.length - added }
  }

  // Admin users are NOT copied: Strapi uses bcrypt, the new login uses scrypt, so old passwords would not work.
  if (srcTables.has('admin_users')) {
    const admins = await sq(`select email from admin_users order by id`)
    report.tables.admin_users = { sourceRows: admins.length, skipped: admins.map(a => a.email) }
  }
  if (unknownUploads.size) warn(`links to old Strapi images that do not exist any more: ${[...unknownUploads].join(', ')}`)

  const after = {}
  for (const t of Object.keys(before)) after[t] = await count(t)
  report.after = after
  await dst.query(DRY ? 'ROLLBACK' : 'COMMIT')
} catch (e) {
  await dst.query('ROLLBACK')
  console.error('FAILED, nothing was written:', e)
  process.exitCode = 1
}
await src.end(); await dst.end()
mkdirSync('.strapi-migration', { recursive: true })
writeFileSync(`.strapi-migration/report${DRY ? '-dry' : ''}.json`, JSON.stringify(report, null, 2))
console.log(JSON.stringify(report, null, 2))
