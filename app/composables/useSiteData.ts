/**
 * Data shared by the header mega-menu and footer. One `useAsyncData` key per resource,
 * so the layout fetches each once per request (SSR) and reuses it on the client.
 * A CMS outage leaves these null/empty — the shell still renders.
 */
export function useSiteData() {
  const { data: settings } = useAsyncData('site:settings', () => $fetch<SiteSettings>('/api/content/settings'), {
    default: () => null,
  })
  const { data: categories } = useAsyncData('site:categories', () => $fetch<Category[]>('/api/content/categories'), {
    default: () => [],
  })
  const { data: productList } = useAsyncData('site:products', () => $fetch<ProductList>('/api/content/products'), {
    default: () => null,
  })

  const productsByCategory = computed<Record<string, ProductCard[]>>(() => {
    const out: Record<string, ProductCard[]> = {}
    for (const p of productList.value?.products ?? []) (out[p.categorySlug] ??= []).push(p)
    return out
  })

  return { settings, categories, productList, productsByCategory }
}
