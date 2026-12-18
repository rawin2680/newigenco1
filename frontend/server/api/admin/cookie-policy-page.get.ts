import { defineEventHandler } from 'h3'
import { requireAdminUser } from '../../utils/auth'
import { getPrisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  requireAdminUser(event)
  const prisma = await getPrisma()
  const row = await prisma.cmsCustomPage.findUnique({ where: { slug: 'cookie-policy' }, select: { data: true } })
  return { data: row?.data || null }
})
