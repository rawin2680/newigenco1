import { createError, defineEventHandler, readBody } from 'h3'
import { TRASH_RETENTION_MS } from '../../../../shared/trash'
import { logActivity } from '../../../utils/activityLog'
import { requireAdminUser } from '../../../utils/auth'
import { getPrisma } from '../../../utils/prisma'
import { updateContactDirectory } from '../../../utils/contactPageDirectory'
import { directoryPages, isWebsiteSection } from '../../../../shared/contactPageDirectory'

export default defineEventHandler(async event => {
  const actor = requireAdminUser(event)
  const body = await readBody<{ kind?: unknown; documentId?: unknown }>(event)
  const kind = body?.kind
  const documentId = typeof body?.documentId === 'string' ? body.documentId.trim() : ''
  if (kind === 'website-section') {
    if (!isWebsiteSection(documentId)) throw createError({ statusCode: 400, message: 'หมวดหน้าเว็บไม่ถูกต้อง' })
    await updateContactDirectory(async config => {
      const state = config.contactDirectory.sections?.[documentId]
      if (!state?.deletedAt || Date.now() - Date.parse(state.deletedAt) >= TRASH_RETENTION_MS) {
        throw createError({ statusCode: 404, message: 'ไม่พบหมวดในถังขยะหรือรายการหมดอายุแล้ว' })
      }
      state.deletedAt = null
      state.hidden = true
    })
    await logActivity(event, { actor, action: 'RESTORE', entity: 'navbar-config', entityId: documentId, summary: 'กู้คืนหมวดเว็บไซต์โดยคงสถานะซ่อน' })
    return { ok: true }
  }
  if ((kind !== 'product' && kind !== 'news' && kind !== 'contact-page' && kind !== 'about-page' && kind !== 'website-page') || !documentId) {
    throw createError({ statusCode: 400, statusMessage: 'กรุณาระบุรายการที่จะกู้คืน' })
  }
  if (kind === 'contact-page' || kind === 'about-page' || kind === 'website-page') {
    const section = kind === 'about-page' ? 'about' : kind === 'website-page' ? 'website' : 'contact'
    await updateContactDirectory(async config => {
      const page = directoryPages(config, section).find(page => page.href === documentId)
      if (!page?.deletedAt || Date.now() - Date.parse(page.deletedAt) >= TRASH_RETENTION_MS) {
        throw createError({ statusCode: 404, message: 'ไม่พบรายการในถังขยะหรือรายการหมดอายุแล้ว' })
      }
      config.contactDirectory.state[documentId] = { published: false, deletedAt: null }
    })
    await logActivity(event, { actor, action: 'RESTORE', entity: kind, entityId: documentId, summary: kind === 'about-page' ? 'กู้คืนหน้าเกี่ยวกับเราเป็นฉบับร่าง' : kind === 'website-page' ? 'กู้คืนหัวข้อเว็บไซต์เป็นฉบับร่าง' : 'กู้คืนหน้าติดต่อเราเป็นฉบับร่าง' })
    return { ok: true }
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
