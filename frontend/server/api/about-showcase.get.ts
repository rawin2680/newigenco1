import { defineEventHandler, setHeader } from 'h3'
import { directoryPages } from '../../shared/contactPageDirectory'
import { readPageThumbnails } from '../utils/contactPageDirectory'
import { getPrisma } from '../utils/prisma'

export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store, no-cache, must-revalidate')
  const prisma = await getPrisma()
  const [navbarRow, thumbnails] = await Promise.all([
    prisma.cmsNavbarConfig.findUnique({ where: { id: 1 }, select: { data: true } }),
    readPageThumbnails().catch(() => ({} as Record<string, string>))
  ])

  const pages = directoryPages(navbarRow?.data ?? null, 'about')
    .filter(page => page.published && !page.deletedAt)

  const items = pages.map(page => ({
    slug: page.slug || page.href.replace(/^\//, '').replace(/\//g, '-'),
    href: page.href,
    title: page.title,
    desc: page.description || '',
    image: thumbnails[page.href] || '/images/hero-datacenter-bg.jpg',
    tag: 'เกี่ยวกับเรา'
  }))

  return { items }
})
