import crypto from 'node:crypto'
import { defineEventHandler, getRequestProtocol, sendRedirect, setCookie } from 'h3'
import {
  GOOGLE_OAUTH_STATE_COOKIE,
  getGoogleOAuthConfig,
  redirectAdminWithError
} from '../../utils/googleOAuth'

export default defineEventHandler(async (event) => {
  const config = getGoogleOAuthConfig(event)
  if (!config.configured) {
    return sendRedirect(
      event,
      redirectAdminWithError('ยังไม่ได้ตั้งค่า GOOGLE_CLIENT_ID และ GOOGLE_CLIENT_SECRET ในระบบ'),
      302
    )
  }

  const state = crypto.randomBytes(24).toString('hex')
  setCookie(event, GOOGLE_OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.VERCEL === '1' || getRequestProtocol(event) === 'https',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 10
  })

  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    prompt: 'select_account'
  })

  return sendRedirect(event, `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`, 302)
})
