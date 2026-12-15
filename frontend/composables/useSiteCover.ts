import type { HeroByLocale } from '~/shared/siteCover'

// ข้อความหน้าปกที่เผยแพร่แล้ว (หรือที่ส่งมาจากหลังบ้านตอนดูตัวอย่าง) ถ้าเป็น null ให้ใช้ข้อความตั้งต้นของเว็บ
export const useSiteCover = () => useState<HeroByLocale | null>('site-cover-hero', () => null)
