import { defineEventHandler, deleteCookie, getCookie } from 'h3'
import { ADMIN_COOKIE_NAME, getStrapiBaseUrl, adminHeaders } from '../../utils/strapiAdmin'

export default defineEventHandler(async (event) => {
  const token = getCookie(event, ADMIN_COOKIE_NAME)
  if (token) {
    // Record the logout in the activity log. Logging out must still work if this fails.
    await $fetch(`${getStrapiBaseUrl()}/api/activity-logs/logout`, {
      method: 'POST',
      headers: adminHeaders(event, token),
      timeout: 3000
    }).catch(() => {})
  }
  deleteCookie(event, ADMIN_COOKIE_NAME, { path: '/' })
  return { success: true }
})
