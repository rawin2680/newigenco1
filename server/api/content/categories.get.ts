export default defineContentHandler(async (event, { preview }) => {
  const res = await cmsFetch<{ data: unknown[] }>(event, '/api/product-categories', {
    'sort[0]': 'order:asc',
    'pagination[pageSize]': 100,
  }, { preview })
  return res.data.map(normalizeCategory)
})
