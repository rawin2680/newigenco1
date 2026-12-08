import { createError, defineEventHandler, readBody } from 'h3'
import { TRASH_RETENTION_MS } from '../../../../shared/trash'
import { logActivity } from '../../../utils/activityLog'
import { requireAdminSystemUser } from '../../../utils/auth'
import { getPrisma } from '../../../utils/prisma'

export default defineEventHandler(async event => {
  const actor = requireAdminSystemUser(event)
  const body = await readBody<{ kind?: unknown; documentId?: unknown }>(event)
  const kind = body?.kind
  const documentId = typeof body?.documentId === 'string' ? body.documentId.trim() : ''
  if ((kind !== 'product' && kind !== 'news') || !documentId) {
    throw createError({ statusCode: 400, statusMessage: 'กรุณาระบุรายการที่จะกู้คืน' })
  }

  const prisma = await getPrisma()
  const now = new Date()
  const where = { documentId, deletedAt: { gt: new Date(now.getTime() - TRASH_RETENTION_MS) } }
  const data = { deletedAt: null, publishedAt: null, updatedAt: now }
  const result = kind === 'product'
    ? await prisma.cmsProduct.updateMany({ where, data })
    : await prisma.cmsNewsArticle.updateMany({ where, data })
  if (!result.count) {
    throw createError({ statusCode: 404, statusMessage: 'ไม่พบรายการในถังขยะหรือรายการหมดอายุแล้ว' })
  }

  await logActivity(event, {
    actor, action: 'RESTORE', entity: kind, entityId: documentId,
    summary: kind === 'product' ? 'กู้คืนสินค้าเป็นฉบับร่าง' : 'กู้คืนข่าวเป็นฉบับร่าง'
  })
  return { ok: true }
})
