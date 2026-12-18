import { staticText } from '~/shared/staticTranslations'
export type ContentTranslation = { source: string; en: string; zh: string }

export function localizedPageContent<T extends { translations: ContentTranslation[] }>(
  page: T, language: 'th' | 'en' | 'zh'
) {
  const { translations, ...content } = page
  return translatedContent(content, translations, language)
}

const textFields = new Set([
  'name', 'title', 'shortTitle', 'shortDesc', 'fullDetails', 'badge', 'features', 'excerpt', 'content',
  'subtitle', 'text', 'label', 'alt', 'caption', 'columns', 'rows', 'seoTitle', 'seoDescription',
  'detailHeading', 'summary', 'fullContent', 'desc', 'detailedDesc', 'responsibilities',
  'heroTitle', 'heroAccent', 'heroLead', 'value',
  'intro', 'headingMain', 'headingHighlight', 'heading', 'topicOptions', 'trustBadges', 'channelsTitle',
  'phonesLabel', 'emailsLabel', 'officeHoursTitle', 'officeHours', 'locationTitle', 'locationSubtitle',
  'address', 'formTitle', 'formSubtitle', 'eyebrow', 'lead', 'accent'
])

export function mapContentText<T>(value: T, mapText: (source: string, field: string) => string, field = ''): T {
  if (typeof value === 'string') return (textFields.has(field) ? mapText(value, field) : value) as T
  if (Array.isArray(value)) return value.map(entry => mapContentText(entry, mapText, field)) as T
  if (!value || typeof value !== 'object') return value

  const record = value as Record<string, unknown>
  return Object.fromEntries(
    Object.entries(record).map(([key, entry]) => {
      // News blocks share a data shape, including default table fields on non-table blocks.
      if (key === 'data' && typeof record.type === 'string' && record.type !== 'table' &&
          entry && typeof entry === 'object' && !Array.isArray(entry)) {
        const { columns, rows, ...blockData } = entry as Record<string, unknown>
        if (columns !== undefined || rows !== undefined) {
          return [key, {
            ...mapContentText(blockData, mapText),
            ...(columns !== undefined ? { columns } : {}),
            ...(rows !== undefined ? { rows } : {})
          }]
        }
      }
      return [key, mapContentText(entry, mapText, key)]
    })
  ) as T
}

export function readContentTranslations(value: unknown): ContentTranslation[] {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is ContentTranslation =>
    typeof item?.source === 'string' && typeof item.en === 'string' && typeof item.zh === 'string'
  )
}

export function translatedContent<T>(value: T, translations: unknown, language: 'th' | 'en' | 'zh'): T {
  if (language === 'th') return value
  const entries = readContentTranslations(translations)
  const bySource = new Map(entries.map(item => [item.source.trim(), item[language]]))
  return mapContentText(value, source => bySource.get(source.trim()) || staticText(source, language))
}

export function contentTranslationFields(value: Record<string, unknown>) {
  const fields = new Map<string, string>()
  mapContentText(value, (text, field) => {
    const source = text.trim()
    if (source && !fields.has(source)) fields.set(source, field)
    return text
  })
  return fields
}
