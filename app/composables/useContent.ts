import type { NitroFetchOptions } from 'nitropack'
import { errorCopy } from '~/data/corporate'

/**
 * Fetches one /api/content/** resource for a page and turns failures into real HTTP errors:
 * 404 from the API → 404 page; anything else (CMS down, cold cache) → 503 error state.
 */
export async function useContent<T>(key: string, url: string, opts: { query?: NitroFetchOptions<string>['query'] } = {}) {
  const { data, error } = await useAsyncData(key, () => $fetch<T>(url, { query: opts.query }), {
    watch: opts.query ? [() => JSON.stringify(opts.query)] : undefined,
  })
  if (error.value || data.value == null) {
    const code = (error.value as { statusCode?: number } | null)?.statusCode
    throw createError(code === 404
      ? { statusCode: 404, statusMessage: 'Not Found', fatal: true }
      : { statusCode: 503, statusMessage: errorCopy.unavailableTitle, fatal: true })
  }
  return data as Ref<T>
}
