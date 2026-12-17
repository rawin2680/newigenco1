import { createError, defineEventHandler, getRouterParam, setHeader } from 'h3'
import { getPrisma } from '../../utils/prisma'
import { getCachedPublic } from '../../utils/publicCache'
import { mergeCustomPage, normalizeCustomPageSlug } from '../../../shared/customPage'
import { readContactDirectory, topicChildPages } from '../../../shared/contactPageDirectory'
import { mergeNavbarConfig } from '../../../shared/navbarConfig'
import { plainFormattedText, safeNewsUrl } from '../../../shared/newsBlocks'

export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store, no-cache, must-revalidate')
  const rawSlug = getRouterParam(event, 'slug') || ''
  const slug = normalizeCustomPageSlug(rawSlug)
  if (!slug) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid topic slug' })
  }

  return getCachedPublic(`topic-showcase:${slug}`, async () => {
    const prisma = await getPrisma()
    const navRow = await prisma.cmsNavbarConfig.findUnique({ where: { id: 1 } })
    const navConfig = mergeNavbarConfig(navRow?.data)
    const directory = readContactDirectory(navRow?.data)

    const parentNode = navConfig.items.find(node => node.href === '/pages/' + slug)
    if (!parentNode) {
      return { topicTitle: slug, items: [] }
    }

    const children = topicChildPages({ ...navConfig, contactDirectory: directory }, slug)
      .filter(child => child.published && !child.deletedAt && child.slug)

    if (!children.length) {
      return { topicTitle: parentNode.label, items: [] }
    }

    const rows = await prisma.cmsCustomPage.findMany({
      where: { slug: { in: children.map(c => c.slug) } }
    })
    const rowBySlug = new Map(rows.map(r => [r.slug, r.data]))

    const items = children.map((child) => {
      const page = mergeCustomPage(rowBySlug.get(child.slug), child.title)
      let image = ''
      if (page.coverImage) {
        const safeCover = safeNewsUrl(page.coverImage)
        if (/^(https?:\/\/|\/)/.test(safeCover)) image = safeCover
      }
      if (!image) {
        for (const block of page.blocks) {
          if (!block.visible) continue
          if (block.type === 'gallery' || block.type === 'image') {
            const firstUrl = block.data.media?.[0]?.url
            if (firstUrl) {
              const safe = safeNewsUrl(firstUrl)
              if (/^(https?:\/\/|\/)/.test(safe)) {
                image = safe
                break
              }
            }
          }
        }
      }

      let fallbackDesc = ''
      if (!page.subtitle?.trim()) {
        for (const block of page.blocks) {
          if (!block.visible) continue
          if (block.type === 'paragraph' && block.data.text?.trim()) {
            fallbackDesc = plainFormattedText(block.data.text).replace(/\s+/g, ' ').trim().slice(0, 180)
            break
          }
        }
      }

      return {
        slug: child.slug,
        href: child.href,
        title: page.title || child.title,
        desc: page.subtitle?.trim() || fallbackDesc,
        image,
        tag: parentNode.label,
        translations: page.translations
      }
    })

    return {
      topicTitle: parentNode.label,
      items
    }
  })
})
