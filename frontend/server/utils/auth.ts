import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { getCookie, createError, type H3Event } from 'h3'
import { getDatabaseUrl } from './databaseUrl'

export const ADMIN_COOKIE_NAME = 'igenco_admin_token'

export const DEFAULT_USER_PASSWORD = 'igenco1234'

export type AdminRole = 'adminsystem' | 'admin' | 'pending'

export const normalizeAdminRole = (role?: string | null): AdminRole => {
  if (role === 'adminsystem') return 'adminsystem'
  if (role === 'pending') return 'pending'
  return 'admin'
}

export interface AdminUserPayload {
  id: number
  email: string
  firstname: string
  lastname: string
  role: AdminRole
  exp: number
}

const getSessionSecret = () => {
  const configured = process.env.ADMIN_SESSION_SECRET || process.env.JWT_SECRET
  if (configured) return configured
  if (process.env.VERCEL_ENV === 'production' || process.env.VERCEL === '1') {
    const databaseUrl = getDatabaseUrl()
    const bootstrapPassword = process.env.ADMIN_PASSWORD
    if (databaseUrl && databaseUrl === process.env.NEON_DATABASE_URL && bootstrapPassword) {
      return createHmac('sha256', databaseUrl).update('igenco/admin-session/v2\0').update(bootstrapPassword).digest()
    }
    if (databaseUrl && (URL.parse(databaseUrl)?.password.length ?? 0) >= 24) {
      return createHmac('sha256', databaseUrl).update('igenco/admin-session/v1').digest()
    }
    return null
  }
  // The fixed fallback below is for local development only. In production the secret must come from the environment.
  if (process.env.NODE_ENV === 'production') return null
  return 'igenco-nuxt-pg-session-secret-2026'
}

export const hashPassword = (password: string): string => {
  const salt = randomBytes(16).toString('hex')
  const derived = scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${derived}`
}

export const verifyPassword = (password: string, stored: string): boolean => {
  const [salt, keyHex] = stored.split(':')
  if (!salt || !keyHex) return false
  const expected = Buffer.from(keyHex, 'hex')
  const actual = scryptSync(password, salt, 64)
  if (expected.length !== actual.length) return false
  return timingSafeEqual(expected, actual)
}

export const signAdminToken = (user: { id: number; email: string; firstname?: string; lastname?: string; role?: string }): string => {
  const payload: AdminUserPayload = {
    id: user.id,
    email: user.email,
    firstname: user.firstname || 'Admin',
    lastname: user.lastname || 'IGENCO',
    role: normalizeAdminRole(user.role),
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7 // 7 days
  }
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const secret = getSessionSecret()
  if (!secret) throw createError({ statusCode: 503, statusMessage: 'Admin session signing is unavailable' })
  const sig = createHmac('sha256', secret).update(body).digest('base64url')
  return `${body}.${sig}`
}

export const verifyAdminToken = (token: string): AdminUserPayload | null => {
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [body, sig] = parts
  const secret = getSessionSecret()
  if (!secret) return null
  const expectedSig = createHmac('sha256', secret).update(body).digest('base64url')
  if (sig.length !== expectedSig.length) return null
  if (!timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) return null
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as AdminUserPayload
    if (!payload?.id || !payload?.email || !payload?.role || payload.exp < Date.now()) return null
    return payload
  } catch {
    return null
  }
}

export const requireAdminSession = (event: H3Event): AdminUserPayload => {
  const token = getCookie(event, ADMIN_COOKIE_NAME)
  if (!token) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized: กรุณาเข้าสู่ระบบผู้ดูแลระบบก่อน'
    })
  }
  const user = verifyAdminToken(token)
  if (!user) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Session หมดอายุ กรุณาเข้าสู่ระบบใหม่อีกครั้ง'
    })
  }
  return user
}

export const requireAdminUser = (event: H3Event): AdminUserPayload => {
  const user = requireAdminSession(event)
  if (user.role === 'pending') {
    throw createError({
      statusCode: 403,
      statusMessage: 'Pending: บัญชีของคุณกำลังรอการอนุมัติสิทธิ์จากผู้ดูแลระบบ'
    })
  }
  return user
}

export const requireAdminSystemUser = (event: H3Event): AdminUserPayload => {
  const user = requireAdminUser(event)
  if (user.role !== 'adminsystem') {
    throw createError({
      statusCode: 403,
      statusMessage: 'Forbidden: เฉพาะตำแหน่ง SystemAdmin เท่านั้นที่จัดการบัญชีผู้ดูแลได้'
    })
  }
  return user
}
