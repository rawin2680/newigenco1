import { createError, defineEventHandler, readBody } from 'h3'
import { hashPassword } from '../../utils/auth'
import { getPrisma } from '../../utils/prisma'
import { logActivity } from '../../utils/activityLog'
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  ensurePasswordResetTable,
  hashResetToken
} from '../../utils/passwordReset'

import { enforceRateLimit } from '../../utils/rateLimit'

export default defineEventHandler(async (event) => {
  enforceRateLimit(event, 'reset', 10, 15 * 60_000, 'ส่งคำขอบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่')
  const body = await readBody<{
    token?: unknown
    newPassword?: unknown
    confirmPassword?: unknown
  }>(event)

  const token = typeof body?.token === 'string' ? body.token.trim() : ''
  const newPassword = typeof body?.newPassword === 'string' ? body.newPassword : ''
  const confirmPassword = typeof body?.confirmPassword === 'string' ? body.confirmPassword : ''

  if (!/^[0-9a-f]{64}$/i.test(token)) {
    throw createError({ statusCode: 400, statusMessage: 'ลิงก์ตั้งรหัสผ่านไม่ถูกต้องหรือหมดอายุ' })
  }

  if (
    newPassword.length < PASSWORD_MIN_LENGTH ||
    newPassword.length > PASSWORD_MAX_LENGTH ||
    !newPassword.trim() ||
    newPassword !== confirmPassword
  ) {
    throw createError({
      statusCode: 400,
      statusMessage: `รหัสผ่านใหม่ต้องมี ${PASSWORD_MIN_LENGTH}–${PASSWORD_MAX_LENGTH} ตัวอักษร และกรอกยืนยันให้ตรงกัน`
    })
  }

  await ensurePasswordResetTable()
  const prisma = await getPrisma()
  const now = new Date()
  const tokenHash = hashResetToken(token)

  const record = await prisma.cmsPasswordResetToken.findUnique({
    where: { tokenHash },
    select: { id: true, userId: true, expiresAt: true, usedAt: true }
  })

  if (!record || record.usedAt !== null || record.expiresAt <= now) {
    throw createError({
      statusCode: 400,
      statusMessage: 'ลิงก์ตั้งรหัสผ่านไม่ถูกต้องหรือหมดอายุแล้ว กรุณาขอใหม่อีกครั้ง'
    })
  }

  const user = await prisma.cmsAdminUser.findUnique({
    where: { id: record.userId },
    select: { id: true, email: true, role: true }
  })
  if (!user) {
    throw createError({ statusCode: 404, statusMessage: 'ไม่พบบัญชีผู้ใช้ในระบบ' })
  }

  // Atomically mark the token as used to prevent replay/race-condition reuse
  const consumed = await prisma.$transaction(async (tx) => {
    const claimed = await tx.cmsPasswordResetToken.updateMany({
      where: { id: record.id, usedAt: null, expiresAt: { gt: now } },
      data: { usedAt: now }
    })
    if (claimed.count === 0) return false

    await tx.cmsAdminUser.update({
      where: { id: user.id },
      data: { passwordHash: hashPassword(newPassword) }
    })
    await tx.cmsPasswordResetToken.deleteMany({
      where: { userId: user.id, id: { not: record.id } }
    })
    return true
  })

  if (!consumed) {
    throw createError({
      statusCode: 409,
      statusMessage: 'ลิงก์นี้ถูกใช้งานไปแล้ว กรุณาขอรหัสผ่านใหม่อีกครั้ง'
    })
  }

  await logActivity(event, {
    actor: { id: user.id, email: user.email, role: user.role },
    action: 'PASSWORD_RESET_COMPLETE',
    entity: 'auth',
    entityId: user.id,
    summary: `ตั้งรหัสผ่านใหม่ผ่านอีเมลสำเร็จ (${user.email})`
  })

  return {
    ok: true,
    message: 'ตั้งรหัสผ่านใหม่เรียบร้อยแล้ว สามารถเข้าสู่ระบบด้วยรหัสผ่านใหม่ได้ทันที'
  }
})
