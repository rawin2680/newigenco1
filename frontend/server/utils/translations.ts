// English / Chinese text for products, news and portfolio rows.
// Stored in the `translations` JSONB column: { en: { field: text }, zh: { field: text } }.
// Thai is the main language and stays in the normal columns.

export type ContentLocale = 'th' | 'en' | 'zh'
export const TRANSLATED_LOCALES = ['en', 'zh'] as const

export const TRANSLATABLE_FIELDS = {
  product: ['name', 'badge', 'shortDesc', 'fullDetails', 'features', 'seoTitle', 'seoDescription'],
  news: ['title', 'readTime', 'excerpt', 'content', 'seoTitle', 'seoDescription'],
  portfolio: ['title', 'clientName', 'category', 'metricHighlight', 'summary', 'location']
} as const

export type TranslatableEntity = keyof typeof TRANSLATABLE_FIELDS

export const parseLocale = (value: unknown): ContentLocale =>
  value === 'en' || value === 'zh' ? value : 'th'

const isFilled = (value: unknown) =>
  (typeof value === 'string' && value.trim() !== '') ||
  (Array.isArray(value) && value.some(v => typeof v === 'string' ? v.trim() !== '' : v != null))

/** Keep only known fields with text, so the admin can't store junk. Returns null when empty. */
export const cleanTranslations = (entity: TranslatableEntity, input: unknown): Record<string, Record<string, unknown>> | null => {
  if (!input || typeof input !== 'object') return null
  const out: Record<string, Record<string, unknown>> = {}
  for (const lang of TRANSLATED_LOCALES) {
    const src = (input as Record<string, any>)[lang]
    if (!src || typeof src !== 'object') continue
    const fields: Record<string, unknown> = {}
    for (const field of TRANSLATABLE_FIELDS[entity]) {
      const value = src[field]
      if (field === 'features') {
        if (Array.isArray(value) && isFilled(value)) {
          fields[field] = value.map(v => (typeof v === 'string' ? v.trim() : String(v ?? '').trim())).filter(Boolean)
        }
      } else if (typeof value === 'string' && value.trim() !== '') {
        fields[field] = value
      }
    }
    if (Object.keys(fields).length > 0) out[lang] = fields
  }
  return Object.keys(out).length > 0 ? out : null
}

/** Put the English/Chinese text over the Thai fields of a mapped row. Empty translations fall back to Thai. */
export const localizeMapped = <T extends Record<string, any>>(entity: TranslatableEntity, mapped: T, locale: ContentLocale): T => {
  if (locale === 'th') return mapped
  const tr = mapped.translations?.[locale]
  if (!tr || typeof tr !== 'object') return mapped
  const out: Record<string, any> = { ...mapped }
  for (const field of TRANSLATABLE_FIELDS[entity]) {
    if (isFilled(tr[field])) out[field] = tr[field]
  }
  // Old Strapi names used by the public site
  if (entity === 'portfolio') {
    out.highlight = out.metricHighlight
    out.description = out.summary
  }
  return out as T
}

// ---------------------------------------------------------------------------
// Single pages (history, policy, values, careers, PDPA, location, contact)
// Their JSON `data` keeps Thai at the top level and the other languages in
// `data.locales.en` / `data.locales.zh` (same shape as the Thai data).
// ---------------------------------------------------------------------------

const asObject = (value: unknown): Record<string, any> | null =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, any>) : null

/** Thai data without the `locales` key. */
export const pageBaseData = (data: unknown): Record<string, any> | null => {
  const obj = asObject(data)
  if (!obj) return null
  const { locales: _locales, ...base } = obj
  return base
}

/** Data for the public site: the translated copy when there is one, otherwise Thai. */
export const pageDataForLocale = (data: unknown, locale: ContentLocale): Record<string, any> | null => {
  if (locale !== 'th') {
    const translated = asObject(asObject(data)?.locales?.[locale])
    if (translated) return translated
  }
  return pageBaseData(data)
}

/** Save `payload` for one language and keep the other languages as they are. */
export const mergePageSave = (current: unknown, payload: unknown, locale: ContentLocale): Record<string, any> => {
  const cur = asObject(current) || {}
  const locales = { ...(asObject(cur.locales) || {}) }
  const incoming = pageBaseData(payload) || {}
  if (locale === 'th') {
    return Object.keys(locales).length ? { ...incoming, locales } : incoming
  }
  locales[locale] = incoming
  return { ...(pageBaseData(cur) || {}), locales }
}
