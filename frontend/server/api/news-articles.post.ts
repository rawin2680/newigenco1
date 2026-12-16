import { defineEventHandler, readBody, setHeader } from 'h3'
import { getPrisma } from '../utils/prisma'
import { mapNewsRow } from '../utils/mappers'
import { getCachedPublic } from '../utils/publicCache'
import { isSectionPublished, mergeNavbarConfig } from '../../shared/navbarConfig'
import { readContactDirectory, websiteSectionState } from '../../shared/contactPageDirectory'

export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store, no-cache, must-revalidate')
  const body = ((await readBody(event).catch(() => null)) || {}) as Record<string, unknown>
  const page = Math.max(1, Number(body.page || 1))
  const pageSize = Math.min(200, Math.max(1, Number(body.pageSize || 100)))

  return getCachedPublic(`news:${page}:${pageSize}`, async () => {
    const prisma = await getPrisma()
    const offset = (page - 1) * pageSize
    const navbar = await prisma.cmsNavbarConfig.findUnique({ where: { id: 1 } })
    if (websiteSectionState(readContactDirectory(navbar?.data), 'news').hidden ||
      !isSectionPublished(mergeNavbarConfig(navbar?.data).items, 'news')) {
      return { data: [], meta: { pagination: { page, pageSize, pageCount: 1, total: 0 } } }
    }

    const where = { deletedAt: null, publishedAt: { not: null } }
    const [total, rows] = await Promise.all([
      prisma.cmsNewsArticle.count({ where }),
      prisma.cmsNewsArticle.findMany({
        where,
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }, { id: 'asc' }],
        take: pageSize,
        skip: offset
      })
    ])

    return {
      data: rows.map(mapNewsRow),
      meta: {
        pagination: {
          page,
          pageSize,
          pageCount: Math.max(1, Math.ceil(total / pageSize)),
          total
        }
      }
    }
  })
})
