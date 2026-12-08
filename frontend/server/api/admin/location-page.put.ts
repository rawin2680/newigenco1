import { defineEventHandler, getQuery, readBody } from 'h3'
import { requireAdminUser } from '../../utils/auth'
import { getPrisma } from '../../utils/prisma'
import { logActivity } from '../../utils/activityLog'
import { mergePageSave, parseLocale } from '../../utils/translations'

export default defineEventHandler(async (event) => {
  const actor = requireAdminUser(event)
  const body = await readBody<{ data?: any }>(event)
  const incoming = body?.data ?? body ?? {}
  // ?locale=en|zh saves the translated copy; Thai saves keep the translations
  const locale = parseLocale(getQuery(event).locale)

  const prisma = await getPrisma()
  const current = await prisma.cmsLocationPage.findUnique({ where: { id: 1 } })
  const payload = mergePageSave(current?.data, incoming, locale)
  await prisma.cmsLocationPage.upsert({
    where: { id: 1 },
    create: { id: 1, data: payload },
    update: { data: payload, updatedAt: new Date() }
  })

  await logActivity(event, {
    actor,
    action: 'UPDATE',
    entity: 'location-page',
    entityId: '1',
    summary: 'อัปเดตข้อมูลหน้าตำแหน่งที่ตั้ง สำนักงานใหญ่' + (locale !== 'th' ? ` (ภาษา ${locale.toUpperCase()})` : '')
  })

  return {
    data: incoming
  }
})
