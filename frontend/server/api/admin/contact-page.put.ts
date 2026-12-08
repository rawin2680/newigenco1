import { defineEventHandler, getQuery, readBody } from 'h3'
import { requireAdminUser } from '../../utils/auth'
import { getPrisma } from '../../utils/prisma'
import { logActivity } from '../../utils/activityLog'
import { mergePageSave, parseLocale } from '../../utils/translations'
import { actorId } from '../../utils/audit'

export default defineEventHandler(async (event) => {
  const actor = requireAdminUser(event)
  const body = await readBody<{ data?: any }>(event)
  const incoming = body?.data ?? body ?? {}
  // ?locale=en|zh saves the translated copy; Thai saves keep the translations
  const locale = parseLocale(getQuery(event).locale)

  const prisma = await getPrisma()
  const current = await prisma.cmsContactPage.findUnique({ where: { id: 1 } })
  const payload = mergePageSave(current?.data, incoming, locale)
  const by = await actorId(prisma, actor)
  await prisma.cmsContactPage.upsert({
    where: { id: 1 },
    create: { id: 1, data: payload, updatedById: by },
    update: { data: payload, updatedAt: new Date(), updatedById: by }
  })

  await logActivity(event, {
    actor,
    action: 'UPDATE',
    entity: 'contact-page',
    entityId: '1',
    summary: 'อัปเดตข้อมูลหน้าติดต่อเรา' + (locale !== 'th' ? ` (ภาษา ${locale.toUpperCase()})` : '')
  })

  return {
    data: incoming
  }
})
