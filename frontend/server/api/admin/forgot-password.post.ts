import { createError, defineEventHandler, readBody } from 'h3'
import { getPrisma } from '../../utils/prisma'
import { isMailerConfigured, sendEmail } from '../../utils/mailer'
import { logActivity } from '../../utils/activityLog'
import { isValidEmail } from '../../../shared/contactPage'
import {
  PASSWORD_RESET_TTL_MS,
  buildPasswordResetEmail,
  ensurePasswordResetTable,
  generateResetTokenPair,
  resolveResetOrigin
} from '../../utils/passwordReset'

const GENERIC_RESPONSE_MESSAGE =
  'หากอีเมลนี้มีบัญชีอยู่ในระบบ เราได้ส่งลิงก์ตั้งรหัสผ่านใหม่ไปให้แล้ว (กรุณาตรวจสอบกล่องจดหมายภายใน 15 นาที)'

// Simple in-memory per-IP / per-email cooldown (60 seconds) to limit abuse
const recentRequests = new Map<string, number>()

import { enforceRateLimit } from '../../utils/rateLimit'

export default defineEventHandler(async (event) => {
  enforceRateLimit(event, 'forgot', 5, 15 * 60_000, 'ส่งคำขอบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่')
  const body = await readBody<{ email?: unknown }>(event)
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''

  if (!email || email.length > 254 || !isValidEmail(email)) {
    throw createError({ statusCode: 400, statusMessage: 'กรุณากรอกอีเมลให้ถูกต้อง' })
  }

  if (!isMailerConfigured()) {
    throw createError({
      statusCode: 503,
      statusMessage: 'ระบบส่งอีเมลยังไม่พร้อมใช้งาน กรุณาติดต่อผู้ดูแลระบบ'
    })
  }

  const now = Date.now()
  const lastAt = recentRequests.get(email) ?? 0
  if (now - lastAt < 10_000) {
    return { ok: true, message: GENERIC_RESPONSE_MESSAGE }
  }
  recentRequests.set(email, now)
  if (recentRequests.size > 500) {
    for (const [key, ts] of recentRequests) {
      if (now - ts > 60_000) recentRequests.delete(key)
    }
  }

  await ensurePasswordResetTable()
  const prisma = await getPrisma()
  const user = await prisma.cmsAdminUser.findFirst({
    where: { email: { equals: email } },
    select: { id: true, email: true, firstname: true, role: true }
  })

  // Always return generic success message even when user does not exist (prevents email enumeration)
  if (!user) {
    return { ok: true, message: GENERIC_RESPONSE_MESSAGE }
  }

  const { rawToken, tokenHash } = generateResetTokenPair()
  const expiresAt = new Date(now + PASSWORD_RESET_TTL_MS)

  await prisma.$transaction([
    prisma.cmsPasswordResetToken.deleteMany({
      where: {
        OR: [{ userId: user.id, usedAt: null }, { expiresAt: { lt: new Date(now) } }]
      }
    }),
    prisma.cmsPasswordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt
      }
    })
  ])

  const resetUrl = `${resolveResetOrigin(event)}/admin/reset-password?token=${rawToken}`
  const { text, html } = buildPasswordResetEmail(resetUrl, user.firstname)

  try {
    await sendEmail({
      to: user.email,
      subject: 'คำขอตั้งรหัสผ่านใหม่ - IGENCO Admin Portal',
      text,
      html
    })
  } catch {
    throw createError({
      statusCode: 502,
      statusMessage: 'ไม่สามารถส่งอีเมลตั้งรหัสผ่านใหม่ได้ กรุณาลองอีกครั้ง'
    })
  }

  await logActivity(event, {
    actor: { id: user.id, email: user.email, role: user.role },
    action: 'PASSWORD_RESET_REQUEST',
    entity: 'auth',
    entityId: user.id,
    summary: `ส่งลิงก์ตั้งรหัสผ่านใหม่ไปยัง ${user.email}`
  })

  return { ok: true, message: GENERIC_RESPONSE_MESSAGE }
})
