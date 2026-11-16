import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { upsertBySlug, upsertSingle, uploadFromUrl, mediaStats } from './strapi.mjs'

const json = (body, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  headers: new Headers({ 'content-type': 'application/json' }),
  json: async () => body,
  text: async () => JSON.stringify(body),
})

let fetchMock
beforeEach(() => {
  process.env.CMS_URL = 'http://cms.test'
  process.env.CMS_ADMIN_TOKEN = 'tok'
  fetchMock = vi.fn()
  vi.stubGlobal('fetch', fetchMock)
  mediaStats.uploaded = 0
  mediaStats.cached = 0
  mediaStats.failed = 0
})
afterEach(() => vi.unstubAllGlobals())

const calls = () => fetchMock.mock.calls.map(([url, init]) => ({ url: String(url), method: init?.method ?? 'GET', init }))

describe('upsertBySlug', () => {
  test('found as draft -> PUT by documentId, created:false', async () => {
    fetchMock
      .mockResolvedValueOnce(json({ data: [{ documentId: 'doc1', slug: 'x' }] }))
      .mockResolvedValueOnce(json({ data: { documentId: 'doc1' } }))
    const r = await upsertBySlug('products', { slug: 'x', name: 'X' })
    expect(r).toEqual({ documentId: 'doc1', created: false })
    const [get, put] = calls()
    expect(get.method).toBe('GET')
    expect(get.url).toContain('/api/products?filters[slug][$eq]=x')
    expect(get.url).toContain('status=draft')
    expect(put.method).toBe('PUT')
    expect(put.url).toContain('/api/products/doc1')
    expect(JSON.parse(put.init.body)).toEqual({ data: { slug: 'x', name: 'X' } })
    expect(put.init.headers.Authorization).toBe('Bearer tok')
  })

  test('not found -> POST, created:true', async () => {
    fetchMock.mockResolvedValueOnce(json({ data: [] })).mockResolvedValueOnce(json({ data: { documentId: 'new1' } }))
    const r = await upsertBySlug('posts', { slug: 'p', title: 'P' })
    expect(r).toEqual({ documentId: 'new1', created: true })
    const post = calls()[1]
    expect(post.method).toBe('POST')
    expect(post.url).toContain('/api/posts')
  })

  test('publish by default (status=published), draft when publish:false', async () => {
    fetchMock.mockResolvedValue(json({ data: [] }))
    fetchMock.mockResolvedValueOnce(json({ data: [] })).mockResolvedValueOnce(json({ data: { documentId: 'a' } }))
    await upsertBySlug('posts', { slug: 'p' })
    expect(calls()[1].url).toContain('status=published')
    fetchMock.mockReset()
    fetchMock.mockResolvedValueOnce(json({ data: [] })).mockResolvedValueOnce(json({ data: { documentId: 'b' } }))
    await upsertBySlug('products', { slug: 'q' }, { publish: false })
    expect(calls()[1].url).toContain('status=draft')
    expect(calls()[1].url).not.toContain('status=published')
  })

  test('custom key and url-encoding of the value', async () => {
    fetchMock.mockResolvedValueOnce(json({ data: [] })).mockResolvedValueOnce(json({ data: { documentId: 'c' } }))
    await upsertBySlug('clients', { name: 'มหาวิทยาลัย A&B' }, { key: 'name' })
    const get = calls()[0]
    expect(get.url).toContain('filters[name][$eq]=' + encodeURIComponent('มหาวิทยาลัย A&B'))
  })

  test('throws with the HTTP status on API error', async () => {
    fetchMock.mockResolvedValueOnce(json({ error: { message: 'nope' } }, 400))
    await expect(upsertBySlug('posts', { slug: 'p' })).rejects.toThrow(/400/)
  })
})

describe('upsertBySlug createOnly', () => {
  test('existing document -> no PUT, created:false', async () => {
    fetchMock.mockResolvedValueOnce(json({ data: [{ documentId: 'doc9' }] }))
    const r = await upsertBySlug('products', { slug: 'igenq', body: '' }, { publish: false, createOnly: true })
    expect(r).toEqual({ documentId: 'doc9', created: false })
    expect(calls()).toHaveLength(1)
    expect(calls().some((c) => c.method === 'PUT')).toBe(false)
  })
  test('missing document -> still POSTs as draft', async () => {
    fetchMock.mockResolvedValueOnce(json({ data: [] })).mockResolvedValueOnce(json({ data: { documentId: 'n' } }))
    const r = await upsertBySlug('products', { slug: 'igenq' }, { publish: false, createOnly: true })
    expect(r.created).toBe(true)
    expect(calls()[1].url).toContain('status=draft')
  })
})

describe('upsertSingle', () => {
  test('PUT /api/<name> with status=published', async () => {
    fetchMock.mockResolvedValueOnce(json({ data: { documentId: 's1' } }))
    await upsertSingle('home', { heroTitle: 'x' })
    const c = calls()[0]
    expect(c.method).toBe('PUT')
    expect(c.url).toBe('http://cms.test/api/home?status=published')
  })
})

describe('uploadFromUrl', () => {
  const src = 'https://igenco.dev/wp-content/uploads/2022/12/a.png'

  test('returns cached file when caption === url (no download, no POST)', async () => {
    fetchMock.mockResolvedValueOnce(json([{ id: 7, url: '/uploads/a_1.png', caption: src }]))
    const r = await uploadFromUrl(src, 'alt')
    expect(r).toEqual({ id: 7, url: '/uploads/a_1.png' })
    expect(calls()).toHaveLength(1)
    expect(calls()[0].url).toContain('/api/upload/files?filters[caption][$eq]=' + encodeURIComponent(src))
    expect(calls().some((c) => c.method === 'POST')).toBe(false)
    expect(mediaStats.cached).toBe(1)
  })

  test('returns null when the source responds 404', async () => {
    fetchMock
      .mockResolvedValueOnce(json([])) // cache miss
      .mockResolvedValueOnce({ ok: false, status: 404, headers: new Headers(), arrayBuffer: async () => new ArrayBuffer(0) })
    const r = await uploadFromUrl(src)
    expect(r).toBeNull()
    expect(calls().some((c) => c.url.endsWith('/api/upload'))).toBe(false)
    expect(mediaStats.failed).toBe(1)
  })

  test('downloads and POSTs multipart with caption = source url', async () => {
    fetchMock
      .mockResolvedValueOnce(json([]))
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'image/png' }),
        arrayBuffer: async () => new Uint8Array([1, 2, 3]).buffer,
      })
      .mockResolvedValueOnce(json([{ id: 9, url: '/uploads/a.png' }]))
    const r = await uploadFromUrl(src, 'logo')
    expect(r).toEqual({ id: 9, url: '/uploads/a.png' })
    const up = calls()[2]
    expect(up.method).toBe('POST')
    expect(up.url).toBe('http://cms.test/api/upload')
    const form = up.init.body
    expect(form).toBeInstanceOf(FormData)
    expect(JSON.parse(form.get('fileInfo'))).toMatchObject({ caption: src, alternativeText: 'logo' })
    expect(form.get('files').name).toBe('a.png')
    expect(mediaStats.uploaded).toBe(1)
  })
})
