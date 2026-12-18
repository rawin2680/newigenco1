import { contentTranslationFields, readContentTranslations, type ContentTranslation } from '../../shared/contentTranslations'
import { staticTranslations } from '../../shared/staticTranslations'

// Machine translation for content typed in the admin. Free Google endpoint, no API key.
// Set AUTO_TRANSLATE=off to turn it off. A translation typed by an admin is never replaced.
type Language = 'en' | 'zh'
const thai = /[฀-๿]/
const split = /(\[\[(?:[^|\]]*\|)*|\]\]|\]\([^)\s]*\)|[\n*[\]])/
const target: Record<Language, string> = { en: 'en', zh: 'zh-CN' }

export const autoTranslateEnabled = () => process.env.AUTO_TRANSLATE !== 'off'

// Names that must stay as they are. Thai spellings are swapped to the Latin name before translating,
// and common machine spellings are fixed afterwards. Add product names here if needed.
const glossary: Array<[RegExp, string]> = [
  [/ไอเจนโก้|ไอเจนโก/g, 'IGENCO'],
  [/ไอเจนคิว/g, 'iGenQ'],
  [/เรจิสต์\s?เอไอ/g, 'Regist.ai']
]
const fixes: Array<[RegExp, string]> = [
  [/\b(?:Ijenco|iGenco|I-Genco|IGenco|Igenco|Aijenko|Ai Jenko)\b/gi, 'IGENCO'],
  [/\bIGENCO\s?(?:有限公司|株式会社)/g, 'IGENCO 有限公司'],
  [/\b(?:iGenQ|Igenq|I-GenQ)\b/gi, 'iGenQ']
]

// Why the last machine translation failed (Thai, for the admin panel). Empty when all went well.
let lastIssue = ''
export const translateIssue = () => lastIssue
export const resetTranslateIssue = () => { lastIssue = '' }

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))
// Google answers with a redirect to a "sorry" page when it sees too many requests from one address.
// Skip Google for a while after that instead of asking again and again.
let googleBlockedUntil = 0
let memoryBlockedUntil = 0
const cache = new Map<string, string>()

async function google(text: string, language: Language): Promise<string | null> {
  if (Date.now() < googleBlockedUntil) return null
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=th&tl=' + target[language] + '&dt=t', {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ q: text }),
        redirect: 'manual',
        signal: AbortSignal.timeout(8000)
      })
      if (response.status >= 300 && response.status < 400 || response.status === 429) {
        googleBlockedUntil = Date.now() + 10 * 60 * 1000
        lastIssue = 'Google แปลภาษาจำกัดการใช้งานชั่วคราว (ขอแปลถี่เกินไป) รอประมาณ 10-30 นาทีแล้วกดใหม่'
        return null
      }
      if (!response.ok) { lastIssue = 'บริการแปลไม่ตอบสนอง (รหัส ' + response.status + ')'; await sleep(600 * (attempt + 1)); continue }
      const data = await response.json() as unknown[][][]
      const out = (data?.[0] ?? []).map(part => part?.[0] ?? '').join('').trim()
      if (out) return out
      lastIssue = 'บริการแปลส่งข้อความว่างกลับมา'
      return null
    } catch {
      lastIssue = 'เชื่อมต่อบริการแปลไม่ได้หรือช้าเกินไป ตรวจอินเทอร์เน็ต'
      await sleep(600 * (attempt + 1))
    }
  }
  return null
}

// Second free service, used when Google refuses. Limit: 500 characters per request, so long text goes in pieces.
async function myMemory(text: string, language: Language): Promise<string | null> {
  if (Date.now() < memoryBlockedUntil) return null
  const pieces = text.match(/[^.!?。\n]{1,}[.!?。]*\s*|\n/g) ?? [text]
  const chunks: string[] = []
  for (const piece of pieces) {
    const last = chunks[chunks.length - 1]
    if (last !== undefined && last.length + piece.length <= 450) chunks[chunks.length - 1] = last + piece
    else if (piece.length <= 450) chunks.push(piece)
    else for (let i = 0; i < piece.length; i += 450) chunks.push(piece.slice(i, i + 450))
  }
  const out: string[] = []
  for (const chunk of chunks) {
    if (!thai.test(chunk)) { out.push(chunk); continue }
    try {
      const response = await fetch('https://api.mymemory.translated.net/get?q=' + encodeURIComponent(chunk.trim()) + '&langpair=th|' + target[language], { signal: AbortSignal.timeout(8000) })
      const data = await response.json() as { responseData?: { translatedText?: string }; quotaFinished?: boolean }
      const translated = data?.responseData?.translatedText?.trim()
      if (data?.quotaFinished || !translated || /MYMEMORY WARNING|INVALID/i.test(translated)) {
        memoryBlockedUntil = Date.now() + 30 * 60 * 1000
        lastIssue = 'โควตาแปลฟรีของวันนี้หมดแล้ว (ทั้ง Google และ MyMemory) ลองใหม่พรุ่งนี้ หรือพิมพ์คำแปลเองในช่อง EN/ZH'
        return null
      }
      out.push((chunk.match(/^\s*/)?.[0] ?? '') + translated + (chunk.match(/\s*$/)?.[0] ?? ''))
    } catch {
      lastIssue = 'เชื่อมต่อบริการแปลสำรองไม่ได้ ตรวจอินเทอร์เน็ต'
      return null
    }
  }
  return out.join('')
}

