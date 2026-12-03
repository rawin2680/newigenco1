import { defineEventHandler, setHeader } from 'h3'
import { getPrisma } from '../utils/prisma'

export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store, no-cache, must-revalidate')
  const prisma = await getPrisma()
  const row = await prisma.cmsNavbarConfig.findUnique({ where: { id: 1 } })
  return {
    data: row?.data || null
  }
})
