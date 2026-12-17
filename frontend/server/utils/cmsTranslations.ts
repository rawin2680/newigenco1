import { createError } from 'h3'
import { contentTranslationFields, readContentTranslations } from '../../shared/contentTranslations'
import { autoFillTranslations } from './autoTranslate'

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

// Same as cmsTranslations, then fills the empty EN/ZH boxes with machine translation.
// `existing` is what is stored now: used when the request sends no translations at all.
export async function cmsTranslationsAuto(value: unknown, source: Record<string, unknown>, existing?: unknown) {
  const checked = cmsTranslations(value, source)
  const base = checked ?? readContentTranslations(existing)
  try {
    const filled = await autoFillTranslations(base, source)
    const fields = contentTranslationFields(source)
    return filled.filter(item => fields.has(item.source) && (item.en || item.zh))
  } catch {
    return checked
  }
}
