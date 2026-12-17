export type TranslationStatusItem = {
  kind: 'news' | 'product' | 'page'; id: string; title: string; missingEn: number; missingZh: number
}

// Shared list of items that still miss EN/ZH text. Used by the badges and the check panel.
export function useTranslationStatus() {
  const items = useState<TranslationStatusItem[]>('translation-status', () => [])
  const loaded = useState('translation-status-loaded', () => false)
  async function refresh() {
    try {
      const result = await $fetch<{ data: TranslationStatusItem[] }>('/api/admin/translation-status')
      items.value = result.data
    } catch {
      items.value = []
    } finally {
      loaded.value = true
    }
  }
  const find = (kind: string, id: string) => items.value.find(item => item.kind === kind && item.id === id)
  return { items, loaded, refresh, find }
}
