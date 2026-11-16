// One-off, idempotent WP (igenco.dev) -> Strapi migration. `npm run migrate:wp`
// Needs env CMS_URL, CMS_ADMIN_TOKEN (full-access API token), WP_URL — see README "ย้ายข้อมูลจาก igenco.dev".
// Everything fetched from WP is treated as data: it is sanitized (transform.mjs) before it reaches Strapi.
import {
  CATEGORIES, CUSTOMER_GROUP_PRODUCTS, EXCLUDED_PAGES, PAGE_MAP, PRODUCT_META,
} from './mapping.mjs'
import {
  cleanWpHtml, matchHomeLogos, parseCustomerLogos, parseCustomers, parseHomeLogos,
  rewriteBodyImages, findDemoText, sectorOf, toPost, toProduct,
} from './transform.mjs'
import { mediaStats, uploadFromUrl, upsertBySlug, upsertSingle } from './strapi.mjs'
import { HOME, IGENQ, SITE_SETTING } from './seed.mjs'

try {
  process.loadEnvFile('.env')
} catch {
  /* env may come from the shell */
}
const WP = (process.env.WP_URL ?? 'https://igenco.dev').replace(/\/+$/, '')
if (!process.env.CMS_ADMIN_TOKEN) {
  console.error('CMS_ADMIN_TOKEN is missing: create a full-access API token in Strapi admin (Settings > API Tokens).')
  process.exit(1)
}

const counts = {}
const tally = (collection, { created }) => {
  counts[collection] ??= { created: 0, updated: 0 }
  counts[collection][created ? 'created' : 'updated']++
}
const migrated = [] // { slug, text } for the post-run demo-text guard
const warnings = []
const warn = (msg) => {
  warnings.push(msg)
  console.warn(`  ! ${msg}`)
}

const getJson = async (path) => {
  const res = await fetch(`${WP}${path}`)
  if (!res.ok) throw new Error(`WP ${path} -> ${res.status}`)
  return res.json()
}
const getText = async (path) => {
  const res = await fetch(`${WP}${path}`)
  if (!res.ok) throw new Error(`WP ${path} -> ${res.status}`)
  return res.text()
}
const legacyPathOf = (link) => {
  const { pathname } = new URL(link)
  try {
    return decodeURIComponent(pathname)
  } catch {
    return pathname
  }
}
const normKey = (name) => name.toLowerCase().replace(/[\s()\-.]/g, '')

/** Upload every body image, then rewrite the body to Strapi URLs and drop anything that is not on /uploads/. */
async function localiseBody(rawHtml, alt) {
  const { html, imageUrls } = cleanWpHtml(rawHtml)
  const urlMap = {}
  for (const src of imageUrls) {
    const file = await uploadFromUrl(src, alt)
    urlMap[src] = file?.url ?? null
  }
  return rewriteBodyImages(html, urlMap)
}

async function cover(url, alt, label) {
  if (!url) {
    warn(`no cover image for ${label}`)
    return undefined
  }
  const file = await uploadFromUrl(url, alt)
  if (!file) warn(`cover download failed for ${label}`)
  return file?.id
}

// --- 1. categories -----------------------------------------------------------------------------------------
console.log('> product-categories')
const categoryIds = {}
for (const c of CATEGORIES) {
  const r = await upsertBySlug('product-categories', { name: c.name, slug: c.slug, order: c.order })
  tally('product-categories', r)
  categoryIds[c.slug] = r.documentId
}

// --- 2. clients ---------------------------------------------------------------------------------------------
console.log('> clients')
const customerHtml = await getText('/customer-2/')
const groups = parseCustomers(customerHtml)
const logoByName = parseCustomerLogos(customerHtml)
const homeLogos = parseHomeLogos(await getText('/'))
const onHome = matchHomeLogos(homeLogos, logoByName)

const clientByKey = new Map() // normKey -> { name, documentId }
const clientNames = []
for (const g of groups) for (const n of g.clients) if (!clientNames.some((x) => normKey(x) === normKey(n))) clientNames.push(n)
for (const [i, name] of clientNames.entries()) {
  const logoUrl = logoByName[name] ?? Object.entries(logoByName).find(([n]) => normKey(n) === normKey(name))?.[1]
  const logo = logoUrl ? await uploadFromUrl(logoUrl, name) : null
  if (!logo) warn(`no logo for client "${name}"`)
  const showOnHome = [...onHome].some((n) => normKey(n) === normKey(name))
  const r = await upsertBySlug(
    'clients',
    { name, sector: sectorOf(name), showOnHome, order: i + 1, ...(logo ? { logo: logo.id } : {}) },
    { key: 'name' },
  )
  tally('clients', r)
  migrated.push({ slug: `client:${name}`, text: name })
  clientByKey.set(normKey(name), { name, documentId: r.documentId })
}
console.log(`  home logos: ${homeLogos.length} on WP home, ${onHome.size} matched to a client (showOnHome)`)

