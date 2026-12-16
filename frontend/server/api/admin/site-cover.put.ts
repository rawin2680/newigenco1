import { createError, defineEventHandler, readBody } from 'h3'
import { requireAdminUser } from '../../utils/auth'
import { logActivity } from '../../utils/activityLog'
import { readCover, writeCover } from '../../utils/siteCover'
import { normalizeHero, normalizeHolidayThemeConfig, normalizeLogo, normalizePopup } from '../../../shared/siteCover'

type Body = { action?: string; hero?: unknown; logo?: unknown; popup?: unknown; holidayTheme?: unknown; id?: string; published?: boolean }

export default defineEventHandler(async (event) => {
  const actor = requireAdminUser(event)
  const body = await readBody<Body>(event)
  const cover = await readCover()
  const now = new Date().toISOString()
  let summary = ''

  if (body?.action === 'save-draft' || body?.action === 'publish') {
    cover.draft = normalizeHero(body.hero)
    cover.draftSavedAt = now
    summary = 'บันทึกฉบับร่างข้อความหน้าปกเว็บ'
    if (body.action === 'publish') {
      cover.published = cover.draft
      cover.publishedAt = now
      summary = 'เผยแพร่ข้อความหน้าปกเว็บ'
    }
  } else if (body?.action === 'logo-save-draft' || body?.action === 'logo-publish') {
    cover.logoDraft = normalizeLogo(body.logo)
    summary = 'บันทึกฉบับร่างโลโก้เว็บ'
    if (body.action === 'logo-publish') { cover.logo = cover.logoDraft; summary = 'เผยแพร่โลโก้เว็บ' }
  } else if (body?.action === 'logo-unpublish') {
    cover.logo = null
    summary = 'ยกเลิกการเผยแพร่โลโก้เว็บ (กลับไปใช้โลโก้ตั้งต้น)'
  } else if (body?.action === 'unpublish-hero') {
    cover.published = null
    cover.publishedAt = null
    summary = 'ยกเลิกการเผยแพร่ข้อความหน้าปกเว็บ (กลับไปใช้ข้อความตั้งต้น)'
  } else if (body?.action === 'popup-save') {
    const incoming = normalizePopup({ ...(body.popup as object), updatedAt: now })
    if (!incoming) throw createError({ statusCode: 400, statusMessage: 'ข้อมูล Popup ไม่ถูกต้อง' })
    if (!incoming.images.length) throw createError({ statusCode: 400, statusMessage: 'กรุณาอัปโหลดรูปภาพ Popup' })
    if (incoming.startAt && incoming.endAt && Date.parse(incoming.startAt) > Date.parse(incoming.endAt)) {
      throw createError({ statusCode: 400, statusMessage: 'วันที่เริ่มต้องไม่หลังวันที่สิ้นสุด' })
    }
    const index = cover.popups.findIndex(item => item.id === incoming.id)
    if (index >= 0) cover.popups[index] = { ...incoming, published: cover.popups[index]!.published }
    else if (cover.popups.length >= 50) throw createError({ statusCode: 400, statusMessage: 'มี Popup ครบ 50 รายการแล้ว' })
    else cover.popups.push({ ...incoming, published: false })
    summary = `${index >= 0 ? 'แก้ไข' : 'เพิ่ม'} Popup วันสำคัญ "${incoming.title.th || incoming.title.en || incoming.title.zh}"`
  } else if (body?.action === 'popup-publish') {
    const popup = cover.popups.find(item => item.id === body.id)
    if (!popup) throw createError({ statusCode: 404, statusMessage: 'ไม่พบ Popup' })
    popup.published = body.published === true
    popup.updatedAt = now
    summary = `${popup.published ? 'เผยแพร่' : 'หยุดเผยแพร่'} Popup วันสำคัญ "${popup.title.th || popup.title.en || popup.title.zh}"`
  } else if (body?.action === 'popup-delete') {
    const popup = cover.popups.find(item => item.id === body.id)
    if (!popup) throw createError({ statusCode: 404, statusMessage: 'ไม่พบ Popup' })
    cover.popups = cover.popups.filter(item => item.id !== body.id)
    summary = `ลบ Popup วันสำคัญ "${popup.title.th || popup.title.en || popup.title.zh}"`
  } else if (body?.action === 'holiday-theme-save') {
    const nextTheme = normalizeHolidayThemeConfig({ ...(body.holidayTheme as object), updatedAt: now })
    if (nextTheme.scheduleStartAt && nextTheme.scheduleEndAt && Date.parse(nextTheme.scheduleStartAt) > Date.parse(nextTheme.scheduleEndAt)) {
      throw createError({ statusCode: 400, statusMessage: 'วันที่เริ่มต้องไม่หลังวันที่สิ้นสุด' })
    }
    cover.holidayTheme = nextTheme
    const active = nextTheme.themes.find(t => t.id === nextTheme.activeThemeId)
    summary = `อัปเดตธีมเว็บไซต์ "${active?.name || nextTheme.activeThemeId}"`
  } else {
    throw createError({ statusCode: 400, statusMessage: 'คำขอไม่ถูกต้อง' })
  }

  await writeCover(cover)
  await logActivity(event, { actor, action: 'UPDATE', entity: 'site-cover', entityId: 'site-cover', summary })
  return { data: cover }
})
