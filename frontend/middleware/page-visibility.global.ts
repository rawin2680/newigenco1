import { isPathPublished, mergeNavbarConfig } from '~/shared/navbarConfig'
import { stripLocalePrefix } from '~/composables/useLocale'

export default defineNuxtRouteMiddleware(async (to) => {
  const path = stripLocalePrefix(to.path)
  if (path === '/' || path.startsWith('/admin') || path.startsWith('/api')) {
    return
  }

  let data: unknown = null
  try {
    const requestFetch = useRequestFetch()
    const res = await requestFetch<{ data: unknown }>('/api/navbar-config')
    data = res?.data
  } catch {
    return
  }

  const config = mergeNavbarConfig(data)
  if (!isPathPublished(config.items, path)) {
    throw createError({
      statusCode: 404,
      statusMessage: 'หน้านี้ยังไม่เปิดเผยแพร่',
      fatal: true
    })
  }
})
