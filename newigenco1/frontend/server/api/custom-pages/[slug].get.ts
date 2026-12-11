import { createError, defineEventHandler, getRouterParam } from 'h3'
import { getPrisma } from '../../utils/prisma'
import { extractCustomPageLinks, mergeCustomPage, normalizeCustomPageSlug } from '../../../shared/customPage'
import { mergeNavbarConfig } from '../../../shared/navbarConfig'

export default defineEventHandler(async (event) => {
  const rawSlug = getRouterParam(event, 'slug') || ''
  const slug = normalizeCustomPageSlug(rawSlug)
  if (!slug) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid page slug' })
  }

  const prisma = await getPrisma()
  const [pageRow, navRow] = await Promise.all([
    prisma.cmsCustomPage.findUnique({ where: { slug } }),
    prisma.cmsNavbarConfig.findUnique({ where: { id: 1 } })
  ])

  const navConfig = mergeNavbarConfig(navRow?.data)
  const navMatch = extractCustomPageLinks(navConfig.items).find(item => item.slug === slug)

  const isCategoryPage = ['category-enterprise-software', 'category-service-development', 'category-e-commerce'].includes(slug)
  if (!pageRow && !navMatch && !isCategoryPage) {
    throw createError({ statusCode: 404, statusMessage: 'Page not found' })
  }

  return {
    data: mergeCustomPage(pageRow?.data, navMatch?.label || slug)
  }
})
