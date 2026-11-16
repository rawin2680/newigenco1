import { createHmac, timingSafeEqual } from 'node:crypto'
import { createError, getCookie } from 'h3'
import type { H3Event } from 'h3'

/**
 * Server-only Strapi client. Never import from app/ — the CMS token and host
 * must not reach the browser. Media goes through the same-origin /media proxy.
 */

export const PREVIEW_COOKIE = 'igen_preview'

interface RawMedia { url?: string, alternativeText?: string | null, width?: number | null, height?: number | null }

export function toMedia(raw: RawMedia | null | undefined): Media | undefined {
  if (!raw?.url) return undefined
  const m = /\/uploads\/(.+)$/.exec(raw.url)
  if (!m) return undefined
  const out: Media = { url: `/media/${m[1]}`, alt: raw.alternativeText || '' }
  if (raw.width != null) out.width = raw.width
  if (raw.height != null) out.height = raw.height
  return out
}

function mac(value: string, secret: string): string {
  return createHmac('sha256', secret).update(value).digest('base64url')
}

/** Creates the `<payload>.<hmac>` cookie value. */
export function signPreview(value: string, secret: string): string {
  return `${value}.${mac(value, secret)}`
}

export function isPreview(event: H3Event, secret?: string): boolean {
  const key = secret ?? useRuntimeConfig(event).previewSecret as string
  if (!key) return false
  const cookie = getCookie(event, PREVIEW_COOKIE)
  if (!cookie) return false
  const i = cookie.lastIndexOf('.')
  if (i <= 0) return false
  const given = Buffer.from(cookie.slice(i + 1))
  const expected = Buffer.from(mac(cookie.slice(0, i), key))
  return given.length === expected.length && timingSafeEqual(given, expected)
}

export async function cmsFetch<T>(
  event: H3Event,
  path: string,
  query: Record<string, unknown> = {},
  opts: { preview?: boolean } = {},
): Promise<T> {
  const cfg = useRuntimeConfig(event)
  const token = opts.preview ? cfg.cmsPreviewToken : cfg.cmsToken
  try {
    return await $fetch<T>(`${cfg.cmsUrl}${path}`, {
      headers: { Authorization: `Bearer ${token}` },
      query: opts.preview ? { ...query, status: 'draft' } : query,
      timeout: 8000,
    })
  }
  catch (e) {
    const status = (e as { statusCode?: number, status?: number }).statusCode
      ?? (e as { status?: number }).status
    if (status === 404) throw createError({ statusCode: 404, statusMessage: 'Not Found' })
    // Unreachable CMS, timeout, 5xx, or a rejected token: the page can't be built.
    throw createError({ statusCode: 503, statusMessage: 'CMS unavailable' })
  }
}
