import { DEFAULT_USER_PASSWORD, hashPassword, verifyPassword } from '../../../utils/auth'
import { adminProfileSelect, getAdminProfileContext, readProfileBody } from '../../../utils/adminProfile'
import { logActivity } from '../../../utils/activityLog'

export default defineEventHandler(async event => {
  const { prisma, user } = await getAdminProfileContext(event)
  if (getHeader(event, 'content-type')?.split(';')[0]?.trim() !== 'application/json') {
    throw createError({ statusCode: 415, message: 'กรุณาส่งข้อมูลโปรไฟล์ในรูปแบบ JSON' })
  }
  const raw = await readProfileBody(event, 32_768)
  let body
  try { body = JSON.parse(raw.toString('utf8')) } catch {
    throw createError({ statusCode: 400, message: 'ข้อมูลโปรไฟล์ไม่ถูกต้อง' })
  }
  const where = { id: user.id, role: { in: ['admin', 'adminsystem'] } }
  if (body?.action === 'name') {
    const firstname = typeof body.firstname === 'string' ? body.firstname.trim() : ''
    const lastname = typeof body.lastname === 'string' ? body.lastname.trim() : null
    if (!firstname || firstname.length > 80 || lastname === null || lastname.length > 80 ||
      /[\u0000-\u001f\u007f]/.test(firstname + lastname)) {
      throw createError({ statusCode: 400, message: 'กรุณากรอกชื่อและใช้อักขระไม่เกิน 80 ตัวต่อช่อง' })
    }
    const updated = await prisma.cmsAdminUser.update({ where, data: { firstname, lastname }, select: adminProfileSelect })
    await logActivity(event, { actor: user, action: 'USER_UPDATE', entity: 'admin-user', entityId: user.id, summary: 'แก้ไขชื่อโปรไฟล์ของตนเอง' })
    return { user: updated }
  }
  if (body?.action !== 'password') throw createError({ statusCode: 400, message: 'คำขอแก้ไขโปรไฟล์ไม่ถูกต้อง' })
  const { currentPassword, newPassword, confirmPassword } = body
  if (typeof currentPassword !== 'string' || !currentPassword || currentPassword.length > 4096 ||
    typeof newPassword !== 'string' || newPassword.length < 12 || newPassword.length > 128 ||
    !newPassword.trim() || newPassword === currentPassword || newPassword !== confirmPassword) {
    throw createError({ statusCode: 400, message: 'รหัสใหม่ต้องต่างจากรหัสเดิม มี 12–128 ตัวอักษร และกรอกยืนยันให้ตรงกัน' })
  }
  const row = await prisma.cmsAdminUser.findFirst({ where, select: { passwordHash: true } })
  if (!row || !verifyPassword(currentPassword, row.passwordHash)) {
    throw createError({ statusCode: 400, message: 'รหัสผ่านเดิมไม่ถูกต้อง' })
  }
  const result = await prisma.cmsAdminUser.updateMany({
    where: { ...where, passwordHash: row.passwordHash }, data: { passwordHash: hashPassword(newPassword) }
  })
  if (!result.count) throw createError({ statusCode: 409, message: 'ข้อมูลบัญชีเปลี่ยนไป กรุณาลองอีกครั้ง' })
  await prisma.cmsPasswordResetToken.deleteMany({ where: { userId: user.id } }).catch(() => {})
  await logActivity(event, { actor: user, action: 'USER_UPDATE', entity: 'admin-user', entityId: user.id, summary: 'เปลี่ยนรหัสผ่านของตนเอง' })
  return { user: { ...user, usingDefaultPassword: newPassword === DEFAULT_USER_PASSWORD } }
})
