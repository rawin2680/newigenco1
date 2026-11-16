export default defineContentHandler(async (event, { preview }) => {
  const res = await cmsFetch<{ data: unknown[] }>(event, '/api/clients', {
    'populate[logo]': true,
    'populate[products][fields][0]': 'slug',
    'sort[0]': 'order:asc',
    'pagination[pageSize]': 100,
  }, { preview })
  return res.data.map(normalizeClient)
})
