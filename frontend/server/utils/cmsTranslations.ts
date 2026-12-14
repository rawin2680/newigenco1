import { createError } from 'h3'
import { contentTranslationFields, readContentTranslations } from '../../shared/contentTranslations'

export function cmsTranslations(value: unknown, source: Record<string, unknown>) {
  if (value === undefined) return undefined
  const entries = readContentTranslations(value)
  if (!Array.isArray(value) || entries.length !== value.length || entries.length > 500) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid content translations' })
  }
  const fields = contentTranslationFields(source)
  const bySource = new Map(
    entries.map(item => {
      const original = item.source.trim()
      return [original, { source: original, en: item.en.trim(), zh: item.zh.trim() }] as const
    })
  )
  return [...bySource.values()].filter(item => fields.has(item.source) && (item.en || item.zh))
}
