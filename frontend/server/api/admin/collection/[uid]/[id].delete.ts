import { defineEventHandler, getRouterParam, createError } from 'h3'
import { requireAdminSystemUser } from '../../../../utils/auth'
import { getPrisma } from '../../../../utils/prisma'
import { logActivity } from '../../../../utils/activityLog'
import { actorId } from '../../../../utils/audit'

const whereByDocOrId = (idParam: string) =>
  /^\d+$/.test(idParam) ? { OR: [{ documentId: idParam }, { id: Number(idParam) }] } : { documentId: idParam }

export default defineEventHandler(async (event) => {
  const actor = requireAdminSystemUser(event)
  const uid = decodeURIComponent(getRouterParam(event, 'uid') || '')
  const idParam = decodeURIComponent(getRouterParam(event, 'id') || '')
  const prisma = await getPrisma()
  const by = await actorId(prisma, actor)
  const where = whereByDocOrId(idParam)

  if (uid === 'api::product.product') {
    const cur = await prisma.cmsProduct.findFirst({ where: { ...where, deletedAt: null }, select: { id: true, name: true, documentId: true } })
    if (cur) {
      // soft delete: keep the row, hide it, free the slug for reuse
      await prisma.cmsProduct.update({ where: { id: cur.id }, data: { deletedAt: new Date(), deletedById: by, slug: null } })
      await logActivity(event, { actor, action: 'DELETE', entity: 'product', entityId: cur.documentId, summary: `ลบสินค้า "${cur.name}"` })
    }
    return { ok: true }
  }

  if (uid === 'api::news-article.news-article') {
    const cur = await prisma.cmsNewsArticle.findFirst({ where: { ...where, deletedAt: null }, select: { id: true, title: true, documentId: true } })
    if (cur) {
      await prisma.cmsNewsArticle.update({ where: { id: cur.id }, data: { deletedAt: new Date(), deletedById: by, slug: null } })
      await logActivity(event, { actor, action: 'DELETE', entity: 'news', entityId: cur.documentId, summary: `ลบข่าวสาร "${cur.title}"` })
    }
    return { ok: true }
  }

  if (uid === 'api::portfolio-case.portfolio-case') {
    const cur = await prisma.cmsPortfolioCase.findFirst({ where: { ...where, deletedAt: null }, select: { id: true, title: true, documentId: true } })
    if (cur) {
      await prisma.cmsPortfolioCase.update({ where: { id: cur.id }, data: { deletedAt: new Date(), deletedById: by } })
      await logActivity(event, { actor, action: 'DELETE', entity: 'portfolio', entityId: cur.documentId, summary: `ลบผลงาน "${cur.title}"` })
    }
    return { ok: true }
  }

  if (uid === 'api::inquiry.inquiry') {
    const cur = await prisma.cmsInquiry.findFirst({ where: { ...where, deletedAt: null }, select: { id: true, name: true, documentId: true } })
    if (cur) {
      await prisma.cmsInquiry.update({ where: { id: cur.id }, data: { deletedAt: new Date(), deletedById: by } })
      await logActivity(event, { actor, action: 'DELETE', entity: 'inquiry', entityId: cur.documentId, summary: `ลบข้อความติดต่อจาก "${cur.name}"` })
    }
    return { ok: true }
  }

  throw createError({ statusCode: 400, statusMessage: `Unsupported collection: ${uid}` })
})
