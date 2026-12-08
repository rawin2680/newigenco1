import { Prisma } from '@prisma/client'
import { defineEventHandler, getRouterParam, readBody, createError } from 'h3'
import { requireAdminUser } from '../../../../utils/auth'
import { getPrisma } from '../../../../utils/prisma'
import { logActivity } from '../../../../utils/activityLog'
import { mapInquiryRow, mapNewsRow, mapPortfolioRow, mapProductRow, resolveMediaFieldUrl } from '../../../../utils/mappers'
import { actorId } from '../../../../utils/audit'
import { cleanTranslations, type TranslatableEntity } from '../../../../utils/translations'

// undefined = leave as is, DbNull = clear, object = save
const translationsField = (entity: TranslatableEntity, input: unknown) =>
  input === undefined ? undefined : (cleanTranslations(entity, input) ?? Prisma.DbNull)

const whereByDocOrId = (idParam: string) =>
  /^\d+$/.test(idParam) ? { OR: [{ documentId: idParam }, { id: Number(idParam) }] } : { documentId: idParam }

export default defineEventHandler(async (event) => {
  const actor = requireAdminUser(event)
  const uid = decodeURIComponent(getRouterParam(event, 'uid') || '')
  const idParam = decodeURIComponent(getRouterParam(event, 'id') || '')
  const body = await readBody<Record<string, any>>(event)
  const prisma = await getPrisma()
  const by = await actorId(prisma, actor)
  const where = whereByDocOrId(idParam)

  if (uid === 'api::product.product') {
    const cur = await prisma.cmsProduct.findFirst({ where: { ...where, deletedAt: null } })
    if (!cur) throw createError({ statusCode: 404, statusMessage: 'ไม่พบข้อมูลสินค้า' })

    const resolvedImg = await resolveMediaFieldUrl(prisma, body.image)
    const nextPublishedAt =
      body._publish === true ? cur.publishedAt || new Date() : body._publish === false ? null : cur.publishedAt

    const updated = await prisma.cmsProduct.update({
      where: { id: cur.id },
      data: {
        updatedById: by,
        name: body.name ?? cur.name,
        slug: body.slug !== undefined ? (body.slug || null) : cur.slug,
        category: body.category ?? cur.category,
        shortDesc: body.shortDesc ?? cur.shortDesc,
        fullDetails: body.fullDetails ?? cur.fullDetails,
        badge: body.badge ?? cur.badge,
        sortOrder: body.sortOrder !== undefined ? Number(body.sortOrder) : cur.sortOrder,
        imageUrl: resolvedImg !== undefined ? resolvedImg : cur.imageUrl,
        features: (body.features !== undefined ? body.features : cur.features) ?? [],
        blocks: body.blocks !== undefined ? body.blocks : cur.blocks,
        seoTitle: body.seoTitle ?? cur.seoTitle,
        seoDescription: body.seoDescription ?? cur.seoDescription,
        detailRoute: body.detailRoute ?? cur.detailRoute,
        fallbackImageUrl: body.fallbackImageUrl ?? cur.fallbackImageUrl,
        translations: translationsField('product', body.translations),
        publishedAt: nextPublishedAt,
        updatedAt: new Date()
      }
    })
    await logActivity(event, {
      actor,
      action: 'UPDATE',
      entity: 'product',
      entityId: updated.documentId,
      summary:
        body.sortOrder !== undefined && Object.keys(body).length <= 2
          ? `จัดลำดับสินค้า "${updated.name}" (ลำดับที่ ${Number(updated.sortOrder ?? 0) + 1})`
          : `แก้ไขสินค้า "${updated.name}"`
    })
    return { data: mapProductRow(updated) }
  }

  if (uid === 'api::news-article.news-article') {
    const cur = await prisma.cmsNewsArticle.findFirst({ where: { ...where, deletedAt: null } })
    if (!cur) throw createError({ statusCode: 404, statusMessage: 'ไม่พบข้อมูลข่าวสาร' })

    const resolvedImg = await resolveMediaFieldUrl(prisma, body.coverImage)
    const nextPublishedAt =
      body._publish === true ? cur.publishedAt || new Date() : body._publish === false ? null : cur.publishedAt

    const updated = await prisma.cmsNewsArticle.update({
      where: { id: cur.id },
      data: {
        updatedById: by,
        title: body.title ?? cur.title,
        slug: body.slug !== undefined ? (body.slug || null) : cur.slug,
        category: body.category ?? cur.category,
        dateText: body.dateText ?? cur.dateText,
        readTime: body.readTime ?? cur.readTime,
        excerpt: body.excerpt ?? cur.excerpt,
        content: body.content ?? cur.content,
        sortOrder: body.sortOrder !== undefined ? Number(body.sortOrder) : cur.sortOrder,
        coverImageUrl: resolvedImg !== undefined ? resolvedImg : cur.coverImageUrl,
        fallbackImageUrl: body.fallbackImageUrl ?? cur.fallbackImageUrl,
        detail: body.detail !== undefined ? body.detail : cur.detail,
        seoTitle: body.seoTitle ?? cur.seoTitle,
        seoDescription: body.seoDescription ?? cur.seoDescription,
        blocks: body.blocks !== undefined ? body.blocks : (cur.blocks ?? undefined),
        legacyId: body.legacyId !== undefined ? (body.legacyId == null ? null : Number(body.legacyId)) : cur.legacyId,
        translations: translationsField('news', body.translations),
        publishedAt: nextPublishedAt,
        updatedAt: new Date()
      }
    })
    await logActivity(event, {
      actor,
      action: 'UPDATE',
      entity: 'news',
      entityId: updated.documentId,
      summary:
        body.sortOrder !== undefined && Object.keys(body).length <= 2
          ? `จัดลำดับข่าว "${updated.title}" (ลำดับที่ ${Number(updated.sortOrder ?? 0) + 1})`
          : `แก้ไขข่าวสาร "${updated.title}"`
    })
    return { data: mapNewsRow(updated) }
  }

  if (uid === 'api::portfolio-case.portfolio-case') {
    const cur = await prisma.cmsPortfolioCase.findFirst({ where: { ...where, deletedAt: null } })
    if (!cur) throw createError({ statusCode: 404, statusMessage: 'ไม่พบข้อมูลผลงาน' })

    const resolvedImg = await resolveMediaFieldUrl(prisma, body.coverImage)
    const updated = await prisma.cmsPortfolioCase.update({
      where: { id: cur.id },
      data: {
        updatedById: by,
        title: body.title ?? cur.title,
        clientName: body.clientName ?? cur.clientName,
        category: body.category ?? cur.category,
        metricHighlight: body.metricHighlight ?? body.highlight ?? cur.metricHighlight,
        summary: body.summary ?? body.description ?? cur.summary,
        location: body.location ?? cur.location,
        servicePoints: body.servicePoints ?? cur.servicePoints,
        queueMode: body.queueMode ?? cur.queueMode,
        results: body.results !== undefined ? body.results : (cur.results ?? undefined),
        tags: body.tags !== undefined ? body.tags : (cur.tags ?? undefined),
        fallbackImageUrl: body.fallbackImageUrl ?? cur.fallbackImageUrl,
        coverImageUrl: resolvedImg !== undefined ? resolvedImg : cur.coverImageUrl,
        translations: translationsField('portfolio', body.translations),
        updatedAt: new Date()
      }
    })
    await logActivity(event, {
      actor,
      action: 'UPDATE',
      entity: 'portfolio',
      entityId: updated.documentId,
      summary: `แก้ไขผลงาน "${updated.title}"`
    })
    return { data: mapPortfolioRow(updated) }
  }

  if (uid === 'api::inquiry.inquiry') {
    const cur = await prisma.cmsInquiry.findFirst({ where: { ...where, deletedAt: null } })
    if (!cur) throw createError({ statusCode: 404, statusMessage: 'ไม่พบข้อมูลผู้ติดต่อ' })

    const updated = await prisma.cmsInquiry.update({
      where: { id: cur.id },
      data: {
        updatedById: by,
        status: body.followUpStatus ?? body.status ?? cur.status,
        adminNote: body.adminNote ?? cur.adminNote,
        updatedAt: new Date()
      }
    })
    await logActivity(event, {
      actor,
      action: 'UPDATE',
      entity: 'inquiry',
      entityId: updated.documentId,
      summary: `อัปเดตสถานะข้อความของ "${updated.name}" เป็น ${updated.status}`
    })
    return { data: mapInquiryRow(updated) }
  }

  throw createError({ statusCode: 400, statusMessage: `Unsupported collection: ${uid}` })
})
