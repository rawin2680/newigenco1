// Pure transforms: WordPress REST payloads / HTML -> Strapi input shapes. No I/O, no network.
import sanitizeHtml from 'sanitize-html'
import * as cheerio from 'cheerio'
import { POST_SLUGS, PRODUCT_META } from './mapping.mjs'

const SHORTCODE_RE = /\[\/?[a-z_][a-z0-9_-]*(?:\s[^\]]*)?\]/gi
const UPLOADS_RE = /\/wp-content\/uploads\//

const ALLOWED_TAGS = [
  'p', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'a', 'strong', 'em', 'blockquote',
  'table', 'thead', 'tbody', 'tr', 'th', 'td', 'img', 'figure', 'figcaption', 'br',
]

/** Strip WP/Elementor/WPBakery markup down to clean rich text. */
export function cleanWpHtml(html) {
  const imageUrls = []
  const out = sanitizeHtml((html ?? '').replace(SHORTCODE_RE, ''), {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: { a: ['href'], img: ['src', 'alt'] },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowedSchemesByTag: { img: ['http', 'https'] },
    disallowedTagsMode: 'discard', // script/style content is dropped too
    transformTags: {
      h1: 'h2',
      h5: 'h4',
      h6: 'h4',
    },
    exclusiveFilter: (frame) => {
      if (frame.tag === 'img') return !frame.attribs.src
      if (['p', 'h2', 'h3', 'h4', 'li', 'blockquote'].includes(frame.tag)) return !frame.text.trim() && !frame.mediaChildren.length
      return false
    },
  })
    .replace(/\u00a0/g, ' ')
    .trim()

  for (const m of out.matchAll(/<img\b[^>]*?\ssrc="([^"]+)"/g)) {
    const src = m[1].replace(/&amp;/g, '&')
    if (UPLOADS_RE.test(src) && !imageUrls.includes(src)) imageUrls.push(src)
  }
  return { html: out, imageUrls }
}

const textOf = (html) => cheerio.load(`<div>${html ?? ''}</div>`)('div').text().replace(/\s+/g, ' ').trim()

const excerptFrom = (wpExcerpt, cleanedBody) => {
  const t = textOf(wpExcerpt)
  if (t) return t
  const b = textOf(cleanedBody)
  return b.length > 160 ? `${b.slice(0, 157).trimEnd()}...` : b
}

const decodePath = (link) => {
  const { pathname } = new URL(link)
  try {
    return decodeURIComponent(pathname)
  } catch {
    return pathname
  }
}

const coverOf = (wp) => wp.yoast_head_json?.og_image?.[0]?.url ?? null

/** WP post -> Strapi post input. `date` is WP local (Bangkok) time, so slice the date part as-is. */
export function toPost(wp) {
  const slug = POST_SLUGS[wp.id]
  if (!slug) throw new Error(`No ascii slug for WP post id ${wp.id} — add it to POST_SLUGS in mapping.mjs`)
  const { html: body } = cleanWpHtml(wp.content?.rendered)
  return {
    title: textOf(wp.title?.rendered),
    slug,
    publishedDate: String(wp.date).slice(0, 10),
    excerpt: excerptFrom(wp.excerpt?.rendered, body),
    body,
    legacyPath: decodePath(wp.link),
    coverSourceUrl: coverOf(wp),
  }
}

/** WP wpt-product -> Strapi product input. Name/altName/tagline/order/award come from the mapping. */
export function toProduct(wp, categorySlug) {
  const meta = PRODUCT_META[wp.slug]
  if (!meta) throw new Error(`No PRODUCT_META for WP product slug "${wp.slug}"`)
  const { html: body } = cleanWpHtml(wp.content?.rendered)
  return {
    name: meta.name,
    altName: meta.altName ?? null,
    slug: wp.slug,
    category: categorySlug,
    order: meta.order,
    tagline: meta.tagline,
    summary: meta.tagline,
    body,
    legacyPath: decodePath(wp.link),
    coverSourceUrl: coverOf(wp),
    award: meta.award ?? null,
  }
}

