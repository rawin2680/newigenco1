export default defineContentHandler(async (event, { preview }) => {
  const res = await cmsFetch<{ data: unknown }>(event, '/api/home', {
    'populate[primaryCta]': true,
    'populate[secondaryCta]': true,
    'populate[services]': true,
    'populate[featuredProducts][populate][0]': 'cover',
    'populate[featuredProducts][populate][1]': 'logo',
    'populate[featuredProducts][populate][2]': 'category',
  }, { preview })
  return normalizeHome(res.data)
})
