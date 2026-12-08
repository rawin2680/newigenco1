export type SiteLocale = 'th' | 'en' | 'zh'

export const SITE_LOCALES: SiteLocale[] = ['th', 'en', 'zh']

/** Strip the /en or /zh prefix so code can compare plain paths ('/', '/about/history'). */
export const stripLocalePrefix = (path: string): string => {
  const stripped = path.replace(/^\/(en|zh)(?=\/|$|\?|#)/, '')
  return stripped === '' || stripped.startsWith('?') || stripped.startsWith('#') ? `/${stripped}` : stripped
}

/**
 * Site language, backed by @nuxtjs/i18n (URL prefix + cookie).
 * Kept with the old shape { locale, setLocale } so older components keep working.
 */
export const useLocale = () => {
  const i18n = useNuxtApp().$i18n
  const locale = computed(() => i18n.locale.value as SiteLocale)

  const setLocale = async (next: SiteLocale) => {
    if (next === locale.value) return
    await i18n.setLocale(next)
  }

  return {
    locale,
    setLocale
  }
}

/** The current route path without the language prefix. */
export const useBasePath = () => {
  const route = useRoute()
  return computed(() => stripLocalePrefix(route.path || '/'))
}

/**
 * Pick the text for the current language from a DB row that has
 * `translations: { en: {...}, zh: {...} }`. Falls back to the Thai field.
 */
export const pickLocalized = <T extends Record<string, any>>(row: T, field: keyof T & string, locale: SiteLocale): string => {
  if (locale !== 'th') {
    const value = row?.translations?.[locale]?.[field]
    if (typeof value === 'string' && value.trim()) return value
  }
  const base = row?.[field]
  return typeof base === 'string' ? base : ''
}
