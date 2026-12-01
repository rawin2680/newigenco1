export type SiteLocale = 'th' | 'en' | 'zh'

const STORAGE_KEY = 'igenco-locale'

export const useLocale = () => {
  const locale = useState<SiteLocale>('site-locale', () => 'th')

  onMounted(() => {
    if (import.meta.client) {
      const saved = localStorage.getItem(STORAGE_KEY) as SiteLocale | null
      if (saved === 'th' || saved === 'en' || saved === 'zh') {
        locale.value = saved
      }
    }
  })

  const setLocale = (next: SiteLocale) => {
    locale.value = next
    if (import.meta.client) {
      localStorage.setItem(STORAGE_KEY, next)
      document.documentElement.lang = next === 'zh' ? 'zh-CN' : next
    }
  }

  return {
    locale,
    setLocale
  }
}
