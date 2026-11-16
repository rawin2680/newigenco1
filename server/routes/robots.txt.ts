export default defineEventHandler((event) => {
  const { public: pub } = useRuntimeConfig(event)

  setHeader(event, 'content-type', 'text/plain; charset=utf-8')

  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /contact', // หน้าฟอร์ม ไม่ต้องให้ติดอันดับ
    '',
    `Sitemap: ${pub.siteUrl}/sitemap.xml`,
    '',
  ].join('\n')
})
