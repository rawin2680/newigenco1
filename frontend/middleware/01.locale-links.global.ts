
// Most links in the site are written as plain Thai paths ("/about/history").
// When the visitor picked English or Chinese, send those links to /en/... or /zh/...
// The chosen language is kept in the "igenco_lang" cookie (set by the language switcher).
export default defineNuxtRouteMiddleware((to) => {
  if (to.path.startsWith('/admin') || to.path.startsWith('/api') || to.path.startsWith('/en/admin') || to.path.startsWith('/zh/admin')) return
  if (/^\/(en|zh)(\/|$)/.test(to.path)) return

  const chosen = useCookie<string | null>('igenco_lang').value
  if (chosen !== 'en' && chosen !== 'zh') return

  const target = `/${chosen}${to.path === '/' ? '' : to.path}`
  return navigateTo({ path: target, query: to.query, hash: to.hash }, { replace: true })
})
