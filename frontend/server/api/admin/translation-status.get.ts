import { defineEventHandler } from 'h3'
import { requireAdminUser } from '../../utils/auth'
import { translationStatus } from '../../utils/translationStatus'

export default defineEventHandler(async (event) => {
  requireAdminUser(event)
  return { data: await translationStatus() }
})
