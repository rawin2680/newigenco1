import { randomUUID } from 'node:crypto'
import { defineEventHandler, readBody, createError } from 'h3'
import { getPrisma } from '../utils/prisma'
import { mapInquiryRow } from '../utils/mappers'

export default defineEventHandler(async (event) => {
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
      blueprintSpec: payload.blueprintSpec ? String(payload.blueprintSpec) : null,
      status: 'new'
    }
  })

  return {
    data: mapInquiryRow(created)
  }
})
