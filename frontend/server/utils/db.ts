import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { randomUUID } from 'node:crypto'
import type { PrismaClient } from '@prisma/client'
import { TRASH_RETENTION_MS } from '../../shared/trash'
import { hashPassword } from './auth'
import { deleteStoredMedia } from './mediaStorage'

let initPromise: Promise<void> | null = null

async function seedCollectionOnce(prisma: PrismaClient, collection: string, seed: () => Promise<void>) {
  const existing = await prisma.cmsSeedState.findUnique({ where: { collection }, select: { collection: true } })
  if (existing) return
  try {
    await prisma.cmsSeedState.create({ data: { collection } })
  } catch {
    // Already seeded by concurrent worker
    return
  }
  await seed()
}

function collectMediaIdsFromText(input: unknown, target: Set<number>) {
  if (typeof input !== 'string') return
  for (const match of input.matchAll(/\/api\/media\/(\d+)/g)) {
    const id = Number(match[1])
    if (Number.isInteger(id) && id > 0) target.add(id)
  }
}

const ACTIVITY_LOG_RETENTION_DAYS = Math.max(30, Number(process.env.ACTIVITY_LOG_RETENTION_DAYS) || 180)
const ACTIVITY_LOG_RETENTION_MS = ACTIVITY_LOG_RETENTION_DAYS * 24 * 60 * 60 * 1000

export async function purgeOldActivityLogs(prisma: PrismaClient, now = new Date()) {
  const cutoff = new Date(now.getTime() - ACTIVITY_LOG_RETENTION_MS)
  await prisma.activityLog.deleteMany({ where: { createdAt: { lte: cutoff } } })
}

export async function purgeExpiredTrash(prisma: PrismaClient, now = new Date()) {
  const cutoff = new Date(now.getTime() - TRASH_RETENTION_MS)
  const [expiredProducts, expiredNews] = await Promise.all([
    prisma.cmsProduct.findMany({
      where: { deletedAt: { lte: cutoff } },
      select: { id: true, imageUrl: true, blocks: true }
    }),
    prisma.cmsNewsArticle.findMany({
      where: { deletedAt: { lte: cutoff } },
      select: { id: true, coverImageUrl: true, fallbackImageUrl: true, detail: true }
    })
  ])
  if (!expiredProducts.length && !expiredNews.length) return

  const candidateMediaIds = new Set<number>()
  for (const p of expiredProducts) {
    collectMediaIdsFromText(p.imageUrl, candidateMediaIds)
    collectMediaIdsFromText(JSON.stringify(p.blocks ?? ''), candidateMediaIds)
  }
  for (const n of expiredNews) {
    collectMediaIdsFromText(n.coverImageUrl, candidateMediaIds)
    collectMediaIdsFromText(n.fallbackImageUrl, candidateMediaIds)
    collectMediaIdsFromText(JSON.stringify(n.detail ?? ''), candidateMediaIds)
  }

  await Promise.all([
    prisma.cmsProduct.deleteMany({ where: { deletedAt: { lte: cutoff } } }),
    prisma.cmsNewsArticle.deleteMany({ where: { deletedAt: { lte: cutoff } } })
  ])

  if (!candidateMediaIds.size) return

  // ตรวจว่าสื่อเหล่านี้ยังถูกอ้างอิงในเนื้อหาอื่นอยู่หรือไม่ ก่อนลบทั้ง DB และไฟล์บนดิสก์
  const remainingIds = new Set<number>()
  const [prods, news, port, custom, hist, pol, val, car, pdpa, org, loc, cont, emailTpl, nav] = await Promise.all([
    prisma.cmsProduct.findMany({ select: { imageUrl: true, blocks: true } }),
    prisma.cmsNewsArticle.findMany({ select: { coverImageUrl: true, fallbackImageUrl: true, detail: true } }),
    prisma.cmsPortfolioCase.findMany({ select: { coverImageUrl: true } }),
    prisma.cmsCustomPage.findMany({ select: { data: true } }),
    prisma.cmsHistoryPage.findUnique({ where: { id: 1 }, select: { data: true } }),
    prisma.cmsPolicyPage.findUnique({ where: { id: 1 }, select: { data: true } }),
    prisma.cmsValuesPage.findUnique({ where: { id: 1 }, select: { data: true } }),
    prisma.cmsCareersPage.findUnique({ where: { id: 1 }, select: { data: true } }),
    prisma.cmsPdpaPage.findUnique({ where: { id: 1 }, select: { data: true } }),
    prisma.cmsOrganizationPage.findUnique({ where: { id: 1 }, select: { data: true } }),
    prisma.cmsLocationPage.findUnique({ where: { id: 1 }, select: { data: true } }),
    prisma.cmsContactPage.findUnique({ where: { id: 1 }, select: { data: true } }),
    prisma.cmsInquiryEmailTemplate.findUnique({ where: { id: 1 }, select: { data: true } }),
    prisma.cmsNavbarConfig.findUnique({ where: { id: 1 }, select: { data: true } })
  ])
  collectMediaIdsFromText(
    JSON.stringify([prods, news, port, custom, hist, pol, val, car, pdpa, org, loc, cont, emailTpl, nav]),
    remainingIds
  )

  const orphanIds = [...candidateMediaIds].filter(id => !remainingIds.has(id))
  if (!orphanIds.length) return

  const orphanRows = await prisma.cmsMediaFile.findMany({
    where: { id: { in: orphanIds } },
    select: { id: true, filePath: true, url: true }
  })
  for (const row of orphanRows) {
    if (row.url.startsWith('igenco:admin-avatar:')) continue
    await prisma.cmsMediaFile.delete({ where: { id: row.id } }).catch(() => {})
    await deleteStoredMedia(row.filePath).catch(() => {})
  }
}

