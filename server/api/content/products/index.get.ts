import { getQuery } from 'h3'
import { igenCard } from '../../../../app/data/igen-card'

export default defineContentHandler(async (event, { preview }): Promise<ProductList> => {
  const category = String(getQuery(event).category ?? '')
  const query: Record<string, unknown> = {
    'populate[cover]': true,
    'populate[logo]': true,
    'populate[category]': true,
    'sort[0]': 'order:asc',
    'pagination[pageSize]': 100,
  }
  if (/^[a-z0-9-]+$/.test(category)) query['filters[category][slug][$eq]'] = category
  const res = await cmsFetch<{ data: unknown[] }>(event, '/api/products', query, { preview })
  return { igen: igenCard, products: res.data.map(normalizeProductCard) }
})
