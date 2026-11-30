import { getCookie, createError, getRequestIP, type H3Event } from 'h3'

export const ADMIN_COOKIE_NAME = 'igenco_admin_token'

export const getStrapiBaseUrl = () => {
  const config = useRuntimeConfig()
  // Prefer the private in-network address so admin APIs never need to be public.
  return (config.strapiInternalUrl as string) || (config.public.strapiUrl as string) || 'http://localhost:1337'
}

export const requireAdminToken = (event: H3Event): string => {
  const token = getCookie(event, ADMIN_COOKIE_NAME)
  if (!token) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized: กรุณาเข้าสู่ระบบผู้ดูแลระบบก่อน'
    })
  }
  return token
}

export const ALLOWED_COLLECTION_UIDS = new Set([
  'api::inquiry.inquiry',
  'api::news-article.news-article',
  'api::portfolio-case.portfolio-case',
  'api::product.product'
])

export const assertAllowedUid = (uid: string) => {
  if (!ALLOWED_COLLECTION_UIDS.has(uid)) {
    throw createError({
      statusCode: 403,
      statusMessage: 'Forbidden: Collection UID not permitted'
    })
  }
}

// Headers for admin calls to Strapi: the admin token plus the visitor's IP,
// so Strapi's activity log records who made the change from where.
export const adminHeaders = (event: H3Event, token?: string): Record<string, string> => {
  const headers: Record<string, string> = {}
  if (token) headers.Authorization = `Bearer ${token}`
  const ip = getRequestIP(event, { xForwardedFor: true })
  if (ip) headers['X-Forwarded-For'] = ip
  return headers
}