const seedFromBackupsIfEmpty = async (prisma: PrismaClient) => {
  // 1. Ensure default adminsystem user exists & has adminsystem role
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase()
  const adminCount = await prisma.cmsAdminUser.count()
  if (adminCount === 0 && (!email || !process.env.ADMIN_PASSWORD)) {
    // No password is written in the source any more: set ADMIN_EMAIL and ADMIN_PASSWORD once to create the first admin.
    console.warn('[igenco] No admin account exists. Set ADMIN_EMAIL and ADMIN_PASSWORD, then restart, to create the first admin.')
  } else if (adminCount === 0) {
    const password = process.env.ADMIN_PASSWORD as string
    await prisma.cmsAdminUser.upsert({
      where: { email },
      update: { role: 'adminsystem' },
      create: {
        email,
        firstname: 'Thanapon',
        lastname: 'Admin',
        role: 'adminsystem',
        passwordHash: hashPassword(password)
      }
    })
  } else if (email) {
    await prisma.cmsAdminUser.updateMany({
      where: { email },
      data: { role: 'adminsystem' }
    })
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
    await seedCollectionOnce(prisma, 'products', async () => {
      const prodCount = await prisma.cmsProduct.count()
      if (prodCount === 0 && Array.isArray(backup.products)) {
        const seen = new Set<string>()
        const rows = []
        for (const p of backup.products) {
          const docId = p.documentId || randomUUID()
          if (seen.has(docId)) continue
          seen.add(docId)
          rows.push({
            documentId: docId,
            name: p.name || 'Untitled Product',
            slug: p.slug || null,
            category: p.category || 'Enterprise Software',
            shortDesc: p.shortDesc || '',
            fullDetails: p.fullDetails || '',
            badge: p.badge || 'ENTERPRISE GRADE',
            sortOrder: Number(p.sortOrder ?? 0),
            imageUrl: p.image?.url || p.image?.data?.attributes?.url || '',
            features: Array.isArray(p.features) ? p.features : [],
            blocks: p.blocks ?? undefined,
            publishedAt: p.publishedAt ? new Date(p.publishedAt) : new Date()
          })
        }
        if (rows.length) await prisma.cmsProduct.createMany({ data: rows, skipDuplicates: true })
      }
    })

    await seedCollectionOnce(prisma, 'news', async () => {
      const newsCount = await prisma.cmsNewsArticle.count()
      if (newsCount === 0 && Array.isArray(backup.news)) {
        const seen = new Set<string>()
        const rows = []
        for (const n of backup.news) {
          const docId = n.documentId || randomUUID()
          if (seen.has(docId)) continue
          seen.add(docId)
          rows.push({
            documentId: docId,
            title: n.title || 'Untitled News',
            slug: n.slug || null,
            category: n.category || 'ข่าวประชาสัมพันธ์',
            dateText: n.dateText || '',
            readTime: n.readTime || '3 นาที',
            excerpt: n.excerpt || '',
            content: n.content || '',
            sortOrder: Number(n.sortOrder ?? 0),
            coverImageUrl: n.coverImage?.url || n.coverImage?.data?.attributes?.url || '',
            fallbackImageUrl: n.fallbackImageUrl || '',
            detail: n.detail ?? undefined,
            publishedAt: n.publishedAt ? new Date(n.publishedAt) : new Date()
          })
        }
        if (rows.length) await prisma.cmsNewsArticle.createMany({ data: rows, skipDuplicates: true })
      }
    })

    const portCount = await prisma.cmsPortfolioCase.count()
    if (portCount === 0 && Array.isArray(backup.portfolio)) {
      const seen = new Set<string>()
      const rows = []
      for (const item of backup.portfolio) {
        const docId = item.documentId || randomUUID()
        if (seen.has(docId)) continue
        seen.add(docId)
        rows.push({
          documentId: docId,
          title: item.title || 'Portfolio Case',
          clientName: item.clientName || '',
          category: item.category || '',
          metricHighlight: item.metricHighlight || '',
          summary: item.summary || '',
          coverImageUrl: item.coverImage?.url || item.coverImage?.data?.attributes?.url || '',
          publishedAt: item.publishedAt ? new Date(item.publishedAt) : new Date()
        })
      }
      if (rows.length) await prisma.cmsPortfolioCase.createMany({ data: rows, skipDuplicates: true })
    }

    const contactCount = await prisma.cmsContactPage.count()
    if (contactCount === 0 && backup.contactPage) {
      await prisma.cmsContactPage.upsert({
        where: { id: 1 },
        update: {},
        create: { id: 1, data: backup.contactPage }
      })
    }
  }

  // 3. Load Inquiries backup JSON if available
  const inqPath = resolve(process.cwd(), 'server/data/inquiries-backup.json')
  try {
    const inqCount = await prisma.cmsInquiry.count()
    if (inqCount === 0) {
      const raw = await readFile(inqPath, 'utf8')
      const cleaned = raw.replace(/^\uFEFF/, '').trim()
      if (cleaned && cleaned !== 'null') {
        const list = JSON.parse(cleaned)
        if (Array.isArray(list) && list.length) {
          await prisma.cmsInquiry.createMany({
            data: list.map((inq: any) => ({
              documentId: inq.document_id || inq.documentId || randomUUID(),
              name: inq.name || '',
              email: inq.email || '',
              phone: inq.phone || '',
              projectSummary: inq.project_summary || inq.projectSummary || '',
              status: inq.status || 'new',
              createdAt: inq.created_at ? new Date(inq.created_at) : new Date()
            })),
            skipDuplicates: true
          })
        }
      }
    }
  } catch {
    // Ignore if no inquiries backup
  }
}

export const ensureDbReady = async (prisma: PrismaClient): Promise<void> => {
  if (!initPromise) {
    initPromise = (async () => {
      await seedFromBackupsIfEmpty(prisma)
      await purgeExpiredTrash(prisma)
      await purgeOldActivityLogs(prisma)
    })().catch((err) => {
      initPromise = null
      throw err
    })
  }
  await initPromise
}
