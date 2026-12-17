import { createError, defineEventHandler, getRouterParam } from 'h3'
import { getPrisma } from '../../utils/prisma'
import { getCachedPublic } from '../../utils/publicCache'
import { extractCustomPageLinks, mergeCustomPage, normalizeCustomPageSlug } from '../../../shared/customPage'
import { applyContactDirectory, readContactDirectory } from '../../../shared/contactPageDirectory'
import { isPathPublished, mergeNavbarConfig } from '../../../shared/navbarConfig'

export default defineEventHandler(async (event) => {
  const rawSlug = getRouterParam(event, 'slug') || ''
  const slug = normalizeCustomPageSlug(rawSlug)
  if (!slug) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid page slug' })
  }

  return getCachedPublic(`custom-page:${slug}`, async () => {
    const prisma = await getPrisma()
    const [pageRow, navRow] = await Promise.all([
      prisma.cmsCustomPage.findUnique({ where: { slug } }),
      prisma.cmsNavbarConfig.findUnique({ where: { id: 1 } })
    ])

    const navConfig = mergeNavbarConfig(navRow?.data)
    const directory = readContactDirectory(navRow?.data)
    const path = '/pages/' + slug
    const state = directory.state[path]
    const isCategoryPage = ['category-enterprise-software', 'category-service-development', 'category-e-commerce'].includes(slug)
    const items = applyContactDirectory(navConfig.items, directory)
    if ((state && (!state.published || state.deletedAt)) || !isPathPublished(items, path) ||
      (isCategoryPage && !isPathPublished(items, '/products/category/' + slug.slice('category-'.length)))) {
      throw createError({ statusCode: 404, statusMessage: 'Page not found' })
    }
    const navMatch = extractCustomPageLinks(navConfig.items).find(item => item.slug === slug)

    if (!pageRow && !navMatch && !isCategoryPage) {
      throw createError({ statusCode: 404, statusMessage: 'Page not found' })
    }

    return {
      data: mergeCustomPage(pageRow?.data, navMatch?.label || slug)
    }
  })
})
