import { createError, getHeader, getRequestWebStream, setHeader, type H3Event } from 'h3'
import { requireAdminUser } from './auth'
import { getPrisma } from './prisma'

export const adminAvatarPrefix = 'igenco:admin-avatar:'
export const adminProfileSelect = { id: true, email: true, firstname: true, lastname: true, role: true } as const

export async function getAdminProfileContext(event: H3Event) {
  const session = requireAdminUser(event)
  setHeader(event, 'Cache-Control', 'private, no-store')
  const prisma = await getPrisma()
  const user = await prisma.cmsAdminUser.findUnique({ where: { id: session.id }, select: adminProfileSelect })
  if (!user || !['admin', 'adminsystem'].includes(user.role)) {
    throw createError({ statusCode: 403, message: 'บัญชีนี้ไม่มีสิทธิ์จัดการโปรไฟล์' })
  }
  return { prisma, user, avatarKey: adminAvatarPrefix + user.id }
}

export async function readProfileBody(event: H3Event, limit: number) {
  if (Number(getHeader(event, 'content-length')) > limit) {
    throw createError({ statusCode: 413, message: 'ข้อมูลมีขนาดเกินกำหนด' })
  }
  const reader = getRequestWebStream(event)?.getReader()
  const chunks: Buffer[] = []
  let size = 0
  if (reader) {
    try {
      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        size += value.byteLength
        if (size > limit) {
          void reader.cancel().catch(() => {})
          throw createError({ statusCode: 413, message: 'ข้อมูลมีขนาดเกินกำหนด' })
        }
        chunks.push(Buffer.from(value))
      }
    } finally {
      reader.releaseLock()
    }
  }
  return Buffer.concat(chunks)
}

export function avatarUrl(id?: number) {
  return id ? '/api/admin/profile/avatar?v=' + id : null
}
