import { useLiveRefresh } from './useLiveRefresh'

export async function useStablePublishedData<T>(key: string, fetchItems: () => Promise<T[] | null>) {
  const items = shallowRef<T[] | null>(null)
  useLiveRefresh(async () => {
    const latest = await fetchItems()
    if (latest !== null) items.value = latest
  })
  const { data } = await useAsyncData(key, async () => ({ items: await fetchItems() }))
  items.value = data.value?.items ?? null
  if (import.meta.client) {
    onMounted(async () => {
      // Only fetch on client mount if SSR payload was empty (avoids duplicate POST on every page load)
      if (items.value !== null) return
      const latest = await fetchItems()
      if (latest !== null) items.value = latest
    })
  }
  return items
}
