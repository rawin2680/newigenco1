import { defineEventHandler, getRouterParam, readBody, createError } from 'h3'
import { requireAdminUser } from '../../../../../utils/auth'
import { getPrisma } from '../../../../../utils/prisma'
import { logActivity } from '../../../../../utils/activityLog'
import { mapNewsRow, mapPortfolioRow, mapProductRow } from '../../../../../utils/mappers'
import { actorId } from '../../../../../utils/audit'

const whereByDocOrId = (idParam: string) =>
  /^\d+$/.test(idParam) ? { OR: [{ documentId: idParam }, { id: Number(idParam) }] } : { documentId: idParam }

export default defineEventHandler(async (event) => {
  const actor = requireAdminUser(event)
  const uid = decodeURIComponent(getRouterParam(event, 'uid') || '')
  const idParam = decodeURIComponent(getRouterParam(event, 'id') || '')
  const body = await readBody<{ action?: 'publish' | 'unpublish' }>(event).catch(() => ({}))
  const isUnpublish = body?.action === 'unpublish'
  const nextPublishedAt = isUnpublish ? null : new Date()
  const prisma = await getPrisma()
  const by = await actorId(prisma, actor)
  const where = whereByDocOrId(idParam)

  if (uid === 'api::product.product') {
    const cur = await prisma.cmsProduct.findFirst({ where: { ...where, deletedAt: null } })
    if (!cur) throw createError({ statusCode: 404, statusMessage: 'ไม่พบรายการที่ต้องการอัปเดตสถานะ' })
    const updated = await prisma.cmsProduct.update({
      where: { id: cur.id },
      data: { publishedAt: nextPublishedAt, updatedAt: new Date(), updatedById: by }
    })
    await logActivity(event, {
      actor,
      action: isUnpublish ? 'UNPUBLISH' : 'PUBLISH',
      entity: 'product',
      entityId: updated.documentId,
      summary: `${isUnpublish ? 'ซ่อน' : 'เผยแพร่'}สินค้า "${updated.name}"`
    })
    return { data: mapProductRow(updated) }
  }

  if (uid === 'api::news-article.news-article') {
    const cur = await prisma.cmsNewsArticle.findFirst({ where: { ...where, deletedAt: null } })
    if (!cur) throw createError({ statusCode: 404, statusMessage: 'ไม่พบรายการที่ต้องการอัปเดตสถานะ' })
    const updated = await prisma.cmsNewsArticle.update({
      where: { id: cur.id },
      data: { publishedAt: nextPublishedAt, updatedAt: new Date(), updatedById: by }
    })
    await logActivity(event, {
      actor,
      action: isUnpublish ? 'UNPUBLISH' : 'PUBLISH',
      entity: 'news',
      entityId: updated.documentId,
      summary: `${isUnpublish ? 'ซ่อน' : 'เผยแพร่'}ข่าวสาร "${updated.title}"`
    })
    return { data: mapNewsRow(updated) }
  }

  if (uid === 'api::portfolio-case.portfolio-case') {
    const cur = await prisma.cmsPortfolioCase.findFirst({ where: { ...where, deletedAt: null } })
    if (!cur) throw createError({ statusCode: 404, statusMessage: 'ไม่พบรายการที่ต้องการอัปเดตสถานะ' })
    const updated = await prisma.cmsPortfolioCase.update({
      where: { id: cur.id },
      data: { publishedAt: nextPublishedAt, updatedAt: new Date(), updatedById: by }
    })
    await logActivity(event, {
      actor,
      action: isUnpublish ? 'UNPUBLISH' : 'PUBLISH',
      entity: 'portfolio',
      entityId: updated.documentId,
      summary: `${isUnpublish ? 'ซ่อน' : 'เผยแพร่'}ผลงาน "${updated.title}"`
    })
    return { data: mapPortfolioRow(updated) }
  }

  throw createError({ statusCode: 400, statusMessage: `Unsupported collection: ${uid}` })
})
