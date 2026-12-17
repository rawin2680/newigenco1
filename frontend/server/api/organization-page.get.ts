import { defineEventHandler, setHeader } from 'h3'
import { getPrisma } from '../utils/prisma'
import { getCachedPublic } from '../utils/publicCache'

export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store, no-cache, must-revalidate')
  return getCachedPublic('page:organization', async () => {
    const prisma = await getPrisma()
    const row = await prisma.cmsOrganizationPage.findUnique({ where: { id: 1 } })
    return { data: row?.data || null }
  })
})
