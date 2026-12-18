import { createError, defineEventHandler, getRouterParam, readBody } from 'h3'
import { requireAdminUser } from '../../../utils/auth'
import { autoFillPagePayload } from '../../../utils/autoTranslate'
import { getPrisma } from '../../../utils/prisma'
import { logActivity } from '../../../utils/activityLog'
import { mergeCustomPage, normalizeCustomPageSlug } from '../../../../shared/customPage'

export default defineEventHandler(async (event) => {
  const actor = requireAdminUser(event)
  const rawSlug = getRouterParam(event, 'slug') || ''
  const slug = normalizeCustomPageSlug(rawSlug)
  if (!slug) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid page slug' })
  }

  const body = await readBody<{ data?: unknown }>(event)
  const payload = await autoFillPagePayload(mergeCustomPage(body?.data ?? body, slug))

  const prisma = await getPrisma()
  await prisma.cmsCustomPage.upsert({
    where: { slug },
    create: { slug, title: payload.title, data: payload as any },
    update: { title: payload.title, data: payload as any, updatedAt: new Date() }
  })

  await logActivity(event, {
    actor,
    action: 'UPDATE',
    entity: 'custom-page',
    entityId: slug,
    summary: `อัปเดตหน้าเว็บกำหนดเอง: ${payload.title} (/pages/${slug})`
  })

  return { data: payload }
})