// --- 3. products ---------------------------------------------------------------------------------------------
console.log('> products')
const clientsOfProduct = {}
for (const g of groups) {
  const slug = CUSTOMER_GROUP_PRODUCTS[g.group]
  if (!slug) {
    if (g.clients.length) warn(`customer group "${g.group}" has clients but no product mapping`)
    continue
  }
  clientsOfProduct[slug] = [...new Set(g.clients.map((n) => clientByKey.get(normKey(n))?.documentId).filter(Boolean))]
}

const wpProducts = await getJson('/wp-json/wp/v2/wpt-product?per_page=100')
for (const wp of wpProducts) {
  const meta = PRODUCT_META[wp.slug]
  if (!meta) {
    warn(`WP product "${wp.slug}" has no PRODUCT_META — skipped`)
    continue
  }
  const p = toProduct(wp, meta.category) // PRODUCT_META is the source of truth for the category
  const { coverSourceUrl, category, body: _cleaned, ...fields } = p
  const body = await localiseBody(wp.content?.rendered, p.name)
  const coverId = await cover(coverSourceUrl, p.name, `product ${p.slug}`)
  const r = await upsertBySlug('products', {
    ...fields,
    body,
    category: { set: [categoryIds[category]] },
    clients: { set: clientsOfProduct[p.slug] ?? [] },
    ...(coverId ? { cover: coverId } : {}),
  })
  tally('products', r)
  migrated.push({ slug: `product:${p.slug}`, text: [p.name, p.tagline, p.summary, body].join(' ') })
}

// --- 3b. iGenQ seed (no WP page; stays a draft for the editor) ---------------------------------------------
{
  const r = await upsertBySlug(
    'products',
    { ...IGENQ, category: { set: [categoryIds[IGENQ.category]] } },
    { publish: false, createOnly: true }, // Editor owns iGenQ after the first run
  )
  tally('products', r)
}

// --- 4. posts ------------------------------------------------------------------------------------------------
console.log('> posts')
for (const wp of await getJson('/wp-json/wp/v2/posts?per_page=100')) {
  const p = toPost(wp)
  const { coverSourceUrl, ...fields } = p
  const body = await localiseBody(wp.content?.rendered, p.title)
  const coverId = await cover(coverSourceUrl, p.title, `post ${p.slug}`)
  const r = await upsertBySlug('posts', { ...fields, body, ...(coverId ? { cover: coverId } : {}) })
  tally('posts', r)
  migrated.push({ slug: `post:${p.slug}`, text: [p.title, p.excerpt, body].join(' ') })
}

// --- 5. pages ------------------------------------------------------------------------------------------------
console.log('> pages')
for (const wp of await getJson('/wp-json/wp/v2/pages?per_page=100')) {
  if (EXCLUDED_PAGES.includes(wp.slug)) continue
  const map = PAGE_MAP[wp.slug]
  if (!map) {
    warn(`WP page "${wp.slug}" is neither in PAGE_MAP nor EXCLUDED_PAGES — skipped`)
    continue
  }
  const body = await localiseBody(wp.content?.rendered, map.title)
  const r = await upsertBySlug('pages', { title: map.title, slug: map.slug, body, legacyPath: legacyPathOf(wp.link) })
  tally('pages', r)
  migrated.push({ slug: `page:${map.slug}`, text: [map.title, body].join(' ') })
}

// --- 6. site-setting + home (single types) -------------------------------------------------------------------
console.log('> site-setting, home')
await upsertSingle('site-setting', SITE_SETTING)
await upsertSingle('home', HOME)

// --- summary -------------------------------------------------------------------------------------------------
console.log('\nSUMMARY')
for (const [name, c] of Object.entries(counts)) console.log(`  ${name}: created: ${c.created}, updated: ${c.updated}`)
console.log('  site-setting, home: upserted (single types)')
console.log(`  media: uploaded: ${mediaStats.uploaded}, cached: ${mediaStats.cached}, failed: ${mediaStats.failed}`)
console.log(`  warnings: ${warnings.length}`)
for (const w of warnings) console.log(`    - ${w}`)

const demo = findDemoText(migrated)
if (demo.length) {
  console.error(`\nDEMO TEXT GUARD FAILED (spec §8) in: ${demo.join(', ')}`)
  process.exit(1)
}
console.log('  demo-text guard: clean')
