// Read-only: describe old Strapi DB (strapi_db) and new DB (igenco_cms). Writes .strapi-migration/inspect.json
import pg from 'pg'
import { writeFileSync, mkdirSync } from 'node:fs'
const base = process.env.DATABASE_URL || 'postgres://strapi_user:strapi_secure_pass@postgres:5432/igenco_cms'
const SRC = process.env.SOURCE_DATABASE_URL || base.replace(/\/[^/?]+(\?|$)/, '/strapi_db$1')
const DST = process.env.TARGET_DATABASE_URL || base
const out = { src: {}, dst: {} }
const q = async (c, sql, p) => (await c.query(sql, p)).rows
const src = new pg.Client({ connectionString: SRC }); await src.connect()
await src.query('SET default_transaction_read_only = on')
const tables = (await q(src, `select table_name from information_schema.tables where table_schema='public' order by 1`)).map(r => r.table_name)
out.src.tables = {}
for (const t of tables) {
  const cols = (await q(src, `select column_name, data_type from information_schema.columns where table_schema='public' and table_name=$1 order by ordinal_position`, [t])).map(r => `${r.column_name}:${r.data_type}`)
  const cnt = (await q(src, `select count(*)::int n from "${t}"`))[0].n
  out.src.tables[t] = { count: cnt, cols }
}
const pick = async (t, extra = '') => tables.includes(t) ? q(src, `select * from "${t}" ${extra}`) : null
const trunc = (row) => Object.fromEntries(Object.entries(row).map(([k, v]) => [k, typeof v === 'string' && v.length > 300 ? v.slice(0, 300) + `…(${v.length})` : (v && typeof v === 'object' && !(v instanceof Date) ? JSON.stringify(v).slice(0, 300) : v)]))
for (const t of ['products', 'news_articles', 'portfolio_cases', 'inquiries', 'contact_pages', 'capabilities', 'cases', 'files_related_mph', 'admin_users', 'admin_roles', 'admin_users_roles_lnk', 'activity_logs']) {
  const rows = await pick(t, 'order by 1')
  if (rows) out.src[t] = rows.map(trunc).map(r => { delete r.password; delete r.reset_password_token; delete r.registration_token; return r })
}
const files = await pick('files', 'order by id')
if (files) out.src.files = files.map(f => ({ id: f.id, document_id: f.document_id, name: f.name, url: f.url, mime: f.mime, size_kb: f.size, width: f.width, height: f.height, formats: f.formats ? Object.fromEntries(Object.entries(f.formats).map(([k, v]) => [k, v.url])) : null, published_at: f.published_at }))
await src.end()
const dst = new pg.Client({ connectionString: DST }); await dst.connect()
const dtables = (await q(dst, `select table_name from information_schema.tables where table_schema='public' order by 1`)).map(r => r.table_name)
out.dst.tables = {}
for (const t of dtables) out.dst.tables[t] = (await q(dst, `select count(*)::int n from "${t}"`))[0].n
for (const t of ['cms_products', 'cms_news_articles', 'cms_portfolio_cases', 'cms_inquiries']) if (dtables.includes(t)) out.dst[t] = (await q(dst, `select * from ${t} order by id`)).map(trunc)
if (dtables.includes('cms_media_files')) out.dst.cms_media_files = await q(dst, `select id,url,name,mime,size_bytes from cms_media_files order by id`)
if (dtables.includes('cms_admin_users')) out.dst.cms_admin_users = await q(dst, `select id,email,role,created_at from cms_admin_users order by id`)
if (dtables.includes('cms_contact_page')) out.dst.cms_contact_page = await q(dst, `select id,data,updated_at from cms_contact_page`)
await dst.end()
mkdirSync('.strapi-migration', { recursive: true })
writeFileSync('.strapi-migration/inspect.json', JSON.stringify(out, null, 1))
console.log('src tables:', Object.entries(out.src.tables).filter(([, v]) => v.count).map(([k, v]) => `${k}=${v.count}`).join(' '))
console.log('dst tables:', JSON.stringify(out.dst.tables))
