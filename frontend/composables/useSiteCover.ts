import type { HeroByLocale } from '~/shared/siteCover'

// ข้อความหน้าปกที่เผยแพร่แล้ว (หรือที่ส่งมาจากหลังบ้านตอนดูตัวอย่าง) ถ้าเป็น null ให้ใช้ข้อความตั้งต้นของเว็บ
export const useSiteCover = () => useState<HeroByLocale | null>('site-cover-hero', () => null)

import type { SiteLogo } from '~/shared/siteCover'

// โลโก้ที่เผยแพร่แล้ว (หรือที่ส่งมาจากหลังบ้านตอนดูตัวอย่าง) null = ใช้โลโก้ตั้งต้น
export const useSiteLogo = () => useState<SiteLogo | null>('site-cover-logo', () => null)

// ดึงข้อมูลหน้าปกที่เผยแพร่ (ใช้ร่วมกันทุกหน้า ดึงครั้งเดียวต่อหน้า)
export async function useSiteCoverData() {
  const requestFetch = useRequestFetch()
  const hero = useSiteCover()
  const logo = useSiteLogo()
  const result = await useAsyncData('site-cover', () => requestFetch<{
    hero: HeroByLocale | null
    logo: SiteLogo | null
    popups: { id: string; title: Record<'th' | 'en' | 'zh', string>; images: string[]; updatedAt: string }[]
  }>('/api/site-cover'))
  hero.value = result.data.value?.hero ?? null
  logo.value = result.data.value?.logo ?? null
  watch(result.data, value => { hero.value = value?.hero ?? null; logo.value = value?.logo ?? null })
  return result
}
