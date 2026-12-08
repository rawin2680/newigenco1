import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { randomUUID } from 'node:crypto'
import { Pool } from 'pg'
import { hashPassword } from './auth'
import { getDatabaseUrl } from './databaseUrl'

let pool: Pool | null = null
let initPromise: Promise<void> | null = null

export const getDbPool = (): Pool => {
  if (!pool) {
    const connectionString =
      getDatabaseUrl() ||
      `postgres://${process.env.POSTGRES_USER || 'strapi_user'}:${process.env.POSTGRES_PASSWORD || 'strapi_secure_pass'}@${process.env.POSTGRES_HOST || 'postgres'}:${process.env.POSTGRES_PORT || '5432'}/${process.env.POSTGRES_DB || 'strapi_db'}`
    const isLocalDocker =
      connectionString.includes('@postgres:') ||
      connectionString.includes('@localhost:') ||
      connectionString.includes('@127.0.0.1:')
    const disableSsl = connectionString.includes('sslmode=disable')
    const useSsl = !disableSsl && (!isLocalDocker || connectionString.includes('sslmode=require') || process.env.VERCEL === '1')
    const isNeon = URL.parse(connectionString)?.hostname.endsWith('.neon.tech')

    pool = new Pool({
      connectionString,
      ...(useSsl ? { ssl: { rejectUnauthorized: Boolean(isNeon) } } : {}),
      max: 5,
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 15000
    })
    pool.on('error', () => {
      pool = null
    })
  }
  return pool
}

