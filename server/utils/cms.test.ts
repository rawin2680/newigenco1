import { describe, expect, it, vi, beforeEach } from 'vitest'
import { withQuery } from 'ufo'
import { cmsFetch, isPreview, signPreview, toMedia } from './cms'

const SECRET = 'test-secret'
const evt = (cookie?: string) =>
  ({ node: { req: { headers: cookie ? { cookie } : {} } } }) as never

describe('toMedia', () => {
  it('rewrites /uploads to /media and maps alt', () => {
    expect(toMedia({ url: '/uploads/a_b.jpg', alternativeText: 'x', width: 10, height: 5 }))
      .toEqual({ url: '/media/a_b.jpg', alt: 'x', width: 10, height: 5 })
  })
  it('returns undefined for null', () => {
    expect(toMedia(null)).toBeUndefined()
  })
  it('strips an absolute CMS host', () => {
    expect(toMedia({ url: 'https://cms.example/uploads/a.jpg' })?.url).toBe('/media/a.jpg')
  })
})

describe('isPreview', () => {
  it('accepts a cookie signed with the secret', () => {
    const v = signPreview('1', SECRET)
    expect(isPreview(evt(`igen_preview=${encodeURIComponent(v)}`), SECRET)).toBe(true)
  })
  it('rejects a tampered value', () => {
    const v = signPreview('1', SECRET)
    expect(isPreview(evt(`igen_preview=${encodeURIComponent('2' + v.slice(1))}`), SECRET)).toBe(false)
  })
  it('rejects wrong secret, missing cookie and empty secret', () => {
    const v = signPreview('1', SECRET)
    expect(isPreview(evt(`igen_preview=${encodeURIComponent(v)}`), 'other')).toBe(false)
    expect(isPreview(evt(), SECRET)).toBe(false)
    expect(isPreview(evt(`igen_preview=${encodeURIComponent(signPreview('1', ''))}`), '')).toBe(false)
  })
})

describe('cmsFetch', () => {
  const fetchMock = vi.fn()
  beforeEach(() => {
    fetchMock.mockReset()
    vi.stubGlobal('$fetch', fetchMock)
    vi.stubGlobal('useRuntimeConfig', () => ({
      cmsUrl: 'http://cms.test:1337', cmsToken: 'T', cmsPreviewToken: 'P',
    }))
  })

  it('sends bearer token and bracket query keys', async () => {
    fetchMock.mockResolvedValue({ data: [] })
    await cmsFetch(evt(), '/api/products', { 'filters[slug][$eq]': 'x', 'populate[cover]': true })
    const [url, o] = fetchMock.mock.calls[0]
    expect(url).toBe('http://cms.test:1337/api/products')
    expect(o.headers.Authorization).toBe('Bearer T')
    expect(o.query['filters[slug][$eq]']).toBe('x')
    expect(decodeURIComponent(withQuery('/p', o.query))).toBe('/p?filters[slug][$eq]=x&populate[cover]=true')
  })

  it('uses preview token and status=draft in preview mode', async () => {
    fetchMock.mockResolvedValue({})
    await cmsFetch(evt(), '/api/pages', {}, { preview: true })
    const [, o] = fetchMock.mock.calls[0]
    expect(o.headers.Authorization).toBe('Bearer P')
    expect(o.query.status).toBe('draft')
  })

  it('maps upstream 404 to 404 and 5xx/network to 503', async () => {
    fetchMock.mockRejectedValueOnce({ statusCode: 404 })
    await expect(cmsFetch(evt(), '/api/x')).rejects.toMatchObject({ statusCode: 404 })
    fetchMock.mockRejectedValueOnce({ statusCode: 500 })
    await expect(cmsFetch(evt(), '/api/x')).rejects.toMatchObject({ statusCode: 503 })
    fetchMock.mockRejectedValueOnce(new Error('ECONNREFUSED'))
    await expect(cmsFetch(evt(), '/api/x')).rejects.toMatchObject({ statusCode: 503 })
  })
})
