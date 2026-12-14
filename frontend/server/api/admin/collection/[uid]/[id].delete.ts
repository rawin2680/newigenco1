import { defineEventHandler, getRouterParam, createError } from 'h3'
import { requireAdminSystemUser, requireAdminUser } from '../../../../utils/auth'
import { getPrisma } from '../../../../utils/prisma'
import { logActivity } from '../../../../utils/activityLog'

const whereByDocOrId = (idParam: string) =>
  /^\d+$/.test(idParam) ? { OR: [{ documentId: idParam }, { id: Number(idParam) }] } : { documentId: idParam }

export default defineEventHandler(async (event) => {
  const uid = decodeURIComponent(getRouterParam(event, 'uid') || '')
  const movesToTrash = uid === 'api::product.product' || uid === 'api::news-article.news-article'
  const actor = movesToTrash ? requireAdminUser(event) : requireAdminSystemUser(event)
  const idParam = decodeURIComponent(getRouterParam(event, 'id') || '')
  const prisma = await getPrisma()
  const where = whereByDocOrId(idParam)

  if (uid === 'api::product.product') {
    const cur = await prisma.cmsProduct.findFirst({ where: { ...where, deletedAt: null }, select: { id: true, name: true, documentId: true } })
    if (cur) {
      const moved = await prisma.cmsProduct.updateMany({
        where: { id: cur.id, deletedAt: null },
        data: { deletedAt: new Date(), publishedAt: null }
      })
      if (!moved.count) return { ok: true }
      await logActivity(event, { actor, action: 'DELETE', entity: 'product', entityId: cur.documentId, summary: `ย้ายสินค้า "${cur.name}" ไปถังขยะ` })
    }
    return { ok: true }
  }

  if (uid === 'api::news-article.news-article') {
    const cur = await prisma.cmsNewsArticle.findFirst({ where: { ...where, deletedAt: null }, select: { id: true, title: true, documentId: true } })
    if (cur) {
      const moved = await prisma.cmsNewsArticle.updateMany({
        where: { id: cur.id, deletedAt: null },
        data: { deletedAt: new Date(), publishedAt: null }
      })
      if (!moved.count) return { ok: true }
      await logActivity(event, { actor, action: 'DELETE', entity: 'news', entityId: cur.documentId, summary: `ย้ายข่าวสาร "${cur.title}" ไปถังขยะ` })
    }
    return { ok: true }
  }

  if (uid === 'api::portfolio-case.portfolio-case') {
    const cur = await prisma.cmsPortfolioCase.findFirst({ where, select: { id: true, title: true, documentId: true } })
    if (cur) {
      await prisma.cmsPortfolioCase.delete({ where: { id: cur.id } })
      await logActivity(event, { actor, action: 'DELETE', entity: 'portfolio', entityId: cur.documentId, summary: `ลบผลงาน "${cur.title}"` })
    }
    return { ok: true }
  }

  if (uid === 'api::inquiry.inquiry') {
    const cur = await prisma.cmsInquiry.findFirst({ where, select: { id: true, name: true, documentId: true } })
    if (cur) {
      await prisma.cmsInquiry.delete({ where: { id: cur.id } })
      await logActivity(event, { actor, action: 'DELETE', entity: 'inquiry', entityId: cur.documentId, summary: `ลบข้อความติดต่อจาก "${cur.name}"` })
    }
    return { ok: true }
  }

  throw createError({ statusCode: 400, statusMessage: `Unsupported collection: ${uid}` })
})