const seedFromBackupsIfEmpty = async (db: Pool) => {
  // 1. Ensure default adminsystem user exists & has adminsystem role
  const email = (process.env.ADMIN_EMAIL || 'thanaponlnw007@gmail.com').trim().toLowerCase()
  const adminCount = await db.query<{ count: string }>('SELECT COUNT(*) AS count FROM cms_admin_users')
  const password = process.env.ADMIN_PASSWORD
  if (Number(adminCount.rows[0]?.count || 0) === 0 && !password) {
    console.warn('[db] No admin user yet and ADMIN_PASSWORD is not set: first admin not created')
  } else if (Number(adminCount.rows[0]?.count || 0) === 0 && password) {
    await db.query(
      `INSERT INTO cms_admin_users (email, firstname, lastname, role, password_hash)
       VALUES ($1, $2, $3, 'adminsystem', $4)
       ON CONFLICT (email) DO NOTHING`,
      [email, 'Thanapon', 'Admin', hashPassword(password)]
    )
  } else {
    await db.query(
      `UPDATE cms_admin_users SET role = 'adminsystem' WHERE LOWER(email) = $1`,
      [email]
    )
  }

  // 2. Load Strapi backup JSON if available
  const backupPath = resolve(process.cwd(), 'server/data/strapi-backup.json')
  let backup: any = null
  try {
    const raw = await readFile(backupPath, 'utf8')
    backup = JSON.parse(raw.replace(/^\uFEFF/, ''))
  } catch {
    backup = null
  }

  if (backup) {
    // Products
    const prodCount = await db.query<{ count: string }>('SELECT COUNT(*) AS count FROM cms_products')
    if (Number(prodCount.rows[0]?.count || 0) === 0 && Array.isArray(backup.products)) {
      const seen = new Set<string>()
      for (const p of backup.products) {
        const docId = p.documentId || randomUUID()
        if (seen.has(docId)) continue
        seen.add(docId)
        const imageUrl = p.image?.url || p.image?.data?.attributes?.url || ''
        await db.query(
          `INSERT INTO cms_products (document_id, name, slug, category, short_desc, full_details, badge, sort_order, image_url, features, blocks, published_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11::jsonb, $12)
           ON CONFLICT (document_id) DO NOTHING`,
          [
            docId,
            p.name || 'Untitled Product',
            p.slug || null,
            p.category || 'Enterprise Software',
            p.shortDesc || '',
            p.fullDetails || '',
            p.badge || 'ENTERPRISE GRADE',
            Number(p.sortOrder ?? 0),
            imageUrl,
            JSON.stringify(Array.isArray(p.features) ? p.features : []),
            p.blocks ? JSON.stringify(p.blocks) : null,
            p.publishedAt ? new Date(p.publishedAt) : new Date()
          ]
        )
      }
    }

    // News Articles
    const newsCount = await db.query<{ count: string }>('SELECT COUNT(*) AS count FROM cms_news_articles')
    if (Number(newsCount.rows[0]?.count || 0) === 0 && Array.isArray(backup.news)) {
      const seen = new Set<string>()
      for (const n of backup.news) {
        const docId = n.documentId || randomUUID()
        if (seen.has(docId)) continue
        seen.add(docId)
        const coverUrl = n.coverImage?.url || n.coverImage?.data?.attributes?.url || ''
        await db.query(
          `INSERT INTO cms_news_articles (document_id, title, slug, category, date_text, read_time, excerpt, content, sort_order, cover_image_url, fallback_image_url, detail, published_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::jsonb, $13)
           ON CONFLICT (document_id) DO NOTHING`,
          [
            docId,
            n.title || 'Untitled News',
            n.slug || null,
            n.category || 'ข่าวประชาสัมพันธ์',
            n.dateText || '',
            n.readTime || '3 นาที',
            n.excerpt || '',
            n.content || '',
            Number(n.sortOrder ?? 0),
            coverUrl,
            n.fallbackImageUrl || '',
            n.detail ? JSON.stringify(n.detail) : null,
            n.publishedAt ? new Date(n.publishedAt) : new Date()
          ]
        )
      }
    }

    // Portfolio Cases
    const portCount = await db.query<{ count: string }>('SELECT COUNT(*) AS count FROM cms_portfolio_cases')
    if (Number(portCount.rows[0]?.count || 0) === 0 && Array.isArray(backup.portfolio)) {
      const seen = new Set<string>()
      for (const item of backup.portfolio) {
        const docId = item.documentId || randomUUID()
        if (seen.has(docId)) continue
        seen.add(docId)
        const coverUrl = item.coverImage?.url || item.coverImage?.data?.attributes?.url || ''
        await db.query(
          `INSERT INTO cms_portfolio_cases (document_id, title, client_name, category, metric_highlight, summary, cover_image_url, published_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           ON CONFLICT (document_id) DO NOTHING`,
          [
            docId,
            item.title || 'Portfolio Case',
            item.clientName || '',
            item.category || '',
            item.metricHighlight || '',
            item.summary || '',
            coverUrl,
            item.publishedAt ? new Date(item.publishedAt) : new Date()
          ]
        )
      }
    }

    // Contact Page
    const contactCount = await db.query<{ count: string }>('SELECT COUNT(*) AS count FROM cms_contact_page')
    if (Number(contactCount.rows[0]?.count || 0) === 0 && backup.contactPage) {
      await db.query(
        `INSERT INTO cms_contact_page (id, data) VALUES (1, $1::jsonb) ON CONFLICT (id) DO NOTHING`,
        [JSON.stringify(backup.contactPage)]
      )
    }
  }

  // 3. Load Inquiries backup JSON if available
  const inqPath = resolve(process.cwd(), 'server/data/inquiries-backup.json')
  try {
    const inqCount = await db.query<{ count: string }>('SELECT COUNT(*) AS count FROM cms_inquiries')
    if (Number(inqCount.rows[0]?.count || 0) === 0) {
      const raw = await readFile(inqPath, 'utf8')
      const cleaned = raw.replace(/^\uFEFF/, '').trim()
      if (cleaned && cleaned !== 'null') {
        const list = JSON.parse(cleaned)
        if (Array.isArray(list)) {
          for (const inq of list) {
            await db.query(
              `INSERT INTO cms_inquiries (document_id, name, email, phone, project_summary, status, created_at)
               VALUES ($1, $2, $3, $4, $5, $6, $7)
               ON CONFLICT (document_id) DO NOTHING`,
              [
                inq.document_id || inq.documentId || randomUUID(),
                inq.name || '',
                inq.email || '',
                inq.phone || '',
                inq.project_summary || inq.projectSummary || '',
                inq.status || 'new',
                inq.created_at ? new Date(inq.created_at) : new Date()
              ]
            )
          }
        }
      }
    }
  } catch {
    // Ignore if no inquiries backup
  }
}

