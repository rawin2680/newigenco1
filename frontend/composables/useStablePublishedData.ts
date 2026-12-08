import { useLiveRefresh } from './useLiveRefresh'

export async function useStablePublishedData<T>(key: string, fetchItems: () => Promise<T[] | null>) {
  const items = shallowRef<T[] | null>(null)
  // Content can differ per language, so the cache key includes it and a language switch refetches
  const i18n = useNuxtApp().$i18n
  const localeKey = () => String(i18n?.locale?.value || 'th')
  const refetch = async () => {
    const latest = await fetchItems()
    if (latest !== null) items.value = latest
  }
  useLiveRefresh(refetch)
  const { data } = await useAsyncData(`${key}-${localeKey()}`, async () => ({ items: await fetchItems() }))
  items.value = data.value?.items ?? null
  if (import.meta.client) {
    onMounted(refetch)
    if (i18n?.locale) watch(i18n.locale, refetch)
  }
  return items
}
