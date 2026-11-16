export default defineContentHandler(async (event, { preview }) => {
  const res = await cmsFetch<{ data: unknown }>(event, '/api/site-setting', { populate: '*' }, { preview })
  return normalizeSettings(res.data)
})
