import { createError, defineEventHandler, readBody } from 'h3'
import { requireAdminUser } from '../../../utils/auth'
import { ensureDbReady } from '../../../utils/db'
import { mapInquiryRow } from '../../../utils/mappers'

export default defineEventHandler(async event => {
  const actor = requireAdminUser(event)
  const body = await readBody<{ documentId?: unknown }>(event)
  const documentId = typeof body?.documentId === 'string' ? body.documentId.trim() : ''
  if (!documentId || documentId.length > 128) {
    throw createError({ statusCode: 400, message: 'กรุณาระบุข้อความที่ต้องการเปิด' })
  }

  const db = await ensureDbReady()
  const { rows } = await db.query(`
    WITH inquiry AS (
      SELECT id, document_id, name, email, phone, project_summary, status,
             admin_note, last_replied_at, created_at, updated_at
      FROM cms_inquiries WHERE document_id = $1 FOR KEY SHARE
    ), marked AS (
      INSERT INTO cms_inquiry_notification_reads (admin_id, inquiry_id)
      SELECT $2, id FROM inquiry ON CONFLICT DO NOTHING
    )
    SELECT * FROM inquiry
  `, [documentId, actor.id])
  const item = rows[0]
  if (!item) throw createError({ statusCode: 404, message: 'ไม่พบข้อความติดต่อนี้' })

  return { data: { ...mapInquiryRow(item), adminNote: item.admin_note ?? '', lastRepliedAt: item.last_replied_at } }
})
