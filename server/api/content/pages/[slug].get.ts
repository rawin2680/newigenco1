export default defineContentHandler(async (event, { preview }) => {
  const slug = slugParam(event)
  const res = await cmsFetch<{ data: unknown[] }>(event, '/api/pages', {
    'filters[slug][$eq]': slug,
    'populate[seo][populate]': '*',
    'pagination[pageSize]': 1,
  }, { preview })
  if (!res.data[0]) throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  return normalizePage(res.data[0])
})
