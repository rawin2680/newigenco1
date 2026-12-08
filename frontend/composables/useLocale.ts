export type SiteLocale = 'th' | 'en' | 'zh'

const STORAGE_KEY = 'igenco-locale'

export const useLocale = () => {
  const savedLocale = useCookie<SiteLocale | null>(STORAGE_KEY, { maxAge: 60 * 60 * 24 * 365 })
  const locale = useState<SiteLocale>('site-locale', () =>
    savedLocale.value === 'en' || savedLocale.value === 'zh' ? savedLocale.value : 'th'
  )

  useHead({ htmlAttrs: { lang: computed(() => locale.value === 'zh' ? 'zh-CN' : locale.value) } })

  onMounted(() => {
    if (!savedLocale.value) {
      const saved = localStorage.getItem(STORAGE_KEY) as SiteLocale | null
      if (saved === 'th' || saved === 'en' || saved === 'zh') {
        locale.value = saved
        savedLocale.value = saved
      }
    }
  })

  const setLocale = (next: SiteLocale) => {
    locale.value = next
    savedLocale.value = next
    if (import.meta.client) {
      localStorage.setItem(STORAGE_KEY, next)
    }
  }

  return {
    locale,
    setLocale
  }
}
