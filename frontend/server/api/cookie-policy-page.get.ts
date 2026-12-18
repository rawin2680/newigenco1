import { defineEventHandler, setHeader } from 'h3'
import { getPrisma } from '../utils/prisma'
import { getCachedPublic } from '../utils/publicCache'

export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store, no-cache, must-revalidate')
  return getCachedPublic('page:cookie-policy', async () => {
    const prisma = await getPrisma()
    const row = await prisma.cmsCustomPage.findUnique({ where: { slug: 'cookie-policy' }, select: { data: true } })
    return { data: row?.data || null }
  })
})
