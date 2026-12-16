import { mergeNavbarConfig } from '~/shared/navbarConfig'
import { useLiveRefresh } from '~/composables/useLiveRefresh'

// ดึงโครงสร้าง Navbar ร่วมกันทั้งหน้า (ใช้ useAsyncData key เดียว เพื่อไม่ให้ยิง /api/navbar-config ซ้ำหลายรอบ)
export async function useSharedNavbar() {
  const requestFetch = useRequestFetch()
  const result = await useAsyncData('shared-navbar-config', () =>
    requestFetch<{ data: unknown }>('/api/navbar-config')
  )
  const navbarConfig = computed(() => mergeNavbarConfig(result.data.value?.data))
  useLiveRefresh(async () => { await result.refresh() })
  return { ...result, navbarConfig }
}
