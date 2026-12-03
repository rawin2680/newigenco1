import { defineEventHandler, getRouterParam, createError } from 'h3'
import { requireAdminUser } from '../../../../../utils/auth'
import { getPrisma } from '../../../../../utils/prisma'
import { logActivity } from '../../../../../utils/activityLog'
import { actorId } from '../../../../../utils/audit'
import { freeSlug, originalSlug } from '../../../../../utils/trash'
import { productSlugFromName } from '../../../../../../shared/productBlocks'

const whereByDocOrId = (idParam: string) =>
  /^\d+$/.test(idParam) ? { OR: [{ documentId: idParam }, { id: Number(idParam) }] } : { documentId: idParam }

// Bring a soft-deleted row back (admin and adminsystem).
export default defineEventHandler(async (event) => {
  const actor = requireAdminUser(event)
  const uid = decodeURIComponent(getRouterParam(event, 'uid') || '')
  const idParam = decodeURIComponent(getRouterParam(event, 'id') || '')
  const prisma = await getPrisma()
  const by = await actorId(prisma, actor)
  const where = { ...whereByDocOrId(idParam), deletedAt: { not: null } }
  const notFound = () => createError({ statusCode: 404, statusMessage: 'ไม่พบรายการนี้ในถังขยะ (อาจถูกกู้คืนไปแล้ว)' })
  const restored = { deletedAt: null, deletedById: null, updatedById: by, updatedAt: new Date() }

  if (uid === 'api::product.product') {
    const cur = await prisma.cmsProduct.findFirst({ where, select: { id: true, name: true, documentId: true, slug: true } })
    if (!cur) throw notFound()
    // products need a slug for their /products/<slug> page; rows deleted before slugs were parked get one from the name
    const wanted = originalSlug(cur.slug) || productSlugFromName(cur.name) || `product-${cur.id}`
    const slug = await freeSlug(wanted, cur.id, async s => !!(await prisma.cmsProduct.findFirst({ where: { slug: s, id: { not: cur.id } }, select: { id: true } })))
    await prisma.cmsProduct.update({ where: { id: cur.id }, data: { ...restored, slug } })
    await logActivity(event, { actor, action: 'RESTORE', entity: 'product', entityId: cur.documentId, summary: `กู้คืนสินค้า "${cur.name}"` })
    return { ok: true, slug }
  }

  if (uid === 'api::news-article.news-article') {
    const cur = await prisma.cmsNewsArticle.findFirst({ where, select: { id: true, title: true, documentId: true, slug: true } })
    if (!cur) throw notFound()
    const slug = await freeSlug(originalSlug(cur.slug), cur.id, async s => !!(await prisma.cmsNewsArticle.findFirst({ where: { slug: s, id: { not: cur.id } }, select: { id: true } })))
    await prisma.cmsNewsArticle.update({ where: { id: cur.id }, data: { ...restored, slug } })
    await logActivity(event, { actor, action: 'RESTORE', entity: 'news', entityId: cur.documentId, summary: `กู้คืนข่าวสาร "${cur.title}"` })
    return { ok: true, slug }
  }

  if (uid === 'api::inquiry.inquiry') {
    const cur = await prisma.cmsInquiry.findFirst({ where, select: { id: true, name: true, documentId: true } })
    if (!cur) throw notFound()
    await prisma.cmsInquiry.update({ where: { id: cur.id }, data: restored })
    await logActivity(event, { actor, action: 'RESTORE', entity: 'inquiry', entityId: cur.documentId, summary: `กู้คืนข้อความติดต่อจาก "${cur.name}"` })
    return { ok: true }
  }

  throw createError({ statusCode: 400, statusMessage: `Unsupported collection: ${uid}` })
})
