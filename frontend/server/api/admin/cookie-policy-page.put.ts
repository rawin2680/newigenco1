import { defineEventHandler, readBody } from 'h3'
import type { Prisma } from '@prisma/client'
import { requireAdminUser } from '../../utils/auth'
import { getPrisma } from '../../utils/prisma'
import { logActivity } from '../../utils/activityLog'
import { invalidatePublicCache } from '../../utils/publicCache'

export default defineEventHandler(async (event) => {
  const actor = requireAdminUser(event)
  const body = await readBody<{ data?: any }>(event)
  const payload = (body?.data ?? body ?? {}) as Prisma.InputJsonValue

  const prisma = await getPrisma()
  await prisma.cmsCustomPage.upsert({
    where: { slug: 'cookie-policy' },
    create: { slug: 'cookie-policy', title: 'นโยบายการใช้คุกกี้', data: payload },
    update: { data: payload, updatedAt: new Date() }
  })

  invalidatePublicCache('page:cookie-policy')

  await logActivity(event, {
    actor,
    action: 'UPDATE',
    entity: 'cookie-policy-page',
    entityId: 'cookie-policy',
    summary: 'อัปเดตข้อมูลหน้านโยบายการใช้คุกกี้'
  })

  return { data: payload }
})
