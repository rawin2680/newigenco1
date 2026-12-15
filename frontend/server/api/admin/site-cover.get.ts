import { defineEventHandler } from 'h3'
import { requireAdminUser } from '../../utils/auth'
import { readCover } from '../../utils/siteCover'

export default defineEventHandler(async (event) => {
  requireAdminUser(event)
  return { data: await readCover() }
})
