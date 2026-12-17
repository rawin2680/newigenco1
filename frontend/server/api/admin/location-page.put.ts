import { defineEventHandler, readBody } from 'h3'
import { requireAdminUser } from '../../utils/auth'
import { getPrisma } from '../../utils/prisma'
import { logActivity } from '../../utils/activityLog'
import { invalidatePublicCache } from '../../utils/publicCache'

export default defineEventHandler(async (event) => {
  const actor = requireAdminUser(event)
  const body = await readBody<{ data?: any }>(event)
  const payload = body?.data ?? body ?? {}

  const prisma = await getPrisma()
  await prisma.cmsLocationPage.upsert({
    where: { id: 1 },
    create: { id: 1, data: payload },
    update: { data: payload, updatedAt: new Date() }
  })

  invalidatePublicCache('page:location')

  await logActivity(event, {
    actor,
    action: 'UPDATE',
    entity: 'location-page',
    entityId: '1',
    summary: 'อัปเดตข้อมูลหน้าตำแหน่งที่ตั้ง สำนักงานใหญ่'
  })

  return {
    data: payload
  }
})
