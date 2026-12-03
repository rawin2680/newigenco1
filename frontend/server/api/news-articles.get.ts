import { defineEventHandler, getQuery, setHeader } from 'h3'
import { getPrisma } from '../utils/prisma'
import { mapNewsRow } from '../utils/mappers'

export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store, no-cache, must-revalidate')
  const prisma = await getPrisma()
  const query = getQuery(event)
  const status = String(query.status || 'published')
  const page = Math.max(1, Number(query['pagination[page]'] || 1))
  const pageSize = Math.min(200, Math.max(1, Number(query['pagination[pageSize]'] || 100)))
  const offset = (page - 1) * pageSize

  const where = status === 'draft' ? { publishedAt: null, deletedAt: null } : { publishedAt: { not: null }, deletedAt: null }
  const [total, rows] = await Promise.all([
    prisma.cmsNewsArticle.count({ where }),
    prisma.cmsNewsArticle.findMany({
      where,
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }, { id: 'asc' }],
      take: pageSize,
      skip: offset
    })
  ])

  return {
    data: rows.map(mapNewsRow),
    meta: {
      pagination: {
        page,
        pageSize,
        pageCount: Math.max(1, Math.ceil(total / pageSize)),
        total
      }
    }
  }
})
