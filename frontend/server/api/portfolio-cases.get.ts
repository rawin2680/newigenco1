import { defineEventHandler, setHeader } from 'h3'
import { getPrisma } from '../utils/prisma'
import { mapPortfolioRow } from '../utils/mappers'

export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store, no-cache, must-revalidate')
  const prisma = await getPrisma()
  const rows = await prisma.cmsPortfolioCase.findMany({
    where: { publishedAt: { not: null }, deletedAt: null },
    orderBy: { id: 'asc' }
  })
  return {
    data: rows.map(mapPortfolioRow)
  }
})