async function machine(text: string, language: Language): Promise<string | null> {
  text = glossary.reduce((value, [pattern, name]) => value.replace(pattern, name), text)
  const key = language + '|' + text
  const cached = cache.get(key)
  if (cached) return cached
  const out = (await google(text, language)) ?? (await myMemory(text, language))
  if (!out) return null
  const fixed = fixes.reduce((value, [pattern, name]) => value.replace(pattern, name), out)
  cache.set(key, fixed)
  return fixed
}

async function pool<T, R>(items: T[], size: number, work: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length)
  let next = 0
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, async () => {
    while (next < items.length) {
      const index = next++
      results[index] = await work(items[index]!)
    }
  }))
  return results
}

// Translates one text. Markdown marks, links and line breaks are kept, only the Thai words change.
export async function translateOne(source: string, language: Language): Promise<string | null> {
  const known = staticTranslations[source.trim()]?.[language]
  if (known) return known
  const parts = source.split(split)
  let failed = false
  const translated = [...parts]
  const runs = parts.map((part, index) => ({ part, index })).filter(item => item.index % 2 === 0 && thai.test(item.part))
  const done = await pool(runs, 4, async ({ part }) => {
    const key = part.trim()
    const hit = staticTranslations[key]?.[language]
    const text = hit ?? await machine(key, language)
    if (!text) failed = true
    return text ? (part.match(/^\s*/)?.[0] ?? '') + text + (part.match(/\s*$/)?.[0] ?? '') : part
  })
  if (failed) return null
  runs.forEach((run, i) => { translated[run.index] = done[i]! })
  return translated.join('')
}

export async function translateTexts(texts: string[], language: Language): Promise<Record<string, string>> {
  const unique = [...new Set(texts.map(text => text.trim()).filter(text => thai.test(text)))].slice(0, 300)
  const out: Record<string, string> = {}
  const results = await pool(unique, 3, text => translateOne(text, language))
  unique.forEach((text, i) => { if (results[i]) out[text] = results[i]! })
  return out
}

// Fills the empty EN/ZH boxes of a saved item. Boxes an admin already filled stay as they are.
export async function autoFillTranslations(
  current: ContentTranslation[], source: Record<string, unknown>
): Promise<ContentTranslation[]> {
  if (!autoTranslateEnabled()) return current
  const bySource = new Map(current.map(item => [item.source.trim(), { ...item }]))
  const needed = { en: [] as string[], zh: [] as string[] }
  for (const text of contentTranslationFields(source).keys()) {
    if (!thai.test(text)) continue
    const entry = bySource.get(text)
    if (!entry?.en) needed.en.push(text)
    if (!entry?.zh) needed.zh.push(text)
  }
  for (const language of ['en', 'zh'] as const) {
    if (!needed[language].length) continue
    const translated = await translateTexts(needed[language], language)
    for (const [text, value] of Object.entries(translated)) {
      const entry = bySource.get(text) ?? { source: text, en: '', zh: '' }
      if (!entry[language]) entry[language] = value
      bySource.set(text, entry)
    }
  }
  return [...bySource.values()]
}

export { readContentTranslations }

// Page editors save their whole content as one object with a `translations` list inside.
export async function autoFillPagePayload<T extends Record<string, any>>(payload: T): Promise<T> {
  if (!autoTranslateEnabled() || !payload || typeof payload !== 'object') return payload
  try {
    const { translations, ...content } = payload
    const fields = contentTranslationFields(content)
    const filled = await autoFillTranslations(readContentTranslations(translations), content)
    return { ...payload, translations: filled.filter(item => fields.has(item.source) && (item.en || item.zh)) }
  } catch {
    return payload
  }
}
