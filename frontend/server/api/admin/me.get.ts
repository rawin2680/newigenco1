import { defineEventHandler, createError, getRequestProtocol, setCookie } from 'h3'
import { ADMIN_COOKIE_NAME, normalizeAdminRole, requireAdminSession, signAdminToken } from '../../utils/auth'
import { getPrisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const sessionUser = requireAdminSession(event)
  const prisma = await getPrisma()
  const user = await prisma.cmsAdminUser.findUnique({
    where: { id: sessionUser.id },
    select: { id: true, email: true, firstname: true, lastname: true, role: true }
  })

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
      role
    }
  }
})
