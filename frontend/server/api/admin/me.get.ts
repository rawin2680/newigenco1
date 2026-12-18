import { defineEventHandler, createError, getRequestProtocol, setCookie } from 'h3'
import { ADMIN_COOKIE_NAME, DEFAULT_USER_PASSWORD, normalizeAdminRole, requireAdminSession, signAdminToken, verifyPassword } from '../../utils/auth'
import { adminAvatarPrefix, avatarUrl } from '../../utils/adminProfile'
import { getPrisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const sessionUser = requireAdminSession(event)
  const prisma = await getPrisma()
  const [user, avatar] = await Promise.all([
    prisma.cmsAdminUser.findUnique({
      where: { id: sessionUser.id },
      select: { id: true, email: true, firstname: true, lastname: true, role: true, passwordHash: true }
    }),
    prisma.cmsMediaFile.findFirst({
      where: { url: adminAvatarPrefix + sessionUser.id },
      select: { id: true }
    })
  ])

  if (!user) {
    throw createError({ statusCode: 401, statusMessage: 'ไม่พบบัญชีผู้ดูแลระบบ กรุณาเข้าสู่ระบบใหม่' })
  }

  const role = normalizeAdminRole(user.role)
  if (role !== sessionUser.role) {
    setCookie(
      event,
      ADMIN_COOKIE_NAME,
      signAdminToken({
        id: user.id,
        email: user.email,
        firstname: user.firstname || 'Admin',
        lastname: user.lastname || 'IGENCO',
        role
      }),
      {
        httpOnly: true,
        secure: process.env.VERCEL === '1' || getRequestProtocol(event) === 'https',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 7
      }
    )
  }

  return {
    user: {
      id: user.id,
      email: user.email,
      firstname: user.firstname,
      lastname: user.lastname,
      role,
      avatarUrl: avatarUrl(avatar?.id),
      usingDefaultPassword: verifyPassword(DEFAULT_USER_PASSWORD, user.passwordHash)
    }
  }
})
