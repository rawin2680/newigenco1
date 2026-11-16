import { describe, expect, it } from 'vitest'
import productFixture from './__fixtures__/product-huris.json'
import postFixture from './__fixtures__/post.json'
import settingsFixture from './__fixtures__/site-setting.json'
import homeFixture from './__fixtures__/home.json'
import { normalizeHome, normalizePost, normalizeProduct, normalizeSettings } from './normalize'

describe('normalizeProduct (real Strapi JSON)', () => {
  const p = normalizeProduct(productFixture.data[0])

  it('maps names, category and media', () => {
    expect(p.name).toBe('HR.ai')
    expect(p.altName).toBe('i-Huris')
    expect(p.categorySlug).toBe('enterprise-software')
    expect(p.cover?.url.startsWith('/media/')).toBe(true)
    expect(p.seo.noindex).toBe(false)
    expect(p.award).toBe('The Winner · OIIO2019')
  })

  it('sanitizes the body and keeps clients with /media logos', () => {
    expect(p.body).not.toContain('<script')
    expect(p.clients.length).toBeGreaterThan(0)
    for (const c of p.clients) if (c.logo) expect(c.logo.url.startsWith('/media/')).toBe(true)
  })
})

describe('normalizePost', () => {
  it('keeps publishedDate as YYYY-MM-DD', () => {
    expect(normalizePost(postFixture.data[0]).publishedDate).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
  it('cuts a datetime down to its date', () => {
    expect(normalizePost({ title: 't', slug: 's', publishedDate: '2026-05-28T00:00:00.000Z' }).publishedDate)
      .toBe('2026-05-28')
  })
})

describe('single types', () => {
  it('normalizes site settings', () => {
    const s = normalizeSettings(settingsFixture.data)
    expect(s.taxId).toBe('0115553003741')
    expect(s.phones.map(x => x.url)).toContain('tel:025233559')
  })
  it('normalizes home', () => {
    const h = normalizeHome(homeFixture.data)
    expect(h.heroTitle).toBe('ซอฟต์แวร์องค์กร')
    expect(h.services).toHaveLength(4)
  })
})
