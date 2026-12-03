import { getRequestProtocol, setCookie, type H3Event } from 'h3'
import { ADMIN_COOKIE_NAME, signAdminToken } from './auth'

// Re-issue the session cookie after the signed-in admin's name or role changes.
export const setAdminSessionCookie = (
  event: H3Event,
  user: { id: number; email: string; firstname?: string | null; lastname?: string | null; role: string }
) => {
  setCookie(event, ADMIN_COOKIE_NAME, signAdminToken({
    id: user.id,
    email: user.email,
    firstname: user.firstname || 'Admin',
    lastname: user.lastname || 'IGENCO',
    role: user.role
  }), {
    httpOnly: true,
    secure: process.env.VERCEL === '1' || getRequestProtocol(event) === 'https',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7
  })
}
