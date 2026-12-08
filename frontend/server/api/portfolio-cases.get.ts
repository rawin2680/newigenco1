import { defineEventHandler, getQuery, setHeader } from 'h3'
import { getPrisma } from '../utils/prisma'
import { mapPortfolioRow } from '../utils/mappers'
import { localizeMapped, parseLocale } from '../utils/translations'

export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store, no-cache, must-revalidate')
  const prisma = await getPrisma()
  const locale = parseLocale(getQuery(event).locale)
  const rows = await prisma.cmsPortfolioCase.findMany({
    where: { publishedAt: { not: null }, deletedAt: null },
    orderBy: { id: 'asc' }
  })
  return {
    data: rows.map(row => localizeMapped('portfolio', mapPortfolioRow(row), locale))
  }
})