export const ensureDbReady = async (): Promise<Pool> => {
  const db = getDbPool()
  if (!initPromise) {
    initPromise = (async () => {
      await db.query(`
        CREATE TABLE IF NOT EXISTS cms_admin_users (
          id SERIAL PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          firstname TEXT DEFAULT 'Admin',
          lastname TEXT DEFAULT 'IGENCO',
          role TEXT NOT NULL DEFAULT 'admin',
          password_hash TEXT NOT NULL,
          created_at TIMESTAMPTZ DEFAULT NOW()
        );

        ALTER TABLE cms_admin_users
          ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'admin';
        ALTER TABLE cms_admin_users
          ADD COLUMN IF NOT EXISTS google_subject TEXT;
        CREATE UNIQUE INDEX IF NOT EXISTS cms_admin_users_google_subject_key
          ON cms_admin_users (google_subject);

        CREATE TABLE IF NOT EXISTS cms_products (
          id SERIAL PRIMARY KEY,
          document_id TEXT UNIQUE NOT NULL,
          name TEXT NOT NULL,
          slug TEXT UNIQUE,
          category TEXT DEFAULT '',
          short_desc TEXT DEFAULT '',
          full_details TEXT DEFAULT '',
          badge TEXT DEFAULT 'ENTERPRISE GRADE',
          sort_order INTEGER DEFAULT 0,
          image_url TEXT DEFAULT '',
          features JSONB DEFAULT '[]'::jsonb,
          blocks JSONB,
          published_at TIMESTAMPTZ,
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS cms_news_articles (
          id SERIAL PRIMARY KEY,
          document_id TEXT UNIQUE NOT NULL,
          title TEXT NOT NULL,
          slug TEXT UNIQUE,
          category TEXT DEFAULT '',
          date_text TEXT DEFAULT '',
          read_time TEXT DEFAULT '',
          excerpt TEXT DEFAULT '',
          content TEXT DEFAULT '',
          sort_order INTEGER DEFAULT 0,
          cover_image_url TEXT DEFAULT '',
          fallback_image_url TEXT DEFAULT '',
          detail JSONB,
          published_at TIMESTAMPTZ,
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS cms_portfolio_cases (
          id SERIAL PRIMARY KEY,
          document_id TEXT UNIQUE NOT NULL,
          title TEXT NOT NULL,
          client_name TEXT DEFAULT '',
          category TEXT DEFAULT '',
          metric_highlight TEXT DEFAULT '',
          summary TEXT DEFAULT '',
          cover_image_url TEXT DEFAULT '',
          published_at TIMESTAMPTZ,
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS cms_inquiries (
          id SERIAL PRIMARY KEY,
          document_id TEXT UNIQUE NOT NULL,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          phone TEXT DEFAULT '',
          project_summary TEXT DEFAULT '',
          status TEXT DEFAULT 'new',
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS cms_contact_page (
          id INTEGER PRIMARY KEY DEFAULT 1,
          data JSONB NOT NULL,
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS cms_history_page (
          id INTEGER PRIMARY KEY DEFAULT 1,
          data JSONB NOT NULL,
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS cms_policy_page (
          id INTEGER PRIMARY KEY DEFAULT 1,
          data JSONB NOT NULL,
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS cms_values_page (
          id INTEGER PRIMARY KEY DEFAULT 1,
          data JSONB NOT NULL,
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS cms_careers_page (
          id INTEGER PRIMARY KEY DEFAULT 1,
          data JSONB NOT NULL,
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS cms_pdpa_page (
          id INTEGER PRIMARY KEY DEFAULT 1,
          data JSONB NOT NULL,
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS cms_location_page (
          id INTEGER PRIMARY KEY DEFAULT 1,
          data JSONB NOT NULL,
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS cms_navbar_config (
          id INTEGER PRIMARY KEY DEFAULT 1,
          data JSONB NOT NULL,
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS cms_media_files (
          id SERIAL PRIMARY KEY,
          url TEXT NOT NULL,
          name TEXT DEFAULT '',
          mime TEXT DEFAULT '',
          data BYTEA,
          size_bytes INTEGER,
          created_at TIMESTAMPTZ DEFAULT NOW()
        );

        ALTER TABLE cms_media_files
          ADD COLUMN IF NOT EXISTS data BYTEA,
          ADD COLUMN IF NOT EXISTS size_bytes INTEGER;

        CREATE TABLE IF NOT EXISTS activity_logs (
          id SERIAL PRIMARY KEY,
          actor_id INTEGER,
          actor_email TEXT NOT NULL DEFAULT 'system',
          actor_role TEXT NOT NULL DEFAULT 'system',
          action TEXT NOT NULL,
          entity TEXT NOT NULL,
          entity_id TEXT DEFAULT '',
          summary TEXT NOT NULL DEFAULT '',
          meta JSONB,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS activity_logs_created_at_idx ON activity_logs (created_at DESC);

        -- Fields carried over from Strapi (nullable, added 2026-12-02)
        ALTER TABLE cms_products
          ADD COLUMN IF NOT EXISTS seo_title TEXT,
          ADD COLUMN IF NOT EXISTS seo_description TEXT,
          ADD COLUMN IF NOT EXISTS detail_route TEXT,
          ADD COLUMN IF NOT EXISTS fallback_image_url TEXT;
        ALTER TABLE cms_news_articles
          ADD COLUMN IF NOT EXISTS seo_title TEXT,
          ADD COLUMN IF NOT EXISTS seo_description TEXT,
          ADD COLUMN IF NOT EXISTS blocks JSONB,
          ADD COLUMN IF NOT EXISTS legacy_id INTEGER;
        ALTER TABLE cms_portfolio_cases
          ADD COLUMN IF NOT EXISTS location TEXT,
          ADD COLUMN IF NOT EXISTS service_points TEXT,
          ADD COLUMN IF NOT EXISTS queue_mode TEXT,
          ADD COLUMN IF NOT EXISTS results JSONB,
          ADD COLUMN IF NOT EXISTS tags JSONB,
          ADD COLUMN IF NOT EXISTS fallback_image_url TEXT;
        ALTER TABLE cms_inquiries
          ADD COLUMN IF NOT EXISTS blueprint_spec TEXT,
          ADD COLUMN IF NOT EXISTS admin_note TEXT;

        -- Audit columns (added 2026-12-02): who created / updated / soft-deleted a row.
        -- Deleting an admin account keeps the rows and sets these ids to NULL.
        ALTER TABLE cms_products
          ADD COLUMN IF NOT EXISTS created_by_id INTEGER REFERENCES cms_admin_users(id) ON DELETE SET NULL,
          ADD COLUMN IF NOT EXISTS updated_by_id INTEGER REFERENCES cms_admin_users(id) ON DELETE SET NULL,
          ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ,
          ADD COLUMN IF NOT EXISTS deleted_by_id INTEGER REFERENCES cms_admin_users(id) ON DELETE SET NULL;
        ALTER TABLE cms_news_articles
          ADD COLUMN IF NOT EXISTS created_by_id INTEGER REFERENCES cms_admin_users(id) ON DELETE SET NULL,
          ADD COLUMN IF NOT EXISTS updated_by_id INTEGER REFERENCES cms_admin_users(id) ON DELETE SET NULL,
          ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ,
          ADD COLUMN IF NOT EXISTS deleted_by_id INTEGER REFERENCES cms_admin_users(id) ON DELETE SET NULL;
        ALTER TABLE cms_portfolio_cases
          ADD COLUMN IF NOT EXISTS created_by_id INTEGER REFERENCES cms_admin_users(id) ON DELETE SET NULL,
          ADD COLUMN IF NOT EXISTS updated_by_id INTEGER REFERENCES cms_admin_users(id) ON DELETE SET NULL,
          ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ,
          ADD COLUMN IF NOT EXISTS deleted_by_id INTEGER REFERENCES cms_admin_users(id) ON DELETE SET NULL;
        ALTER TABLE cms_inquiries
          ADD COLUMN IF NOT EXISTS created_by_id INTEGER REFERENCES cms_admin_users(id) ON DELETE SET NULL,
          ADD COLUMN IF NOT EXISTS updated_by_id INTEGER REFERENCES cms_admin_users(id) ON DELETE SET NULL,
          ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ,
          ADD COLUMN IF NOT EXISTS deleted_by_id INTEGER REFERENCES cms_admin_users(id) ON DELETE SET NULL;
        ALTER TABLE cms_media_files
          ADD COLUMN IF NOT EXISTS created_by_id INTEGER REFERENCES cms_admin_users(id) ON DELETE SET NULL;
        ALTER TABLE cms_contact_page
          ADD COLUMN IF NOT EXISTS updated_by_id INTEGER REFERENCES cms_admin_users(id) ON DELETE SET NULL;
        ALTER TABLE cms_admin_users
          ADD COLUMN IF NOT EXISTS created_by_id INTEGER REFERENCES cms_admin_users(id) ON DELETE SET NULL,
          ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW(),
          ADD COLUMN IF NOT EXISTS updated_by_id INTEGER REFERENCES cms_admin_users(id) ON DELETE SET NULL;

        -- Translations (added 2026-12-08): English / Chinese text per row.
        -- Shape: { "en": { "name": "...", ... }, "zh": { ... } }. Thai stays in the normal columns.
        ALTER TABLE cms_products ADD COLUMN IF NOT EXISTS translations JSONB;
        ALTER TABLE cms_news_articles ADD COLUMN IF NOT EXISTS translations JSONB;
        ALTER TABLE cms_portfolio_cases ADD COLUMN IF NOT EXISTS translations JSONB;
      `)
      await seedFromBackupsIfEmpty(db)
    })().catch((err) => {
      initPromise = null
      throw err
    })
  }
  await initPromise
  return db
}
