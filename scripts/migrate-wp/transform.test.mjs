import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import {
  cleanWpHtml, toPost, toProduct, parseCustomers, parseCustomerLogos, parseHomeLogos, matchHomeLogos, sectorOf, rewriteBodyImages, findDemoText,
} from './transform.mjs'
import { CATEGORIES, CUSTOMER_GROUP_PRODUCTS, EXCLUDED_PAGES, PAGE_MAP, POST_SLUGS, PRODUCT_META } from './mapping.mjs'

const fx = (name) => readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8')
const fixturePost = JSON.parse(fx('post-16th-anniversary.json'))
const fixtureHuris = JSON.parse(fx('product-i-huris.json'))
const customer2Html = fx('customer-2-excerpt.html')

describe('cleanWpHtml', () => {
  test('strips shortcodes, styles, classes, scripts, empty p', () => {
    const { html } = cleanWpHtml('<p class="x" style="color:red">[vc_row]ข้อความ[/vc_row]</p><p> </p><script>x()</script>')
    expect(html).toBe('<p>ข้อความ</p>')
  })
  test('collects igenco.dev upload image urls', () => {
    const { imageUrls } = cleanWpHtml('<img src="https://igenco.dev/wp-content/uploads/2022/12/a.png" class="y">')
    expect(imageUrls).toEqual(['https://igenco.dev/wp-content/uploads/2022/12/a.png'])
  })
  test('demotes h1 to h2', () => {
    expect(cleanWpHtml('<h1>หัวข้อ</h1>').html).toBe('<h2>หัวข้อ</h2>')
  })
  test('keeps a[href] but strips javascript: hrefs', () => {
    const { html } = cleanWpHtml('<p><a href="https://example.com/x" target="_blank">ok</a> <a href="javascript:alert(1)">bad</a></p>')
    expect(html).toContain('<a href="https://example.com/x">ok</a>')
    expect(html).not.toContain('javascript:')
  })
  test('keeps a paragraph that only wraps an image', () => {
    const { html } = cleanWpHtml('<p><img class="a" src="https://igenco.dev/wp-content/uploads/2026/05/x.jpg" alt=""></p>')
    expect(html).toBe('<p><img src="https://igenco.dev/wp-content/uploads/2026/05/x.jpg" alt="" /></p>')
  })
  test('ignores images outside /wp-content/uploads/ in imageUrls', () => {
    const { imageUrls } = cleanWpHtml(
      '<img src="https://www.igenco.co.th/images/2.jpg"><img src="https://igenco.dev/wp-content/uploads/2022/12/a.png"><img src="https://igenco.dev/wp-content/uploads/2022/12/a.png">',
    )
    expect(imageUrls).toEqual(['https://igenco.dev/wp-content/uploads/2022/12/a.png'])
  })
})

