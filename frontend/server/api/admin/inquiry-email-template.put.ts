import { createError, defineEventHandler, readBody } from 'h3'
import { inquiryLogoMediaId, normalizeInquiryEmailTemplate } from '../../../shared/inquiryEmailTemplate'
import { requireAdminSystemUser } from '../../utils/auth'
import { getPrisma } from '../../utils/prisma'
import { logActivity } from '../../utils/activityLog'
import { readInquiryLogo } from '../../utils/inquiryEmailTemplate'

export default defineEventHandler(async event => {
  const actor = requireAdminSystemUser(event)
  const body = await readBody<{ data?: unknown; version?: unknown }>(event)
  if (!body?.data || typeof body.data !== 'object' || Array.isArray(body.data) ||
      (body.version !== null && (typeof body.version !== 'string' || !Number.isFinite(Date.parse(body.version))))) {
    throw createError({ statusCode: 400, message: 'ข้อมูลเทมเพลตอีเมลไม่ถูกต้อง' })
  }

  const data = normalizeInquiryEmailTemplate(body.data)
  if (inquiryLogoMediaId(data.logoUrl) && !await readInquiryLogo(data.logoUrl)) {
    throw createError({ statusCode: 400, message: 'ไม่พบไฟล์โลโก้ PNG หรือ JPG ที่รองรับ กรุณาอัปโหลดใหม่' })
  }
  const prisma = await getPrisma()
  const updatedAt = new Date()
  const changed = body.version === null
    ? await prisma.cmsInquiryEmailTemplate.createMany({ data: [{ id: 1, data, updatedAt }], skipDuplicates: true })
    : await prisma.cmsInquiryEmailTemplate.updateMany({
        where: { id: 1, updatedAt: new Date(body.version) },
        data: { data, updatedAt }
      })
  if (!changed.count) {
    throw createError({ statusCode: 409, message: 'เทมเพลตถูกแก้จากอีกหน้าต่าง กรุณาโหลดข้อมูลล่าสุดก่อนบันทึก' })
  }
  await logActivity(event, {
    actor, action: 'UPDATE', entity: 'inquiry-email-template', entityId: '1',
    summary: 'แก้ไขเทมเพลตอีเมลตอบลูกค้า'
  })
  return { data, version: updatedAt.toISOString() }
})
