import { defineEventHandler, readBody, createError } from 'h3'
import { requireAdminUser, verifyPassword, hashPassword } from '../../../utils/auth'
import { getPrisma } from '../../../utils/prisma'
import { logActivity } from '../../../utils/activityLog'

// Signed-in admin changes their own password; the current password is required.
export default defineEventHandler(async (event) => {
  const actor = requireAdminUser(event)
  const body = await readBody<{ currentPassword?: string; newPassword?: string }>(event)
  const currentPassword = String(body?.currentPassword ?? '')
  const newPassword = String(body?.newPassword ?? '')

  if (!currentPassword) throw createError({ statusCode: 400, statusMessage: 'กรุณากรอกรหัสผ่านปัจจุบัน' })
  if (newPassword.trim().length < 6) throw createError({ statusCode: 400, statusMessage: 'รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร' })
  if (newPassword.length > 128) throw createError({ statusCode: 400, statusMessage: 'รหัสผ่านใหม่ยาวได้ไม่เกิน 128 ตัวอักษร' })
  if (newPassword === currentPassword) throw createError({ statusCode: 400, statusMessage: 'รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสเดิม' })

  const prisma = await getPrisma()
  const user = await prisma.cmsAdminUser.findUnique({ where: { id: actor.id }, select: { id: true, email: true, passwordHash: true } })
  if (!user) throw createError({ statusCode: 401, statusMessage: 'ไม่พบบัญชีผู้ดูแลระบบ กรุณาเข้าสู่ระบบใหม่' })

  if (!verifyPassword(currentPassword, user.passwordHash)) {
    await logActivity(event, {
      actor,
      action: 'PASSWORD_CHANGE_FAILED',
      entity: 'admin_user',
      entityId: user.id,
      summary: `เปลี่ยนรหัสผ่านตัวเองไม่สำเร็จ: รหัสผ่านปัจจุบันไม่ถูกต้อง (${user.email})`
    })
    throw createError({ statusCode: 400, statusMessage: 'รหัสผ่านปัจจุบันไม่ถูกต้อง' })
  }

  await prisma.cmsAdminUser.update({
    where: { id: user.id },
    data: { passwordHash: hashPassword(newPassword), updatedAt: new Date(), updatedById: user.id }
  })
  await logActivity(event, {
    actor,
    action: 'PASSWORD_CHANGE',
    entity: 'admin_user',
    entityId: user.id,
    summary: `เปลี่ยนรหัสผ่านของตัวเอง (${user.email})`
  })
  return { ok: true }
})
