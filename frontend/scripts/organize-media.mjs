// Files every uploaded picture under a folder that says where it is used, with a readable name.
//   products/<product-slug>/cover-<id>.webp        news/<news-slug>/cover-<id>.jpg
//   pages/<page-slug>/…  about/<history|policy|…>/…  contact/…  hero/…  unused/…  other/…
// The link /api/media/<id> never changes, only the file path stored in the database does.
// Dry run by default. Use --apply to move files. A file is copied, the database is updated, then the old file is removed.
import { copyFile, mkdir, stat, unlink, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { dirname, resolve, sep } from 'node:path'
import { PrismaClient } from '@prisma/client'

const apply = process.argv.includes('--apply')
const uploadDir = resolve(process.env.UPLOAD_DIR?.trim() || './uploads')
const prisma = new PrismaClient()

const slugify = (text, fallback) => String(text ?? '').replace(/\.[A-Za-z0-9]{2,5}$/, '').normalize('NFKD').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase().slice(0, 40) || fallback
const idsIn = (value) => {
  const found = new Set()
  for (const match of JSON.stringify(value ?? '').matchAll(/\/api\/media\/(\d+)/g)) found.add(Number(match[1]))
  return found
}

// id -> { folder, role }. First claim wins, so cover pictures come before pictures inside articles.
const usage = new Map()
const claim = (ids, folder, role) => { for (const id of ids) if (!usage.has(id)) usage.set(id, { folder, role }) }

for (const row of await prisma.cmsProduct.findMany()) {
  const folder = `products/${slugify(row.slug || row.name, 'product-' + row.id)}`
  claim(idsIn(row.imageUrl), folder, 'cover')
  claim(idsIn(row.blocks), folder, 'content')
}
for (const row of await prisma.cmsNewsArticle.findMany()) {
  const folder = `news/${slugify(row.slug || row.title, 'news-' + row.id)}`
  claim(idsIn(row.coverImageUrl), folder, 'cover')
  claim(idsIn(row.fallbackImageUrl), folder, 'cover')
  claim(idsIn(row.detail), folder, 'content')
}
for (const row of await prisma.cmsPortfolioCase.findMany()) claim(idsIn(row.coverImageUrl), `news/portfolio-${slugify(row.title, 'case-' + row.id)}`, 'cover')
for (const row of await prisma.cmsCustomPage.findMany()) {
  const hero = row.slug === 'site-cover'
  claim(idsIn(row.data), hero ? 'hero' : `pages/${slugify(row.slug, 'page-' + row.id)}`, hero ? 'cover' : 'content')
}
for (const [name, model] of [['history', 'cmsHistoryPage'], ['policy', 'cmsPolicyPage'], ['values', 'cmsValuesPage'], ['careers', 'cmsCareersPage'], ['pdpa', 'cmsPdpaPage'], ['organization', 'cmsOrganizationPage']]) {
  const row = await prisma[model].findFirst({ where: { id: 1 } }).catch(() => null)
  if (row) claim(idsIn(row.data), `about/${name}`, 'image')
}
for (const [name, model] of [['contact', 'cmsContactPage'], ['location', 'cmsLocationPage']]) {
  const row = await prisma[model].findFirst({ where: { id: 1 } }).catch(() => null)
  if (row) claim(idsIn(row.data), 'contact', name)
}
const nav = await prisma.cmsNavbarConfig.findFirst({ where: { id: 1 } })
if (nav) claim(idsIn(nav.data), 'other', 'menu')
const mail = await prisma.cmsInquiryEmailTemplate.findFirst({ where: { id: 1 } })
if (mail) claim(idsIn(mail.data), 'other', 'email')

const rows = await prisma.cmsMediaFile.findMany({ orderBy: { id: 'asc' } })
console.log(`[ORGANIZE] uploadDir=${uploadDir} apply=${apply} rows=${rows.length}`)
let moved = 0, skipped = 0
const taken = new Set(rows.map(row => row.filePath).filter(Boolean))
for (const row of rows) {
  if (!row.filePath) { skipped++; continue }
  if (String(row.name || '').startsWith('igenco:admin-avatar:')) { skipped++; continue }
  const use = usage.get(row.id) ?? { folder: 'unused', role: 'image' }
  const ext = row.filePath.split('.').pop()
  const label = use.role === 'content' || use.role === 'image' || use.folder === 'unused' ? slugify(row.name, 'image') : use.role
  const target = `${use.folder}/${label}-${row.id}.${ext}`
  if (target === row.filePath) continue
  const from = resolve(uploadDir, row.filePath)
  const to = resolve(uploadDir, target)
  if (!from.startsWith(uploadDir + sep) || !to.startsWith(uploadDir + sep)) { console.log(`  [SKIP unsafe] id=${row.id}`); skipped++; continue }
  const restore = !existsSync(from)
  if (restore && !row.data?.length) { console.log(`  [SKIP missing file, no copy in database] id=${row.id} ${row.filePath}`); skipped++; continue }
  if (taken.has(target)) { console.log(`  [SKIP name taken] id=${row.id} ${target}`); skipped++; continue }
  console.log(`  ${apply ? '[MOVE]' : '[DRY]'}${restore ? ' [restored from database]' : ''} id=${row.id} ${row.filePath} -> ${target}`)
  if (apply) {
    await mkdir(dirname(to), { recursive: true, mode: 0o750 })
    if (restore) {
      // The file on disk is gone but the database still holds a copy: write it back at its new place.
      await writeFile(to, row.data, { mode: 0o640 })
      if ((await stat(to)).size !== row.data.length) throw new Error(`size mismatch for id=${row.id}`)
    } else {
      await copyFile(from, to)
      if ((await stat(to)).size !== (await stat(from)).size) throw new Error(`size mismatch for id=${row.id}`)
    }
    try {
      await prisma.cmsMediaFile.update({ where: { id: row.id }, data: { filePath: target } })
    } catch (err) {
      await unlink(to).catch(() => {})
      throw err
    }
    if (!restore) await unlink(from)
    taken.add(target)
  }
  moved++
}
console.log(`[ORGANIZE_SUMMARY] apply=${apply} moved=${moved} skipped=${skipped}`)
await prisma.$disconnect()
