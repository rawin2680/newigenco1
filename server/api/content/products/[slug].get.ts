export default defineContentHandler(async (event, { preview }) => {
  const slug = slugParam(event)
  const res = await cmsFetch<{ data: unknown[] }>(event, '/api/products', {
    'filters[slug][$eq]': slug,
    'populate[category]': true,
    'populate[cover]': true,
    'populate[logo]': true,
    'populate[gallery]': true,
    'populate[features]': true,
    'populate[seo][populate]': '*',
    'populate[clients][populate][0]': 'logo',
    'pagination[pageSize]': 1,
  }, { preview })
  if (!res.data[0]) throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  return normalizeProduct(res.data[0])
})
