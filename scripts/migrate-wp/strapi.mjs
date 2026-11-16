// Thin Strapi 5 REST client for the one-off WP migration. Reads CMS_URL / CMS_ADMIN_TOKEN at call time.
// Strapi 5 REST facts used here (verified against docs + the running dev server):
//  - documents are addressed by `documentId`; POST without ?status PUBLISHES (found empirically) -> always pass status
//  - `?status=published` on POST/PUT writes AND publishes in one call
//  - `GET ...&status=draft` returns the draft version of every document (published ones included)
//  - `GET /api/upload/files?filters[caption][$eq]=...` lists media; POST /api/upload takes multipart (files + fileInfo)

export const mediaStats = { uploaded: 0, cached: 0, failed: 0 }

const base = () => (process.env.CMS_URL ?? 'http://localhost:1337').replace(/\/+$/, '')
const authHeaders = (extra = {}) => ({ Authorization: `Bearer ${process.env.CMS_ADMIN_TOKEN ?? ''}`, ...extra })

async function api(path, init = {}) {
  const res = await fetch(`${base()}${path}`, { ...init, headers: authHeaders(init.headers) })
  if (!res.ok) {
    let detail = ''
    try {
      detail = JSON.stringify((await res.json())?.error ?? '').slice(0, 300)
    } catch {
      /* non-JSON error body */
    }
    throw new Error(`Strapi ${init.method ?? 'GET'} ${path.split('?')[0]} -> ${res.status} ${detail}`)
  }
  return res.json()
}

const jsonInit = (method, data) => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ data }),
})

/** Find a document by `key` (default slug) in its draft version, then PUT or POST. Publishes unless `publish:false`. `createOnly` leaves an existing document untouched. */
export async function upsertBySlug(collection, data, { publish = true, key = 'slug', createOnly = false } = {}) {
  const found = await api(
    `/api/${collection}?filters[${key}][$eq]=${encodeURIComponent(data[key])}&status=draft&pagination[pageSize]=1`,
  )
  // REST POST without ?status PUBLISHES in Strapi 5, so drafts must say status=draft explicitly.
  const status = `?status=${publish ? 'published' : 'draft'}`
  const existing = found?.data?.[0]
  if (existing) {
    if (createOnly) return { documentId: existing.documentId, created: false } // never clobber Editor work
    await api(`/api/${collection}/${existing.documentId}${status}`, jsonInit('PUT', data))
    return { documentId: existing.documentId, created: false }
  }
  const made = await api(`/api/${collection}${status}`, jsonInit('POST', data))
  return { documentId: made.data.documentId, created: true }
}

/** Single types (home, site-setting): PUT creates the document on first call. */
export async function upsertSingle(name, data, { publish = true } = {}) {
  const r = await api(`/api/${name}?status=${publish ? 'published' : 'draft'}`, jsonInit('PUT', data))
  return { documentId: r.data.documentId }
}

const fileNameOf = (url) => {
  const last = new URL(url).pathname.split('/').pop() || 'file'
  try {
    return decodeURIComponent(last)
  } catch {
    return last
  }
}

/** Download `url` and upload it to the media library. Dedupe: file `caption` holds the source URL. null on failure. */
export async function uploadFromUrl(url, alt = '') {
  const cached = await api(`/api/upload/files?filters[caption][$eq]=${encodeURIComponent(url)}`)
  const hit = Array.isArray(cached) ? cached[0] : cached?.data?.[0]
  if (hit) {
    mediaStats.cached++
    return { id: hit.id, url: hit.url }
  }

  let res
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(30000) })
  } catch (e) {
    console.warn(`  ! download failed ${url}: ${e.message}`)
    mediaStats.failed++
    return null
  }
  if (!res.ok) {
    console.warn(`  ! source dropped (HTTP ${res.status}${res.status >= 500 ? ', server error' : ''}) ${url}`)
    mediaStats.failed++
    return null
  }

  const name = fileNameOf(url)
  const bytes = await res.arrayBuffer()
  const type = res.headers.get('content-type')?.split(';')[0] || 'application/octet-stream'
  const form = new FormData()
  form.append('files', new Blob([bytes], { type }), name)
  form.append('fileInfo', JSON.stringify({ name, alternativeText: alt, caption: url }))
  const out = await api('/api/upload', { method: 'POST', body: form })
  const file = Array.isArray(out) ? out[0] : out?.data?.[0]
  mediaStats.uploaded++
  return { id: file.id, url: file.url }
}
