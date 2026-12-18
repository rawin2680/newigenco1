import { defineEventHandler, readBody } from 'h3'
import { requireAdminUser } from '../../utils/auth'
import { translateMissing } from '../../utils/translationStatus'

export default defineEventHandler(async (event) => {
  requireAdminUser(event)
  const body = await readBody<{ skip?: unknown }>(event).catch(() => ({} as { skip?: unknown }))
  const skip = Array.isArray(body?.skip) ? body.skip.filter((id): id is string => typeof id === 'string') : []
  return { data: await translateMissing(6, skip) }
})
