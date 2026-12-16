import { defineEventHandler, setHeader } from 'h3'
import { getPrisma } from '../utils/prisma'
import { getCachedPublic } from '../utils/publicCache'

export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store, no-cache, must-revalidate')
  return getCachedPublic('page:careers', async () => {
    const prisma = await getPrisma()
    const row = await prisma.cmsCareersPage.findUnique({ where: { id: 1 } })
    return { data: row?.data || null }
  })
})
