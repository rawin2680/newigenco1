import { defineEventHandler } from 'h3'
import { requireAdminUser } from '../../utils/auth'
import { translateMissing } from '../../utils/translationStatus'

export default defineEventHandler(async (event) => {
  requireAdminUser(event)
  return { data: await translateMissing(6) }
})
