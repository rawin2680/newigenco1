import { cmsTranslationsAuto } from '../../../utils/cmsTranslations'
import { randomUUID } from 'node:crypto'
import { defineEventHandler, getRouterParam, readBody, createError } from 'h3'
import { requireAdminUser } from '../../../utils/auth'
import { getPrisma } from '../../../utils/prisma'
import { logActivity } from '../../../utils/activityLog'
import { mapInquiryRow, mapNewsRow, mapPortfolioRow, mapProductRow, resolveMediaFieldUrl } from '../../../utils/mappers'

export default defineEventHandler(async (event) => {
  const actor = requireAdminUser(event)
  const uid = decodeURIComponent(getRouterParam(event, 'uid') || '')
  const body = await readBody<Record<string, any>>(event)
  const prisma = await getPrisma()
  const docId = randomUUID()
  const publishedAt = body._publish === false ? null : new Date()

  if (uid === 'api::product.product') {
    const imageUrl = (await resolveMediaFieldUrl(prisma, body.image)) ?? ''
    const created = await prisma.cmsProduct.create({
      data: {
        translations: await cmsTranslationsAuto(body.translations, {
          name: body.name || 'Untitled Product',
          shortDesc: body.shortDesc || '',
          fullDetails: body.fullDetails || '',
          badge: body.badge || 'ENTERPRISE GRADE',
          features: Array.isArray(body.features) ? body.features : [],
          blocks: body.blocks ?? undefined
        }),
        documentId: docId,
        name: body.name || 'Untitled Product',
        slug: body.slug || null,
        category: body.category || 'Enterprise Software',
        shortDesc: body.shortDesc || '',
        fullDetails: body.fullDetails || '',
        badge: body.badge || 'ENTERPRISE GRADE',
        sortOrder: Number(body.sortOrder ?? 0),
        imageUrl,
        features: Array.isArray(body.features) ? body.features : [],
        blocks: body.blocks ?? undefined,
        publishedAt
      }
    })
    await logActivity(event, {
      actor,
      action: 'CREATE',
      entity: 'product',
      entityId: created.documentId,
      summary: `เพิ่มสินค้า "${created.name}"`
    })
    return { data: mapProductRow(created) }
  }

  if (uid === 'api::news-article.news-article') {
    const coverImageUrl = (await resolveMediaFieldUrl(prisma, body.coverImage)) ?? ''
    const created = await prisma.cmsNewsArticle.create({
      data: {
        translations: await cmsTranslationsAuto(body.translations, {
          title: body.title || 'Untitled News',
          excerpt: body.excerpt || '',
          content: body.content || '',
          detail: body.detail ?? undefined
        }),
        documentId: docId,
        title: body.title || 'Untitled News',
        slug: body.slug || null,
        category: body.category || 'ข่าวประชาสัมพันธ์',
        dateText: body.dateText || '',
        readTime: body.readTime || '3 นาที',
        excerpt: body.excerpt || '',
        content: body.content || '',
        sortOrder: Number(body.sortOrder ?? 0),
        coverImageUrl,
        fallbackImageUrl: body.fallbackImageUrl || '',
        detail: body.detail ?? undefined,
        publishedAt
      }
    })
    await logActivity(event, {
      actor,
      action: 'CREATE',
      entity: 'news',
      entityId: created.documentId,
      summary: `เพิ่มข่าวสาร "${created.title}"`
    })
    return { data: mapNewsRow(created) }
  }

  if (uid === 'api::portfolio-case.portfolio-case') {
    const coverImageUrl = (await resolveMediaFieldUrl(prisma, body.coverImage)) ?? ''
    const created = await prisma.cmsPortfolioCase.create({
      data: {
        documentId: docId,
        title: body.title || 'Untitled Case',
        clientName: body.clientName || '',
        category: body.category || '',
        metricHighlight: body.metricHighlight || '',
        summary: body.summary || '',
        coverImageUrl,
        publishedAt
      }
    })
    await logActivity(event, {
      actor,
      action: 'CREATE',
      entity: 'portfolio',
      entityId: created.documentId,
      summary: `เพิ่มผลงาน "${created.title}"`
    })
    return { data: mapPortfolioRow(created) }
  }

  if (uid === 'api::inquiry.inquiry') {
    const created = await prisma.cmsInquiry.create({
      data: {
        documentId: docId,
        name: body.name || '',
        email: body.email || '',
        phone: body.phone || '',
        projectSummary: body.projectSummary || '',
        status: body.status || 'new'
      }
    })
    await logActivity(event, {
      actor,
      action: 'CREATE',
      entity: 'inquiry',
      entityId: created.documentId,
      summary: `เพิ่มข้อความติดต่อจาก "${created.name}"`
    })
    return { data: mapInquiryRow(created) }
  }

  throw createError({ statusCode: 400, statusMessage: `Unsupported collection: ${uid}` })
})
