import { defineEventHandler, setHeader } from 'h3'
import { requireAdminUser } from '../../utils/auth'
import { ensureDbReady } from '../../utils/db'

export default defineEventHandler(async event => {
  const actor = requireAdminUser(event)
  setHeader(event, 'Cache-Control', 'no-store')
  const db = await ensureDbReady()
  const { rows } = await db.query<{ documentId: string; name: string; createdAt: Date | null; unread: number }>(`
    SELECT i.document_id AS "documentId", i.name, i.created_at AS "createdAt",
           COUNT(*) OVER ()::int AS unread
    FROM cms_inquiries i
    WHERE NOT EXISTS (
      SELECT 1 FROM cms_inquiry_notification_reads r
      WHERE r.admin_id = $1 AND r.inquiry_id = i.id
    )
    ORDER BY i.created_at DESC NULLS LAST, i.id DESC
    LIMIT 15
  `, [actor.id])
  return {
    unread: rows[0]?.unread || 0,
    items: rows.map(({ documentId, name, createdAt }) => ({ documentId, name, createdAt }))
  }
})
