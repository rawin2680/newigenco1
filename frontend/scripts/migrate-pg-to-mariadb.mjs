import pg from 'pg'
import { PrismaClient } from '@prisma/client'

const sourceUrl = process.env.SOURCE_PG_URL
const targetUrl = process.env.DATABASE_URL

if (!sourceUrl || !targetUrl) {
  console.error('Usage: SOURCE_PG_URL=postgres://... DATABASE_URL=mysql://... node scripts/migrate-pg-to-mariadb.mjs')
  process.exit(1)
}

const isNeon = sourceUrl.includes('.neon.tech')
const pgPool = new pg.Pool({
  connectionString: sourceUrl,
  ...(isNeon || sourceUrl.includes('sslmode=require') ? { ssl: { rejectUnauthorized: Boolean(isNeon) } } : {})
})
const prisma = new PrismaClient({ datasourceUrl: targetUrl })

async function safeQuery(sql) {
  try {
    const res = await pgPool.query(sql)
    return res.rows
  } catch (err) {
    if (err && err.code === '42P01') return [] // table does not exist on source
    throw err
  }
}

async function migrateSingleton(table, model) {
  const rows = await safeQuery(`SELECT id, data, updated_at FROM ${table} ORDER BY id`)
  for (const r of rows) {
    await model.upsert({
      where: { id: r.id },
      update: { data: r.data, updatedAt: r.updated_at || new Date() },
      create: { id: r.id, data: r.data, updatedAt: r.updated_at || new Date() }
    })
  }
  const count = await model.count()
  console.log(`${table}: source=${rows.length}, target=${count}`)
}

