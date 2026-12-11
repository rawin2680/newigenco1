import { isPathPublished, mergeNavbarConfig } from '~/shared/navbarConfig'
import { readContactDirectory } from '~/shared/contactPageDirectory'

export default defineNuxtRouteMiddleware(async (to) => {
  if (to.path === '/' || to.path.startsWith('/admin') || to.path.startsWith('/api')) {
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
  const contact = readContactDirectory(data).state[to.path.replace(/\/+$/, '')]
  if ((contact && (!contact.published || contact.deletedAt)) || !isPathPublished(config.items, to.path)) {
    throw createError({
      statusCode: 404,
      statusMessage: 'หน้านี้ยังไม่เปิดเผยแพร่',
      fatal: true
    })
  }
})
