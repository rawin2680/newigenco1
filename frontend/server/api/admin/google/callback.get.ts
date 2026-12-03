import crypto from 'node:crypto'
import {
  defineEventHandler,
  deleteCookie,
  getCookie,
  getQuery,
  getRequestProtocol,
  sendRedirect,
  setCookie
} from 'h3'
import { getPrisma } from '../../../utils/prisma'
import {
  ADMIN_COOKIE_NAME,
  hashPassword,
  normalizeAdminRole,
  signAdminToken
} from '../../../utils/auth'
import {
  GOOGLE_OAUTH_STATE_COOKIE,
  getGoogleOAuthConfig,
  redirectAdminWithError
} from '../../../utils/googleOAuth'
import { logActivity } from '../../../utils/activityLog'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const expectedState = getCookie(event, GOOGLE_OAUTH_STATE_COOKIE)
  deleteCookie(event, GOOGLE_OAUTH_STATE_COOKIE, { path: '/' })

  if (query.error) {
    return sendRedirect(event, redirectAdminWithError('ยกเลิกการเข้าสู่ระบบด้วย Google'), 302)
  }

  const code = typeof query.code === 'string' ? query.code : ''
  const state = typeof query.state === 'string' ? query.state : ''

  if (!code || !state || !expectedState || state !== expectedState) {
    return sendRedirect(
      event,
      redirectAdminWithError('การยืนยันตัวตน Google ไม่ถูกต้องหรือหมดอายุ กรุณาลองใหม่อีกครั้ง'),
      302
    )
  }

  const config = getGoogleOAuthConfig(event)
  if (!config.configured) {
    return sendRedirect(
      event,
      redirectAdminWithError('ยังไม่ได้ตั้งค่า GOOGLE_CLIENT_ID และ GOOGLE_CLIENT_SECRET ในระบบ'),
      302
    )
  }

  let stage = 'token'
  try {
    const tokenRes = await $fetch<{ access_token?: string }>('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: config.clientId,
        client_secret: config.clientSecret,
        redirect_uri: config.redirectUri,
        grant_type: 'authorization_code'
      }).toString()
    })

    if (!tokenRes?.access_token) {
      return sendRedirect(event, redirectAdminWithError('ไม่สามารถรับโทเคนจาก Google ได้'), 302)
    }

    stage = 'profile'
    const profile = await $fetch<{
      sub?: string
      email?: string
      email_verified?: boolean
      given_name?: string
      family_name?: string
      name?: string
    }>('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: {
        Authorization: `Bearer ${tokenRes.access_token}`
      }
    })

    const email = profile?.email?.trim().toLowerCase()
    const googleSubject = profile?.sub
    if (typeof googleSubject !== 'string' || !googleSubject || googleSubject.length > 255 || !email || profile.email_verified !== true) {
      return sendRedirect(
        event,
        redirectAdminWithError('บัญชี Google นี้ยังไม่ได้ยืนยันอีเมล'),
        302
      )
    }

    stage = 'account'
    const prisma = await getPrisma()
    const select = { id: true, email: true, firstname: true, lastname: true, role: true } as const
    let user = await prisma.cmsAdminUser.findUnique({
      where: { googleSubject },
      select
    })

    if (!user) {
      const existing = await prisma.cmsAdminUser.findFirst({
        where: { email: { equals: email, mode: 'insensitive' } },
        select: { id: true }
      })
      if (existing) {
        return sendRedirect(event, redirectAdminWithError('อีเมลนี้มีบัญชีอยู่แล้ว กรุณาใช้วิธีเข้าสู่ระบบเดิม'), 302)
      }
      const nameParts = (profile.name || '').trim().split(/\s+/).filter(Boolean)
      const firstname = (profile.given_name || nameParts[0] || email.split('@')[0] || 'Google').trim()
      const lastname = (profile.family_name || nameParts.slice(1).join(' ') || 'User').trim()
      user = await prisma.cmsAdminUser.create({
        data: {
          email,
          googleSubject,
          firstname,
          lastname,
          role: 'pending',
          passwordHash: hashPassword(crypto.randomBytes(32).toString('hex'))
        },
        select
      })
    }

    stage = 'session'
    const role = normalizeAdminRole(user.role)
    const token = signAdminToken({
      id: user.id,
      email: user.email,
      firstname: user.firstname || 'Admin',
      lastname: user.lastname || 'IGENCO',
      role
    })
    setCookie(event, ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.VERCEL === '1' || getRequestProtocol(event) === 'https',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7
    })

    await logActivity(event, {
      actor: { id: user.id, email: user.email, role },
      action: 'LOGIN',
      entity: 'auth',
      entityId: user.id,
      summary: `เข้าสู่ระบบด้วย Google (${user.email}, role: ${role})`
    })

    return sendRedirect(event, '/admin', 302)
  } catch (error: unknown) {
    const failure = error as { data?: { error?: unknown }; code?: unknown; statusCode?: unknown }
    const oauthError = failure?.data?.error
    const invalidClient = stage === 'token' && oauthError === 'invalid_client'
    const knownOAuthErrors = ['invalid_client', 'invalid_grant', 'unauthorized_client', 'invalid_request']
    const code = typeof failure?.code === 'string' && /^P\d{4}$/.test(failure.code)
      ? failure.code
      : typeof oauthError === 'string' && knownOAuthErrors.includes(oauthError) ? oauthError : undefined
    console.error('[google-sign-in] callback failed', {
      stage,
      code,
      status: typeof failure?.statusCode === 'number' ? failure.statusCode : undefined
    })
    return sendRedirect(
      event,
      redirectAdminWithError(invalidClient
        ? 'Google ไม่ยอมรับการตั้งค่าเข้าสู่ระบบ กรุณาแจ้งผู้ดูแลระบบ'
        : 'เกิดข้อผิดพลาดในการเชื่อมต่อ Google กรุณาลองใหม่อีกครั้ง'),
      302
    )
  }
})
