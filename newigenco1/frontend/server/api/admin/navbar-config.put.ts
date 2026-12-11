import { defineEventHandler, readBody } from 'h3'
import { requireAdminUser } from '../../utils/auth'
import { getPrisma } from '../../utils/prisma'
import { logActivity } from '../../utils/activityLog'

export default defineEventHandler(async (event) => {
  const actor = requireAdminUser(event)
  const body = await readBody<{ data?: any }>(event)
  const payload = body?.data ?? body ?? {}

  const prisma = await getPrisma()
  await prisma.cmsNavbarConfig.upsert({
    where: { id: 1 },
    create: { id: 1, data: payload },
    update: { data: payload, updatedAt: new Date() }
  })

  await logActivity(event, {
    actor,
    action: 'UPDATE',
    entity: 'navbar-config',
    entityId: '1',
    summary: 'อัปเดตลำดับและการแสดงผลเมนู Navbar'
  })

  return {
    data: payload
  }
})