describe('toPost', () => {
  test('decodes legacy Thai path and uses mapped ascii slug', () => {
    const p = toPost(fixturePost)
    expect(p.slug).toBe('16th-anniversary')
    expect(p.legacyPath).toBe('/การเฉลิมฉลอง-ครบรอบ-16-ปี/')
    expect(p.publishedDate).toBe('2026-05-28')
    expect(p.title).toBe('การเฉลิมฉลอง ครบรอบ 16 ปี')
    expect(p.body).toContain('/wp-content/uploads/2026/05/16-anniversary-1024x576.jpg')
    expect(p.coverSourceUrl).toMatch(/^https:\/\/igenco\.dev\/wp-content\/uploads\//)
  })
  test('throws for a post id without a mapped slug', () => {
    expect(() => toPost({ ...fixturePost, id: 1 })).toThrow(/POST_SLUGS/)
  })
})

describe('toProduct', () => {
  test('takes name/altName from mapping, not WP title', () => {
    const p = toProduct(fixtureHuris, 'enterprise-software')
    expect([p.name, p.altName, p.slug, p.legacyPath]).toEqual(['HR.ai', 'i-Huris', 'i-huris', '/product/i-huris/'])
    expect(p.category).toBe('enterprise-software')
    expect(p.award).toBe('The Winner · OIIO2019')
    expect(p.order).toBe(PRODUCT_META['i-huris'].order)
  })
})

describe('parseCustomers', () => {
  test('groups clients under product headings', () => {
    const groups = parseCustomers(customer2Html)
    expect(groups[0].group).toMatch(/ERP/)
    expect(groups[0].clients).toContain('การท่องเที่ยวแห่งประเทศไทย')
    expect(groups[1].group).toMatch(/i-Huris/)
    expect(groups[1].clients).toContain('footjoy thailand')
  })
})

describe('mapping', () => {
  test('excludes demo pages and covers 6 posts / 12 products', () => {
    expect(EXCLUDED_PAGES).toContain('cri_demo')
    expect(Object.values(PAGE_MAP).map((p) => p.slug)).toContain('careers')
    expect(Object.keys(POST_SLUGS)).toHaveLength(6)
    expect(Object.keys(PRODUCT_META)).toHaveLength(12)
  })
})

test('every PRODUCT_META category exists in CATEGORIES', () => {
  const slugs = CATEGORIES.map((c) => c.slug)
  for (const [slug, meta] of Object.entries(PRODUCT_META)) {
    expect(slugs, `category of ${slug}`).toContain(meta.category)
  }
})

test('every CUSTOMER_GROUP_PRODUCTS value is a known product slug', () => {
  for (const slug of Object.values(CUSTOMER_GROUP_PRODUCTS)) expect(PRODUCT_META).toHaveProperty(slug)
})

describe('rewriteBodyImages', () => {
  const wp = 'https://igenco.dev/wp-content/uploads/2022/12/a.png'
  test('rewrites mapped uploads to the Strapi url', () => {
    const out = rewriteBodyImages(`<p>x</p><img src="${wp}" alt="a">`, { [wp]: '/uploads/a_abc.png' })
    expect(out).toContain('<img src="/uploads/a_abc.png" alt="a">')
    expect(out).not.toContain('igenco.dev')
  })
  test('drops images that failed to upload (null) and unmapped ones', () => {
    const out = rewriteBodyImages(`<p>keep</p><img src="${wp}">`, { [wp]: null })
    expect(out).toBe('<p>keep</p>')
  })
  test('drops external-host images (no third-party requests from the public site)', () => {
    const out = rewriteBodyImages('<p>t</p><img src="https://example.com/x.png"><img src="//cdn.other.com/y.png">', {})
    expect(out).toBe('<p>t</p>')
  })
  test('keeps images already on /uploads/ and removes empty figures', () => {
    const out = rewriteBodyImages('<img src="/uploads/ok.png"><figure><img src="https://evil.test/z.png"></figure>', {})
    expect(out).toBe('<img src="/uploads/ok.png">')
  })
})

describe('client logos', () => {
  const page = `<div class="elementor-image-box-wrapper"><figure><img src="data:image/png;base64,AA" data-src="https://igenco.dev/wp-content/uploads/2022/12/11.jpg"></figure><h3 class="elementor-image-box-title"> การท่องเที่ยว  แห่งประเทศไทย </h3></div>
    <div class="elementor-image-box-wrapper"><figure><img src="https://igenco.dev/wp-content/uploads/2023/01/4-1.png"></figure><h3 class="elementor-image-box-title">ไทยรุ่ง</h3></div>
    <div class="elementor-image-box-wrapper"><figure><img src="https://igenco.dev/wp-content/uploads/2023/01/Mcru-3.png"></figure></div>`
  test('parseCustomerLogos maps name -> logo (data-src preferred, unnamed skipped)', () => {
    expect(parseCustomerLogos(page)).toEqual({
      'การท่องเที่ยว แห่งประเทศไทย': 'https://igenco.dev/wp-content/uploads/2022/12/11.jpg',
      ไทยรุ่ง: 'https://igenco.dev/wp-content/uploads/2023/01/4-1.png',
    })
  })
  test('parseHomeLogos reads the gallery carousel', () => {
    const home = `<figure class='gallery-item'><img src="data:x" data-src="https://igenco.dev/wp-content/uploads/2022/12/11.jpg"></figure>
      <figure class='gallery-item'><img src="https://igenco.dev/wp-content/uploads/2022/12/4.png"></figure>`
    expect(parseHomeLogos(home)).toEqual([
      'https://igenco.dev/wp-content/uploads/2022/12/11.jpg',
      'https://igenco.dev/wp-content/uploads/2022/12/4.png',
    ])
  })
  test('matchHomeLogos: exact stem, then suffix-stripped stem, skipping ambiguous', () => {
    const clients = {
      TAT: 'https://igenco.dev/wp-content/uploads/2022/12/11.jpg',
      Thairung: 'https://igenco.dev/wp-content/uploads/2023/01/4-1.png',
      A: 'https://igenco.dev/wp-content/uploads/2023/01/5-3.png',
      B: 'https://igenco.dev/wp-content/uploads/2023/01/5-4.png',
    }
    const home = [
      'https://igenco.dev/wp-content/uploads/2022/12/11.jpg',
      'https://igenco.dev/wp-content/uploads/2022/12/4.png',
      'https://igenco.dev/wp-content/uploads/2022/12/5.png', // ambiguous: A and B
      'https://igenco.dev/wp-content/uploads/2022/12/zzz.png', // no match
    ]
    expect([...matchHomeLogos(home, clients)].sort()).toEqual(['TAT', 'Thairung'])
  })
  test('sectorOf by name keywords', () => {
    expect(sectorOf('มหาวิทยาลัยเซนต์จอห์น')).toBe('education')
    expect(sectorOf('สมาคมพยาบาล')).toBe('association')
    expect(sectorOf('สถาบันคุ้มครองเงินฝาก')).toBe('government')
    expect(sectorOf('การท่องเที่ยวแห่งประเทศไทย')).toBe('government')
    expect(sectorOf('footjoy thailand')).toBe('private')
  })
})

describe('findDemoText', () => {
  test('flags demo content, case-insensitively, by slug', () => {
    const items = [
      { slug: 'ok', text: 'ระบบ HR.ai 16 ปี' },
      { slug: 'a', text: 'Lorem ipsum dolor' },
      { slug: 'b', text: 'by John Doe' },
      { slug: 'c', text: '290 Maryam Springs, COURBEVOIE' },
      { slug: 'd', text: 'growth 2.6x and 287+ clients' },
      { slug: 'e', text: null },
    ]
    expect(findDemoText(items)).toEqual(['a', 'b', 'c', 'd'])
  })
})
