import { createError, defineEventHandler, getRouterParam } from 'h3'
import { requireAdminUser } from '../../../utils/auth'
import { getPrisma } from '../../../utils/prisma'
import { normalizeCustomPageSlug } from '../../../../shared/customPage'

export default defineEventHandler(async (event) => {
  requireAdminUser(event)
  const rawSlug = getRouterParam(event, 'slug') || ''
  const slug = normalizeCustomPageSlug(rawSlug)
  if (!slug) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid page slug' })
  }

  const prisma = await getPrisma()
  const row = await prisma.cmsCustomPage.findUnique({ where: { slug } })
  return {
    data: row?.data ?? null,
    saved: Boolean(row)
  }
})
