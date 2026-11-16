import { createError, defineEventHandler, getRouterParam, send, setHeader, setResponseStatus } from 'h3'

/**
 * Same-origin proxy for Strapi uploads: /media/<path> → ${cmsUrl}/uploads/<path>.
 * Keeps the CMS host private and lets the site cache images itself.
 */
const SAFE = /^[A-Za-z0-9._/-]+$/

export default defineEventHandler(async (event) => {
  if (event.method !== 'GET' && event.method !== 'HEAD') {
    throw createError({ statusCode: 405, statusMessage: 'Method Not Allowed' })
  }
  const path = getRouterParam(event, 'path') ?? ''
  if (!path || !SAFE.test(path) || path.split('/').some(s => s === '' || s.startsWith('.'))) {
    throw createError({ statusCode: 400, statusMessage: 'Bad Request' })
  }

  const { cmsUrl } = useRuntimeConfig(event)
  let upstream: Response
  try {
    upstream = await fetch(`${cmsUrl}/uploads/${path}`, { signal: AbortSignal.timeout(8000) })
  }
  catch {
    throw createError({ statusCode: 503, statusMessage: 'CMS unavailable' })
  }

  setResponseStatus(event, upstream.status)
  if (upstream.status !== 200) {
    return send(event, upstream.status === 404 ? 'Not Found' : 'Upstream error', 'text/plain')
  }
  const type = upstream.headers.get('content-type')
  if (type) setHeader(event, 'content-type', type)
  // No content-length passthrough: fetch() may have decoded a compressed body.
  // nosniff + sandbox: an editor-uploaded SVG/HTML can never run script on this origin.
  setHeader(event, 'x-content-type-options', 'nosniff')
  setHeader(event, 'content-security-policy', 'sandbox')
  setHeader(event, 'cache-control', 'public, max-age=31536000, immutable')
  return upstream.body
})
