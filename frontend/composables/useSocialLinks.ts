import { Youtube, Facebook } from 'lucide-vue-next'
import { isValidSocialUrl, mergeContactPage } from '~/shared/contactPage'
import { useStrapiContent } from '~/composables/useStrapiContent'

// ลิงก์ YouTube / Facebook ที่แอดมินตั้งไว้ในหน้า "ติดต่อเรา" (ใช้ร่วมกันทั้งแถบเมนูและส่วนท้ายเว็บ)
// แสดงเฉพาะลิงก์ที่ใส่ไว้และถูกต้อง ไม่เดา URL เอง
export const useSocialLinks = async () => {
  const { getContactPage } = useStrapiContent()
  const { data } = await useAsyncData('contact-page-content', getContactPage)
  return computed(() => {
    const c = data.value || mergeContactPage(null)
    const links: { key: string; href: string; label: string; icon: typeof Youtube }[] = []
    if (c.youtubeUrl && isValidSocialUrl('youtubeUrl', c.youtubeUrl)) links.push({ key: 'youtube', href: c.youtubeUrl, label: 'YouTube', icon: Youtube })
    if (c.facebookUrl && isValidSocialUrl('facebookUrl', c.facebookUrl)) links.push({ key: 'facebook', href: c.facebookUrl, label: 'Facebook', icon: Facebook })
    return links
  })
}
