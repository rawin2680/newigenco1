import { defineEventHandler, readBody } from 'h3'
import { requireAdminUser } from '../../utils/auth'
import { updateContactDirectory } from '../../utils/contactPageDirectory'
import { mergeNavbarConfig } from '../../../shared/navbarConfig'
import { logActivity } from '../../utils/activityLog'

export default defineEventHandler(async (event) => {
  const actor = requireAdminUser(event)
  const body = await readBody<{ data?: any }>(event)
  const payload = body?.data ?? body ?? {}

  await updateContactDirectory(async config => {
    config.items = mergeNavbarConfig(payload).items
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
