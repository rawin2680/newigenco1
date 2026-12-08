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
  const current = await prisma.cmsValuesPage.findUnique({ where: { id: 1 } })
  const payload = mergePageSave(current?.data, incoming, locale)
  await prisma.cmsValuesPage.upsert({
    where: { id: 1 },
    create: { id: 1, data: payload },
    update: { data: payload, updatedAt: new Date() }
  })

  await logActivity(event, {
    actor,
    action: 'UPDATE',
    entity: 'values-page',
    entityId: '1',
    summary: 'อัปเดตข้อมูลหน้าค่านิยมและวัฒนธรรมองค์กร' + (locale !== 'th' ? ` (ภาษา ${locale.toUpperCase()})` : '')
  })

  return {
    data: incoming
  }
})
