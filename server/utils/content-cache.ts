import { createHash } from 'node:crypto'
import { getQuery, getRouterParam, setHeader } from 'h3'
import type { H3Event } from 'h3'
import { isPreview } from './cms'

/**
 * Every /api/content/** handler goes through here: SWR cache 60 s (stale copy keeps
 * being served while Strapi is down — Nitro never caches a thrown error), cache bypass
 * + noindex for preview requests, and one cache namespace the revalidate webhook can clear.
 */
const CACHE_NAME = 'content'
const CACHE_PREFIX = `cache:nitro:handlers:${CACHE_NAME}`

/** Nitro escapes keys by stripping non-word chars (`a-b` == `ab`), so key on a hash. */
export function contentKey(pathWithQuery: string): string {
  const prefix = pathWithQuery.split('?')[0]!.replace(/\W+/g, '_').slice(0, 48)
  const hash = createHash('sha256').update(pathWithQuery).digest('hex').slice(0, 16)
  return `${prefix}_${hash}`
}

export interface ContentCtx { preview: boolean }

export function defineContentHandler<T>(fn: (event: H3Event, ctx: ContentCtx) => Promise<T>) {
  return defineCachedEventHandler(async (event) => {
    const preview = isPreview(event)
    if (preview) {
      setHeader(event, 'cache-control', 'private, no-store')
      setHeader(event, 'x-robots-tag', 'noindex')
    }
    return fn(event, { preview })
  }, {
    name: CACHE_NAME,
    maxAge: 60,
    swr: true,
    getKey: event => contentKey(event.path),
    shouldBypassCache: event => isPreview(event),
  })
}

/** Removes every cached content response; returns how many entries were dropped. */
export async function clearContentCache(): Promise<number> {
  const storage = useStorage()
  const keys = await storage.getKeys(CACHE_PREFIX)
  await Promise.all(keys.map(k => storage.removeItem(k)))
  return keys.length
}

const SLUG = /^[a-z0-9][a-z0-9-]*$/

/** Route slug, or a 404 for anything that can't be a slug. */
export function slugParam(event: H3Event): string {
  const slug = getRouterParam(event, 'slug') ?? ''
  if (!SLUG.test(slug)) throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  return slug
}

export function intQuery(event: H3Event, key: string, def: number, max: number): number {
  const n = Number.parseInt(String(getQuery(event)[key] ?? ''), 10)
  return Number.isFinite(n) && n > 0 ? Math.min(n, max) : def
}
