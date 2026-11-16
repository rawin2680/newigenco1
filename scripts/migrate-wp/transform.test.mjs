import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { cleanWpHtml, toPost, toProduct, parseCustomers } from './transform.mjs'
import { EXCLUDED_PAGES, PAGE_MAP, POST_SLUGS, PRODUCT_META } from './mapping.mjs'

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
