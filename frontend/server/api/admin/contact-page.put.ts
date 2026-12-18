import { createError, defineEventHandler, readBody } from 'h3'
import { isValidSocialUrl } from '../../../shared/contactPage'
import { requireAdminUser } from '../../utils/auth'
import { getPrisma } from '../../utils/prisma'
import { logActivity } from '../../utils/activityLog'

export default defineEventHandler(async (event) => {
  const actor = requireAdminUser(event)
  const body = await readBody<{ data?: any }>(event)
  const payload = body?.data ?? body ?? {}

  // ลิงก์โซเชียลต้องเป็น https:// ของ YouTube / Facebook เท่านั้น (ค่าว่าง = ไม่แสดงปุ่ม)
  for (const key of ['youtubeUrl', 'facebookUrl'] as const) {
    const value = typeof payload[key] === 'string' ? payload[key].trim() : ''
    if (value && !isValidSocialUrl(key, value)) {
      throw createError({ statusCode: 400, statusMessage: (key === 'youtubeUrl' ? 'ลิงก์ YouTube' : 'ลิงก์ Facebook') + 'ต้องขึ้นต้นด้วย https:// และเป็นเว็บของ ' + (key === 'youtubeUrl' ? 'YouTube' : 'Facebook') })
    }
    if (key in payload) payload[key] = value
  }

  const prisma = await getPrisma()
  await prisma.cmsContactPage.upsert({
    where: { id: 1 },
    create: { id: 1, data: payload },
    update: { data: payload, updatedAt: new Date() }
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
