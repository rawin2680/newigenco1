import { randomUUID } from 'node:crypto'
import { defineEventHandler, readBody, createError } from 'h3'
import { getPrisma } from '../utils/prisma'
import { mapInquiryRow } from '../utils/mappers'
import { enforceRateLimit } from '../utils/rateLimit'

export default defineEventHandler(async (event) => {
  // กันสแปมฟอร์มติดต่อ: ต่อ IP 5 ฟอร์ม/10 นาที
  enforceRateLimit(event, 'inquiry', 5, 10 * 60_000, 'ส่งแบบฟอร์มบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่')
  const body = await readBody<{ data?: any; name?: string; email?: string; phone?: string; projectSummary?: string }>(event)
  const payload = body?.data || body || {}
  const name = String(payload.name || '').trim()
  const email = String(payload.email || '').trim()

  if (!name || !email) {
    throw createError({
      statusCode: 400,
      statusMessage: 'กรุณากรอกชื่อและอีเมลให้ครบถ้วน'
    })
  }

  const prisma = await getPrisma()
  const created = await prisma.cmsInquiry.create({
    data: {
      documentId: randomUUID(),
      name,
      email,
      phone: String(payload.phone || ''),
      projectSummary: String(payload.projectSummary || ''),
      status: 'new'
    }
  })

  return {
    data: mapInquiryRow(created)
  }
})
