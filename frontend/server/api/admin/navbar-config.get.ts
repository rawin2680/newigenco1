import { defineEventHandler } from 'h3'
import { requireAdminUser } from '../../utils/auth'
import { readPageThumbnails } from '../../utils/contactPageDirectory'
import { getPrisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  requireAdminUser(event)
  const prisma = await getPrisma()
  const [row, pageThumbnails] = await Promise.all([
    prisma.cmsNavbarConfig.findUnique({ where: { id: 1 } }),
    readPageThumbnails().catch(() => ({}))
  ])
  return {
    data: row?.data || null,
    pageThumbnails
  }
})
