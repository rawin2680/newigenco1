import { defineEventHandler, readBody } from 'h3'
import { requireAdminUser } from '../../utils/auth'
import { getPrisma } from '../../utils/prisma'
import { logActivity } from '../../utils/activityLog'
import { actorId } from '../../utils/audit'

export default defineEventHandler(async (event) => {
  const actor = requireAdminUser(event)
  const body = await readBody<{ data?: any }>(event)
  const payload = body?.data ?? body ?? {}

  const prisma = await getPrisma()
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
    summary: 'อัปเดตข้อมูลหน้าติดต่อเรา'
  })

  return {
    data: payload
  }
})
