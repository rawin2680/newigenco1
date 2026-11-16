export default defineContentHandler(async (event, { preview }) => {
  const slug = slugParam(event)
  const res = await cmsFetch<{ data: unknown[] }>(event, '/api/posts', {
    'filters[slug][$eq]': slug,
    'populate[cover]': true,
    'populate[seo][populate]': '*',
    'pagination[pageSize]': 1,
  }, { preview })
  if (!res.data[0]) throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  return normalizePost(res.data[0])
})
