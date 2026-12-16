import { defineEventHandler, getRequestURL, setHeader } from 'h3'
import { getPrisma } from '../utils/prisma'

const STATIC_PATHS = [
  '/',
  '/products',
  '/news',
  '/about/history',
  '/about/policy',
  '/about/values',
  '/about/careers',
  '/about/pdpa',
  '/contact',
  '/contact/location'
]

function escapeXml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')
}

export default defineEventHandler(async (event) => {
  const url = getRequestURL(event)
  const origin = `${url.protocol}//${url.host}`
  const entries: Array<{ loc: string; lastmod?: string }> = STATIC_PATHS.map(path => ({ loc: `${origin}${path}` }))

  try {
    const prisma = await getPrisma()
    const [products, news, customPages] = await Promise.all([
      prisma.cmsProduct.findMany({
        where: { deletedAt: null, publishedAt: { not: null }, slug: { not: null } },
        select: { slug: true, updatedAt: true }
      }),
      prisma.cmsNewsArticle.findMany({
        where: { deletedAt: null, publishedAt: { not: null } },
        select: { documentId: true, slug: true, updatedAt: true }
      }),
      prisma.cmsCustomPage.findMany({
        select: { slug: true, updatedAt: true }
      })
    ])

    for (const item of products) {
      if (!item.slug) continue
      entries.push({
        loc: `${origin}/products/${encodeURIComponent(item.slug)}`,
        lastmod: item.updatedAt?.toISOString()
      })
    }
    for (const item of news) {
      const slug = item.slug || `doc-${item.documentId}`
      entries.push({
        loc: `${origin}/news/${encodeURIComponent(slug)}`,
        lastmod: item.updatedAt?.toISOString()
      })
    }
    for (const page of customPages) {
      if (!page.slug) continue
      entries.push({
        loc: `${origin}/pages/${encodeURIComponent(page.slug)}`,
        lastmod: page.updatedAt?.toISOString()
      })
    }
  } catch {
    // Fall back to static paths if database is unreachable
  }

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries.map(entry => {
      const lastmod = entry.lastmod ? `<lastmod>${escapeXml(entry.lastmod)}</lastmod>` : ''
      return `  <url><loc>${escapeXml(entry.loc)}</loc>${lastmod}</url>`
    }),
    '</urlset>'
  ].join('\n')

  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setHeader(event, 'Cache-Control', 'public, max-age=3600')
  return xml
})