async function run() {
  // 1. Admin users
  const users = await safeQuery('SELECT * FROM cms_admin_users ORDER BY id')
  for (const u of users) {
    await prisma.cmsAdminUser.upsert({
      where: { id: u.id },
      update: {
        email: u.email,
        firstname: u.firstname,
        lastname: u.lastname,
        role: u.role,
        passwordHash: u.password_hash,
        googleSubject: u.google_subject,
        createdAt: u.created_at
      },
      create: {
        id: u.id,
        email: u.email,
        firstname: u.firstname,
        lastname: u.lastname,
        role: u.role,
        passwordHash: u.password_hash,
        googleSubject: u.google_subject,
        createdAt: u.created_at
      }
    })
  }
  console.log(`cms_admin_users: source=${users.length}, target=${await prisma.cmsAdminUser.count()}`)

  // 2. Products
  const products = await safeQuery('SELECT * FROM cms_products ORDER BY id')
  for (const p of products) {
    await prisma.cmsProduct.upsert({
      where: { id: p.id },
      update: {
        documentId: p.document_id,
        name: p.name,
        slug: p.slug,
        category: p.category,
        shortDesc: p.short_desc,
        fullDetails: p.full_details,
        badge: p.badge,
        sortOrder: p.sort_order,
        imageUrl: p.image_url,
        features: p.features ?? undefined,
        blocks: p.blocks ?? undefined,
        translations: p.translations ?? undefined,
        deletedAt: p.deleted_at,
        publishedAt: p.published_at,
        createdAt: p.created_at,
        updatedAt: p.updated_at
      },
      create: {
        id: p.id,
        documentId: p.document_id,
        name: p.name,
        slug: p.slug,
        category: p.category,
        shortDesc: p.short_desc,
        fullDetails: p.full_details,
        badge: p.badge,
        sortOrder: p.sort_order,
        imageUrl: p.image_url,
        features: p.features ?? undefined,
        blocks: p.blocks ?? undefined,
        translations: p.translations ?? undefined,
        deletedAt: p.deleted_at,
        publishedAt: p.published_at,
        createdAt: p.created_at,
        updatedAt: p.updated_at
      }
    })
  }
  console.log(`cms_products: source=${products.length}, target=${await prisma.cmsProduct.count()}`)

  // 3. News articles
  const news = await safeQuery('SELECT * FROM cms_news_articles ORDER BY id')
  for (const n of news) {
    await prisma.cmsNewsArticle.upsert({
      where: { id: n.id },
      update: {
        documentId: n.document_id,
        title: n.title,
        slug: n.slug,
        category: n.category,
        dateText: n.date_text,
        readTime: n.read_time,
        excerpt: n.excerpt,
        content: n.content,
        sortOrder: n.sort_order,
        coverImageUrl: n.cover_image_url,
        fallbackImageUrl: n.fallback_image_url,
        detail: n.detail ?? undefined,
        translations: n.translations ?? undefined,
        deletedAt: n.deleted_at,
        publishedAt: n.published_at,
        createdAt: n.created_at,
        updatedAt: n.updated_at
      },
      create: {
        id: n.id,
        documentId: n.document_id,
        title: n.title,
        slug: n.slug,
        category: n.category,
        dateText: n.date_text,
        readTime: n.read_time,
        excerpt: n.excerpt,
        content: n.content,
        sortOrder: n.sort_order,
        coverImageUrl: n.cover_image_url,
        fallbackImageUrl: n.fallback_image_url,
        detail: n.detail ?? undefined,
        translations: n.translations ?? undefined,
        deletedAt: n.deleted_at,
        publishedAt: n.published_at,
        createdAt: n.created_at,
        updatedAt: n.updated_at
      }
    })
  }
  console.log(`cms_news_articles: source=${news.length}, target=${await prisma.cmsNewsArticle.count()}`)

  // 4. Portfolio cases
  const portfolio = await safeQuery('SELECT * FROM cms_portfolio_cases ORDER BY id')
  for (const c of portfolio) {
    await prisma.cmsPortfolioCase.upsert({
      where: { id: c.id },
      update: {
        documentId: c.document_id,
        title: c.title,
        clientName: c.client_name,
        category: c.category,
        metricHighlight: c.metric_highlight,
        summary: c.summary,
        coverImageUrl: c.cover_image_url,
        publishedAt: c.published_at,
        createdAt: c.created_at,
        updatedAt: c.updated_at
      },
      create: {
        id: c.id,
        documentId: c.document_id,
        title: c.title,
        clientName: c.client_name,
        category: c.category,
        metricHighlight: c.metric_highlight,
        summary: c.summary,
        coverImageUrl: c.cover_image_url,
        publishedAt: c.published_at,
        createdAt: c.created_at,
        updatedAt: c.updated_at
      }
    })
  }
  console.log(`cms_portfolio_cases: source=${portfolio.length}, target=${await prisma.cmsPortfolioCase.count()}`)

  // 5. Inquiries
  const inquiries = await safeQuery('SELECT * FROM cms_inquiries ORDER BY id')
  for (const i of inquiries) {
    await prisma.cmsInquiry.upsert({
      where: { id: i.id },
      update: {
        documentId: i.document_id,
        name: i.name,
        email: i.email,
        phone: i.phone,
        projectSummary: i.project_summary,
        status: i.status,
        adminNote: i.admin_note,
        lastRepliedAt: i.last_replied_at,
        createdAt: i.created_at,
        updatedAt: i.updated_at
      },
      create: {
        id: i.id,
        documentId: i.document_id,
        name: i.name,
        email: i.email,
        phone: i.phone,
        projectSummary: i.project_summary,
        status: i.status,
        adminNote: i.admin_note,
        lastRepliedAt: i.last_replied_at,
        createdAt: i.created_at,
        updatedAt: i.updated_at
      }
    })
  }
  console.log(`cms_inquiries: source=${inquiries.length}, target=${await prisma.cmsInquiry.count()}`)

  // 6. Singleton JSON pages
  await migrateSingleton('cms_contact_page', prisma.cmsContactPage)
  await migrateSingleton('cms_history_page', prisma.cmsHistoryPage)
  await migrateSingleton('cms_policy_page', prisma.cmsPolicyPage)
  await migrateSingleton('cms_values_page', prisma.cmsValuesPage)
  await migrateSingleton('cms_careers_page', prisma.cmsCareersPage)
  await migrateSingleton('cms_pdpa_page', prisma.cmsPdpaPage)
  await migrateSingleton('cms_organization_page', prisma.cmsOrganizationPage)
  await migrateSingleton('cms_location_page', prisma.cmsLocationPage)
  await migrateSingleton('cms_inquiry_email_template', prisma.cmsInquiryEmailTemplate)
  await migrateSingleton('cms_navbar_config', prisma.cmsNavbarConfig)

  // 7. Custom pages
  const customPages = await safeQuery('SELECT * FROM cms_custom_pages')
  for (const cp of customPages) {
    await prisma.cmsCustomPage.upsert({
      where: { slug: cp.slug },
      update: { title: cp.title, data: cp.data, updatedAt: cp.updated_at },
      create: { slug: cp.slug, title: cp.title, data: cp.data, updatedAt: cp.updated_at }
    })
  }
  console.log(`cms_custom_pages: source=${customPages.length}, target=${await prisma.cmsCustomPage.count()}`)

  // 8. Media files (including LONGBLOB binary data)
  const media = await safeQuery('SELECT * FROM cms_media_files ORDER BY id')
  for (const m of media) {
    await prisma.cmsMediaFile.upsert({
      where: { id: m.id },
      update: {
        url: m.url,
        name: m.name,
        mime: m.mime,
        data: m.data,
        sizeBytes: m.size_bytes,
        createdAt: m.created_at
      },
      create: {
        id: m.id,
        url: m.url,
        name: m.name,
        mime: m.mime,
        data: m.data,
        sizeBytes: m.size_bytes,
        createdAt: m.created_at
      }
    })
  }
  console.log(`cms_media_files: source=${media.length}, target=${await prisma.cmsMediaFile.count()}`)

  // 9. Activity logs
  const logs = await safeQuery('SELECT * FROM activity_logs ORDER BY id')
  for (const l of logs) {
    await prisma.activityLog.upsert({
      where: { id: l.id },
      update: {
        actorId: l.actor_id,
        actorEmail: l.actor_email,
        actorRole: l.actor_role,
        action: l.action,
        entity: l.entity,
        entityId: l.entity_id,
        summary: l.summary,
        meta: l.meta ?? undefined,
        createdAt: l.created_at
      },
      create: {
        id: l.id,
        actorId: l.actor_id,
        actorEmail: l.actor_email,
        actorRole: l.actor_role,
        action: l.action,
        entity: l.entity,
        entityId: l.entity_id,
        summary: l.summary,
        meta: l.meta ?? undefined,
        createdAt: l.created_at
      }
    })
  }
  console.log(`activity_logs: source=${logs.length}, target=${await prisma.activityLog.count()}`)

  // 10. Seed state & notification reads
  const seeds = await safeQuery('SELECT * FROM cms_seed_state')
  for (const s of seeds) {
    await prisma.cmsSeedState.upsert({
      where: { collection: s.collection },
      update: {},
      create: { collection: s.collection }
    })
  }
  console.log(`cms_seed_state: source=${seeds.length}, target=${await prisma.cmsSeedState.count()}`)

  const reads = await safeQuery('SELECT * FROM cms_inquiry_notification_reads')
  for (const r of reads) {
    await prisma.cmsInquiryNotificationRead.upsert({
      where: { adminId_inquiryId: { adminId: r.admin_id, inquiryId: r.inquiry_id } },
      update: { readAt: r.read_at },
      create: { adminId: r.admin_id, inquiryId: r.inquiry_id, readAt: r.read_at }
    })
  }
  console.log(`cms_inquiry_notification_reads: source=${reads.length}, target=${await prisma.cmsInquiryNotificationRead.count()}`)

  console.log('MIGRATION_COMPLETE')
}

run()
  .catch((err) => {
    console.error('MIGRATION_FAILED:', err)
    process.exitCode = 1
  })
  .finally(async () => {
    await pgPool.end()
    await prisma.$disconnect()
  })
