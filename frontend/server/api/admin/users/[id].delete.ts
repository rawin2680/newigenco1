import { defineEventHandler, getRouterParam, createError } from 'h3'
import { requireAdminSystemUser } from '../../../utils/auth'
import { getPrisma } from '../../../utils/prisma'
import { logActivity } from '../../../utils/activityLog'

export default defineEventHandler(async (event) => {
  const actor = requireAdminSystemUser(event)
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id) || id <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'รหัสผู้ใช้ไม่ถูกต้อง' })
  }

  if (id === actor.id) {
    throw createError({ statusCode: 400, statusMessage: 'ไม่สามารถลบบัญชีที่กำลังใช้งานอยู่ได้' })
  }

  const prisma = await getPrisma()
  const target = await prisma.cmsAdminUser.findUnique({ where: { id }, select: { email: true } })
  if (target) {
    await prisma.cmsAdminUser.delete({ where: { id } })
    await logActivity(event, {
      actor,
      action: 'USER_DELETE',
      entity: 'admin-user',
      entityId: id,
      summary: `ลบบัญชีผู้ดูแล ${target.email}`
    })
  }
  return { ok: true }
})
