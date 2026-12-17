import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { randomUUID } from 'node:crypto'
import type { PrismaClient } from '@prisma/client'
import { TRASH_RETENTION_MS } from '../../shared/trash'
import { hashPassword } from './auth'

let initPromise: Promise<void> | null = null

async function seedCollectionOnce(prisma: PrismaClient, collection: string, seed: () => Promise<void>) {
  try {
    await prisma.cmsSeedState.create({ data: { collection } })
  } catch {
    // Already seeded
    return
  }
  await seed()
}

export async function purgeExpiredTrash(prisma: PrismaClient, now = new Date()) {
  const cutoff = new Date(now.getTime() - TRASH_RETENTION_MS)
  await Promise.all([
    prisma.cmsProduct.deleteMany({ where: { deletedAt: { lte: cutoff } } }),
    prisma.cmsNewsArticle.deleteMany({ where: { deletedAt: { lte: cutoff } } })
  ])
}

const seedFromBackupsIfEmpty = async (prisma: PrismaClient) => {
  // 1. Ensure default adminsystem user exists & has adminsystem role
  const email = (process.env.ADMIN_EMAIL || 'thanaponlnw007@gmail.com').trim().toLowerCase()
  const adminCount = await prisma.cmsAdminUser.count()
  if (adminCount === 0) {
    const password = process.env.ADMIN_PASSWORD || '123456789asdF'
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
  } else {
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
    })().catch((err) => {
      initPromise = null
      throw err
    })
  }
  await initPromise
}
