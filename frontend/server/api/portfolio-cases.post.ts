import { defineEventHandler, setHeader } from 'h3'
import { getPrisma } from '../utils/prisma'
import { mapPortfolioRow } from '../utils/mappers'
import { getCachedPublic } from '../utils/publicCache'

export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store, no-cache, must-revalidate')
  return getCachedPublic('portfolio:all', async () => {
    const prisma = await getPrisma()
    const rows = await prisma.cmsPortfolioCase.findMany({
      where: { publishedAt: { not: null } },
      orderBy: { id: 'asc' }
    })
    return {
      data: rows.map(mapPortfolioRow)
    }
  })
})
