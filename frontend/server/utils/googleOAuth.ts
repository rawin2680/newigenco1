import { getRequestHeader, getRequestURL, type H3Event } from 'h3'

export const GOOGLE_OAUTH_STATE_COOKIE = 'igen_google_oauth_state'

export function getGoogleOAuthConfig(event: H3Event) {
  const clientId = (process.env.GOOGLE_CLIENT_ID || '').trim()
  const clientSecret = (process.env.GOOGLE_CLIENT_SECRET || '').trim()

  const explicitRedirect = (process.env.GOOGLE_REDIRECT_URI || '').trim()
  let redirectUri = explicitRedirect
  if (!redirectUri) {
    const forwardedProto = getRequestHeader(event, 'x-forwarded-proto')?.split(',')[0]?.trim()
    const forwardedHost = getRequestHeader(event, 'x-forwarded-host')?.split(',')[0]?.trim()
    if (forwardedHost) {
      redirectUri = `${forwardedProto || 'https'}://${forwardedHost}/api/admin/google/callback`
    } else {
      const url = getRequestURL(event)
      redirectUri = `${url.origin}/api/admin/google/callback`
    }
  }

  return {
    configured: Boolean(clientId && clientSecret),
    clientId,
    clientSecret,
    redirectUri
  }
}

export function redirectAdminWithError(message: string) {
  return `/admin?googleError=${encodeURIComponent(message)}`
}
