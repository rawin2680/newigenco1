import { defineEventHandler, getRequestProtocol, readBody, setCookie, createError } from 'h3'
import { getPrisma } from '../../utils/prisma'
import { ADMIN_COOKIE_NAME, DEFAULT_USER_PASSWORD, normalizeAdminRole, signAdminToken, verifyPassword } from '../../utils/auth'
import { logActivity } from '../../utils/activityLog'
import { clearKey, clientIp, enforceRateLimit, hit, peek, rateLimitDisabled, tooMany } from '../../utils/rateLimit'

export default defineEventHandler(async (event) => {
  // กันเดารหัสผ่าน: ต่อ IP 20 ครั้ง/15 นาที และต่ออีเมล+IP ผิดได้ 5 ครั้ง/15 นาที
  enforceRateLimit(event, 'login-ip', 20, 15 * 60_000, 'พยายามเข้าสู่ระบบบ่อยเกินไป กรุณารอ 15 นาทีแล้วลองใหม่')
  const body = await readBody<{ email?: string; password?: string }>(event)
  if (!body?.email || !body?.password) {
    throw createError({
      statusCode: 400,
      statusMessage: 'กรุณากรอกอีเมลและรหัสผ่านให้ครบถ้วน'
    })
  }

  const prisma = await getPrisma()
  const email = body.email.trim().toLowerCase()
  const failKey = `login-fail:${email}|${clientIp(event)}`
  const failed = peek(failKey)
  if (!rateLimitDisabled() && failed && failed.count >= 5) tooMany(event, Math.max(1, Math.ceil((failed.resetAt - Date.now()) / 1000)), 'กรอกรหัสผิดหลายครั้ง กรุณารอ 15 นาทีแล้วลองใหม่')
  const user = await prisma.cmsAdminUser.findFirst({
    where: { email: { equals: email } }
  })

  if (!user || !verifyPassword(body.password, user.passwordHash)) {
    hit(failKey, 5, 15 * 60_000)
    throw createError({
      statusCode: 401,
      statusMessage: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง'
    })
  }

  clearKey(failKey)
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
    summary: `เข้าสู่ระบบด้วยอีเมล ${user.email}`
  })

  return {
    user: {
      id: user.id,
      email: user.email,
      firstname: user.firstname,
      lastname: user.lastname,
      role,
      usingDefaultPassword: verifyPassword(DEFAULT_USER_PASSWORD, user.passwordHash)
    }
  }
})