/** Scrape /customer-2/ : each <h2> heading starts a product group, each following <h3> image-box title is a client. */
export function parseCustomers(html) {
  const $ = cheerio.load(html)
  const groups = []
  $('h2.elementor-heading-title, h3.elementor-image-box-title').each((_, el) => {
    const text = $(el).text().replace(/\s+/g, ' ').trim()
    if (!text) return
    if (el.tagName === 'h2') {
      groups.push({ group: text, clients: [] })
    } else if (groups.length) {
      const g = groups[groups.length - 1]
      if (!g.clients.includes(text)) g.clients.push(text)
    }
  })
  return groups
}

const squash = (s) => s.replace(/\s+/g, ' ').trim()
const lazySrc = ($img) => $img.attr('data-src') || $img.attr('src')
const isHttp = (u) => typeof u === 'string' && /^https?:\/\//.test(u)

/** /customer-2/ image-boxes: client name -> logo URL (first logo wins; unnamed boxes are skipped). */
export function parseCustomerLogos(html) {
  const $ = cheerio.load(html)
  const logos = {}
  $('.elementor-image-box-wrapper').each((_, el) => {
    const name = squash($(el).find('.elementor-image-box-title').text())
    const src = lazySrc($(el).find('img').first())
    if (name && isHttp(src) && !logos[name]) logos[name] = src
  })
  return logos
}

/** Home-page logo carousel (WP gallery): the logo URLs in order. No client names exist there. */
export function parseHomeLogos(html) {
  const $ = cheerio.load(html)
  const out = []
  $('figure.gallery-item img').each((_, el) => {
    const src = lazySrc($(el))
    if (isHttp(src) && !out.includes(src)) out.push(src)
  })
  return out
}

const stemOf = (url) => decodePath(url).split('/').pop().replace(/\.[a-z0-9]+$/i, '')
const baseStemOf = (url) => stemOf(url).replace(/-\d+$/, '')

/**
 * Which clients' logos appear on the WP home page? The carousel has no names, and WP re-uploaded logos with
 * `-1`/`-2` suffixes, so match by file stem (exact first), then by stem without a numeric suffix.
 * A match is accepted only when it points to exactly one client (ambiguous ones are skipped).
 * @param {string[]} homeLogoUrls  @param {Record<string,string>} clientLogos name -> logo URL
 * @returns {Set<string>} client names that should be showOnHome
 */
export function matchHomeLogos(homeLogoUrls, clientLogos) {
  const entries = Object.entries(clientLogos)
  const matched = new Set()
  for (const home of homeLogoUrls) {
    for (const keyOf of [stemOf, baseStemOf]) {
      const hits = entries.filter(([, u]) => keyOf(u) === keyOf(home) || (keyOf === baseStemOf && stemOf(u) === stemOf(home)))
      const names = [...new Set(hits.map(([n]) => n))]
      if (names.length === 1) {
        matched.add(names[0])
        break
      }
      if (names.length > 1) break // ambiguous at this level; a looser key would only be worse
    }
  }
  return matched
}

/** Best-effort sector from the client name (spec: Task 6 Step 5). */
export function sectorOf(name) {
  if (/มหาวิทยาลัย/.test(name)) return 'education'
  if (/สมาคม/.test(name)) return 'association'
  if (/สถาบัน|การท่องเที่ยว|สำนักงาน/.test(name)) return 'government'
  return 'private'
}

/**
 * Rewrite body images to uploaded Strapi URLs and drop every other image, so the public site
 * never makes the browser request another host.
 * @param {string} html  @param {Record<string, string|null|undefined>} urlMap source URL -> Strapi `/uploads/...` URL
 */
export function rewriteBodyImages(html, urlMap) {
  const $ = cheerio.load(`<div id="r">${html ?? ''}</div>`, null, false)
  $('#r img').each((_, el) => {
    const $img = $(el)
    const src = $img.attr('src') ?? ''
    const mapped = urlMap[src]
    if (mapped && mapped.startsWith('/uploads/')) {
      $img.attr('src', mapped)
    } else if (!src.startsWith('/uploads/')) {
      $img.remove()
    }
  })
  $('#r figure').each((_, el) => {
    if (!$(el).find('img').length && !$(el).text().trim()) $(el).remove()
  })
  return $('#r').html().trim()
}

const DEMO_TEXT_RE = /lorem|john doe|courbevoie|2\.6x|287\+/i

/** Post-run guard: slugs of items whose text still contains the old theme's demo content (spec §8). */
export function findDemoText(items) {
  return items.filter(({ text }) => DEMO_TEXT_RE.test(text ?? '')).map(({ slug }) => slug)
}
