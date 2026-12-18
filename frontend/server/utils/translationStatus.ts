import { contentTranslationFields, readContentTranslations, type ContentTranslation } from '../../shared/contentTranslations'
import { staticText } from '../../shared/staticTranslations'
import { autoFillTranslations, resetTranslateIssue, translateIssue } from './autoTranslate'
import { getPrisma } from './prisma'

export type TranslationItem = {
  kind: 'news' | 'product' | 'page'
  id: string
  title: string
  missingEn: number
  missingZh: number
}

type Loaded = TranslationItem & { source: Record<string, unknown>; translations: ContentTranslation[]; save: (next: ContentTranslation[]) => Promise<void> }

const thai = /[฀-๿]/
const pageModels = [
  ['history', 'หน้าประวัติความเป็นมา', 'cmsHistoryPage'],
  ['careers', 'หน้าร่วมงานกับเรา', 'cmsCareersPage'],
  ['policy', 'หน้านโยบายบริษัท', 'cmsPolicyPage'],
  ['pdpa', 'หน้า PDPA', 'cmsPdpaPage'],
  ['values', 'หน้าค่านิยมองค์กร', 'cmsValuesPage']
] as const

function count(source: Record<string, unknown>, translations: ContentTranslation[]) {
  const by = new Map(translations.map(item => [item.source.trim(), item]))
  let missingEn = 0
  let missingZh = 0
  for (const text of contentTranslationFields(source).keys()) {
    if (!thai.test(text)) continue
    const entry = by.get(text)
    if (!entry?.en && staticText(text, 'en') === text) missingEn++
    if (!entry?.zh && staticText(text, 'zh') === text) missingZh++
  }
  return { missingEn, missingZh }
}

async function loadAll(): Promise<Loaded[]> {
  const prisma = await getPrisma() as any
  const items: Loaded[] = []
  const add = (base: Pick<TranslationItem, 'kind' | 'id' | 'title'>, source: Record<string, unknown>, translations: unknown,
    save: (next: ContentTranslation[]) => Promise<void>) => {
    const list = readContentTranslations(translations)
    items.push({ ...base, ...count(source, list), source, translations: list, save })
  }

  for (const row of await prisma.cmsNewsArticle.findMany({ where: { deletedAt: null }, orderBy: { sortOrder: 'asc' } })) {
    add({ kind: 'news', id: row.documentId, title: row.title },
      { title: row.title, excerpt: row.excerpt, content: row.content, detail: row.detail ?? undefined }, row.translations,
      next => prisma.cmsNewsArticle.update({ where: { id: row.id }, data: { translations: next } }))
  }
  for (const row of await prisma.cmsProduct.findMany({ where: { deletedAt: null }, orderBy: { sortOrder: 'asc' } })) {
    add({ kind: 'product', id: row.documentId, title: row.name },
      { name: row.name, shortDesc: row.shortDesc, fullDetails: row.fullDetails, badge: row.badge, features: row.features ?? [], blocks: row.blocks ?? undefined },
      row.translations, next => prisma.cmsProduct.update({ where: { id: row.id }, data: { translations: next } }))
  }
  for (const [key, title, model] of pageModels) {
    const row = await prisma[model].findFirst({ where: { id: 1 } })
    if (!row?.data) continue
    const { translations, ...content } = row.data as Record<string, unknown>
    add({ kind: 'page', id: key, title }, content, translations,
      next => prisma[model].update({ where: { id: 1 }, data: { data: { ...(row.data as object), translations: next } } }))
  }
  for (const row of await prisma.cmsCustomPage.findMany()) {
    const { translations, ...content } = row.data as Record<string, unknown>
    add({ kind: 'page', id: `custom:${row.slug}`, title: (row.title || '').trim() || `/pages/${row.slug}` }, content, translations,
      next => prisma.cmsCustomPage.update({ where: { slug: row.slug }, data: { data: { ...(row.data as object), translations: next } } }))
  }
  return items
}

export async function translationStatus(): Promise<TranslationItem[]> {
  return (await loadAll()).map(({ source, translations, save, ...item }) => item)
}

// Translates up to `limit` items that still have empty EN/ZH boxes. Boxes already filled are never touched.
// `skip` lists items that already failed in this run, so one stuck item cannot block the others.
export async function translateMissing(limit = 6, skip: string[] = []) {
  resetTranslateIssue()
  const items = await loadAll()
  const todo = items.filter(item => (item.missingEn || item.missingZh) && !skip.includes(`${item.kind}:${item.id}`))
  let done = 0
  const failed: Array<{ key: string; title: string; reason: string }> = []
  for (const item of todo.slice(0, limit)) {
    const next = await autoFillTranslations(item.translations, item.source)
    const fields = contentTranslationFields(item.source)
    const kept = next.filter(entry => fields.has(entry.source) && (entry.en || entry.zh))
    await item.save(kept)
    const left = count(item.source, kept)
    if (left.missingEn || left.missingZh) {
      failed.push({ key: `${item.kind}:${item.id}`, title: item.title, reason: translateIssue() || 'ข้อความนี้แปลไม่ได้ ลองแก้ข้อความหรือพิมพ์คำแปลเอง' })
    } else done++
  }
  return { done, remaining: Math.max(0, todo.length - done - failed.length), failed }
}
