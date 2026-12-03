import { defineEventHandler, readBody, createError } from 'h3'
import { requireAdminUser, normalizeAdminRole } from '../../utils/auth'
import { getPrisma } from '../../utils/prisma'
import { logActivity } from '../../utils/activityLog'
import { setAdminSessionCookie } from '../../utils/adminCookie'

// Signed-in admin (admin or adminsystem) changes their own first/last name.
export default defineEventHandler(async (event) => {
  const actor = requireAdminUser(event)
  const body = await readBody<{ firstname?: string; lastname?: string }>(event)
  const firstname = String(body?.firstname ?? '').trim().replace(/\s+/g, ' ')
  const lastname = String(body?.lastname ?? '').trim().replace(/\s+/g, ' ')
  if (!firstname) throw createError({ statusCode: 400, statusMessage: 'กรุณากรอกชื่อ' })
  if (firstname.length > 60 || lastname.length > 60) {
    throw createError({ statusCode: 400, statusMessage: 'ชื่อและนามสกุลยาวได้ไม่เกิน 60 ตัวอักษร' })
  }

  const prisma = await getPrisma()
  const before = await prisma.cmsAdminUser.findUnique({ where: { id: actor.id }, select: { firstname: true, lastname: true } })
  if (!before) throw createError({ statusCode: 401, statusMessage: 'ไม่พบบัญชีผู้ดูแลระบบ กรุณาเข้าสู่ระบบใหม่' })

  const user = await prisma.cmsAdminUser.update({
    where: { id: actor.id },
    data: { firstname, lastname, updatedAt: new Date(), updatedById: actor.id },
    select: { id: true, email: true, firstname: true, lastname: true, role: true }
  })
  const role = normalizeAdminRole(user.role)
  setAdminSessionCookie(event, { ...user, role })

  await logActivity(event, {
    actor,
    action: 'PROFILE_UPDATE',
    entity: 'admin_user',
    entityId: user.id,
    summary: `เปลี่ยนชื่อตัวเองจาก "${`${before.firstname || ''} ${before.lastname || ''}`.trim()}" เป็น "${`${firstname} ${lastname}`.trim()}"`
  })

  return { user: { ...user, role } }
})
