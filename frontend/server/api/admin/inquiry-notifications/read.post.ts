import { createError, defineEventHandler, readBody } from 'h3'
import { requireAdminUser } from '../../../utils/auth'
import { getPrisma } from '../../../utils/prisma'
import { mapInquiryRow } from '../../../utils/mappers'

export default defineEventHandler(async event => {
  const actor = requireAdminUser(event)
  const body = await readBody<{ documentId?: unknown }>(event)
  const documentId = typeof body?.documentId === 'string' ? body.documentId.trim() : ''
  if (!documentId || documentId.length > 128) {
    throw createError({ statusCode: 400, message: 'กรุณาระบุข้อความที่ต้องการเปิด' })
  }

  const prisma = await getPrisma()
  const item = await prisma.cmsInquiry.findUnique({ where: { documentId } })
  if (!item) throw createError({ statusCode: 404, message: 'ไม่พบข้อความติดต่อนี้' })

  await prisma.cmsInquiryNotificationRead.upsert({
    where: { adminId_inquiryId: { adminId: actor.id, inquiryId: item.id } },
    create: { adminId: actor.id, inquiryId: item.id },
    update: {}
  })

  return { data: { ...mapInquiryRow(item), adminNote: item.adminNote ?? '', lastRepliedAt: item.lastRepliedAt } }
})
