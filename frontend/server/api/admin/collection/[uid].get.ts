import { defineEventHandler, getRouterParam, getQuery, createError } from 'h3'
import { requireAdminUser } from '../../../utils/auth'
import { getPrisma } from '../../../utils/prisma'
import { mapInquiryRow, mapNewsRow, mapPortfolioRow, mapProductRow } from '../../../utils/mappers'

export default defineEventHandler(async (event) => {
  requireAdminUser(event)
  const uid = decodeURIComponent(getRouterParam(event, 'uid') || '')
  const query = getQuery(event)
  const page = Math.max(1, Number(query.page || 1))
  const pageSize = Math.min(200, Math.max(1, Number(query.pageSize || 50)))
  const offset = (page - 1) * pageSize

  const prisma = await getPrisma()
  let total = 0
  let results: any[] = []

  if (uid === 'api::product.product') {
    const [count, rows] = await Promise.all([
      prisma.cmsProduct.count({ where: { deletedAt: null } }),
      prisma.cmsProduct.findMany({ where: { deletedAt: null }, orderBy: [{ sortOrder: 'asc' }, { id: 'desc' }], take: pageSize, skip: offset })
    ])
    total = count
    results = rows.map(mapProductRow)
  } else if (uid === 'api::news-article.news-article') {
    const [count, rows] = await Promise.all([
      prisma.cmsNewsArticle.count({ where: { deletedAt: null } }),
      prisma.cmsNewsArticle.findMany({ where: { deletedAt: null }, orderBy: [{ sortOrder: 'asc' }, { id: 'desc' }], take: pageSize, skip: offset })
    ])
    total = count
    results = rows.map(mapNewsRow)
  } else if (uid === 'api::portfolio-case.portfolio-case') {
    const [count, rows] = await Promise.all([
      prisma.cmsPortfolioCase.count({ where: { deletedAt: null } }),
      prisma.cmsPortfolioCase.findMany({ where: { deletedAt: null }, orderBy: { id: 'desc' }, take: pageSize, skip: offset })
    ])
    total = count
    results = rows.map(mapPortfolioRow)
  } else if (uid === 'api::inquiry.inquiry') {
    const [count, rows] = await Promise.all([
      prisma.cmsInquiry.count({ where: { deletedAt: null } }),
      prisma.cmsInquiry.findMany({ where: { deletedAt: null }, orderBy: { id: 'desc' }, take: pageSize, skip: offset })
    ])
    total = count
    results = rows.map(mapInquiryRow)
  } else {
    throw createError({ statusCode: 400, statusMessage: `Unsupported collection: ${uid}` })
  }

  return {
    results,
    pagination: {
      page,
      pageSize,
      pageCount: Math.max(1, Math.ceil(total / pageSize)),
      total
    }
  }
})
