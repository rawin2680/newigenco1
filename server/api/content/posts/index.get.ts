export default defineContentHandler(async (event, { preview }): Promise<PostList> => {
  const page = intQuery(event, 'page', 1, 1000)
  const pageSize = intQuery(event, 'pageSize', 12, 50)
  const res = await cmsFetch<{ data: unknown[], meta: { pagination: { page: number, pageCount: number, total: number } } }>(
    event, '/api/posts', {
      'populate[cover]': true,
      'sort[0]': 'publishedDate:desc',
      'pagination[page]': page,
      'pagination[pageSize]': pageSize,
    }, { preview })
  const p = res.meta.pagination
  return { posts: res.data.map(normalizePostCard), page: p.page, pageCount: p.pageCount, total: p.total }
})
