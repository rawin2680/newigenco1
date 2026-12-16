import { createError, defineEventHandler, getRouterParam, readBody, setHeader } from 'h3'
import { requireAdminUser } from '../../../../utils/auth'
import { getPrisma } from '../../../../utils/prisma'
import { mapInquiryRow, mapNewsRow, mapPortfolioRow, mapProductRow } from '../../../../utils/mappers'

/**
 * POST /api/admin/collection/:uid/query
 * คิวรีรายการสินค้า ข่าวสาร ผลงาน และข้อความติดต่อลูกค้าแบบแบ่งหน้าและกรองจากฐานข้อมูล
 * Payload: { page?, pageSize?, search?, category?, status? }
 */
export default defineEventHandler(async (event) => {
  requireAdminUser(event)
  setHeader(event, 'Cache-Control', 'private, no-store')
  const params = ((await readBody(event).catch(() => null)) || {}) as Record<string, unknown>
  const uid = decodeURIComponent(getRouterParam(event, 'uid') || '')
  const page = Math.max(1, Number(params.page || 1))
  const pageSize = Math.min(500, Math.max(1, Number(params.pageSize || 50)))
  const offset = (page - 1) * pageSize
  const search = String(params.search || '').trim()
  const category = String(params.category || '').trim()
  const status = String(params.status || '').trim()

  const prisma = await getPrisma()
  let total = 0
  let unfilteredTotal = 0
  let pendingCount: number | undefined
  let results: any[] = []

  if (uid === 'api::product.product') {
    const where: any = { deletedAt: null }
    if (category && category !== 'ทั้งหมด') where.category = category
    if (status === 'published') where.publishedAt = { not: null }
    else if (status === 'draft') where.publishedAt = null
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { category: { contains: search, mode: 'insensitive' } },
        { shortDesc: { contains: search, mode: 'insensitive' } }
      ]
    }
    const [allCount, count, rows] = await Promise.all([
      prisma.cmsProduct.count({ where: { deletedAt: null } }),
      prisma.cmsProduct.count({ where }),
      prisma.cmsProduct.findMany({ where, orderBy: [{ sortOrder: 'asc' }, { id: 'desc' }], take: pageSize, skip: offset })
    ])
    unfilteredTotal = allCount
    total = count
    results = rows.map(mapProductRow)
  } else if (uid === 'api::news-article.news-article') {
    const where: any = { deletedAt: null }
    if (category && category !== 'ทั้งหมด') where.category = category
    if (status === 'published') where.publishedAt = { not: null }
    else if (status === 'draft') where.publishedAt = null
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { category: { contains: search, mode: 'insensitive' } },
        { excerpt: { contains: search, mode: 'insensitive' } },
        { dateText: { contains: search, mode: 'insensitive' } }
      ]
    }
    const [allCount, count, rows] = await Promise.all([
      prisma.cmsNewsArticle.count({ where: { deletedAt: null } }),
      prisma.cmsNewsArticle.count({ where }),
      prisma.cmsNewsArticle.findMany({ where, orderBy: [{ sortOrder: 'asc' }, { id: 'desc' }], take: pageSize, skip: offset })
    ])
    unfilteredTotal = allCount
    total = count
    results = rows.map(mapNewsRow)
  } else if (uid === 'api::portfolio-case.portfolio-case') {
    const [count, rows] = await Promise.all([
      prisma.cmsPortfolioCase.count(),
      prisma.cmsPortfolioCase.findMany({ orderBy: { id: 'desc' }, take: pageSize, skip: offset })
    ])
    unfilteredTotal = count
    total = count
    results = rows.map(mapPortfolioRow)
  } else if (uid === 'api::inquiry.inquiry') {
    const where: any = {}
    if (status === 'pending') {
      where.OR = [{ status: 'pending' }, { status: 'new' }, { status: null }, { status: '' }]
    } else if (status && status !== 'all') {
      where.status = status
    }
    if (search) {
      const searchOr = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
        { projectSummary: { contains: search, mode: 'insensitive' } }
      ]
      if (where.OR) where.AND = [{ OR: where.OR }, { OR: searchOr }]
      else where.OR = searchOr
      if (where.AND) delete where.OR
    }
    const [allCount, pending, count, rows] = await Promise.all([
      prisma.cmsInquiry.count(),
      prisma.cmsInquiry.count({ where: { OR: [{ status: 'pending' }, { status: 'new' }, { status: null }, { status: '' }] } }),
      prisma.cmsInquiry.count({ where }),
      prisma.cmsInquiry.findMany({ where, orderBy: { id: 'desc' }, take: pageSize, skip: offset })
    ])
    unfilteredTotal = allCount
    pendingCount = pending
    total = count
    results = rows.map(row => ({ ...mapInquiryRow(row), adminNote: row.adminNote ?? '', lastRepliedAt: row.lastRepliedAt }))
  } else {
    throw createError({ statusCode: 400, statusMessage: `Unsupported collection: ${uid}` })
  }

  return {
    results,
    unfilteredTotal,
    ...(pendingCount !== undefined ? { pendingCount } : {}),
    pagination: {
      page,
      pageSize,
      pageCount: Math.max(1, Math.ceil(total / pageSize)),
      total
    }
  }
})
