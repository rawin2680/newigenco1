/**
 * Sitemap เขียนเอง — ไซต์มีไม่กี่หน้า ไม่ต้องเพิ่ม module
 * Prototype: static routes only — CMS routes (products/news/…) come with Plan 2 Task 8
 */
const pages: { path: string, priority: string, changefreq: string }[] = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/igen-platform-ai', priority: '0.9', changefreq: 'monthly' },
  { path: '/igen-platform-ai/pricing', priority: '0.8', changefreq: 'monthly' },
  { path: '/igen-platform-ai/government', priority: '0.8', changefreq: 'monthly' },
  { path: '/igen-platform-ai/state-enterprise', priority: '0.7', changefreq: 'monthly' },
  { path: '/igen-platform-ai/enterprise', priority: '0.7', changefreq: 'monthly' },
  { path: '/contact', priority: '0.7', changefreq: 'monthly' },
]

export default defineEventHandler((event) => {
  const { public: pub } = useRuntimeConfig(event)
  const base = pub.siteUrl.replace(/\/$/, '')
  const lastmod = new Date().toISOString().slice(0, 10)

  setHeader(event, 'content-type', 'application/xml; charset=utf-8')

  const urls = pages
    .map(p => `  <url>
    <loc>${base}${p.path}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`)
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`
})
