import type { NewsBlock } from './newsBlocks'
import { readContentTranslations, type ContentTranslation } from './contentTranslations'
import { mergeAboutHero, type AboutHeroFields } from './aboutHero'

export type CookiePolicyPageContent = AboutHeroFields & {
  blocks: NewsBlock[]
  translations: ContentTranslation[]
}

const defaultCookieHero: AboutHeroFields = {
  heroTitle: 'นโยบายการใช้คุกกี้',
  heroAccent: 'Cookie Policy',
  heroLead: 'เว็บไซต์ของบริษัท ไอเจนโก้ จำกัด มีการใช้คุกกี้ (Cookies) เพื่อพัฒนาประสบการณ์การใช้งานและปรับปรุงประสิทธิภาพการให้บริการเว็บไซต์ของท่าน',
  heroStats: [
    { value: 'Cookies', label: 'จดจำการตั้งค่าและภาษาที่เลือก' },
    { value: 'Necessary', label: 'รองรับการทำงานพื้นฐานและความปลอดภัย' },
    { value: 'Analytics', label: 'วิเคราะห์ประสิทธิภาพเพื่อปรับปรุงเว็บ' },
    { value: 'Control', label: 'จัดการเปิด-ปิดคุกกี้ได้ผ่านเบราว์เซอร์' }
  ]
}

export function defaultCookiePolicyBlocks(): NewsBlock[] {
  const emptyExtras = { url: '', columns: ['หัวคอลัมน์'], rows: [['']] }
  return [
    {
      id: 'cookie-heading-1',
      type: 'heading',
      visible: true,
      data: { ...emptyExtras, level: 'h2', title: '1. คุกกี้คืออะไร?', text: '', media: [] }
    },
    {
      id: 'cookie-para-1',
      type: 'paragraph',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '',
        text: 'คุกกี้ (Cookies) คือไฟล์ข้อความขนาดเล็กที่ถูกจัดเก็บไว้ในคอมพิวเตอร์หรืออุปกรณ์สื่อสารของท่านเมื่อท่านเข้าชมเว็บไซต์ คุกกี้จะช่วยให้เว็บไซต์จดจำการตั้งค่า ความชอบส่วนบุคคล (เช่น ภาษา โหมดแสดงผลมืด/สว่าง) และช่วยให้ท่านใช้งานเว็บไซต์ได้อย่างราบรื่น',
        media: []
      }
    },
    {
      id: 'cookie-heading-2',
      type: 'heading',
      visible: true,
      data: { ...emptyExtras, level: 'h2', title: '2. ประเภทของคุกกี้ที่เราใช้', text: '', media: [] }
    },
    {
      id: 'cookie-para-2',
      type: 'paragraph',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '',
        text: '[[r|b||||• คุกกี้ที่จำเป็นสำหรับการทำงานของเว็บไซต์ (Strictly Necessary Cookies)]]\nจำเป็นสำหรับการทำงานพื้นฐานของเว็บไซต์ เช่น การเลือกธีมมืด/สว่าง และการนำทางระบบรักษาความปลอดภัย\n\n[[r|b||||• คุกกี้เพื่อการวิเคราะห์และวัดผล (Analytical & Performance Cookies)]]\nช่วยให้เราเข้าใจการโต้ตอบของผู้ใช้งาน การเข้าถึงหน้าบทความข่าวสาร เพื่อนำมาปรับปรุงความเร็วและประสิทธิภาพของเว็บไซต์',
        media: []
      }
    },
    {
      id: 'cookie-heading-3',
      type: 'heading',
      visible: true,
      data: { ...emptyExtras, level: 'h2', title: '3. การจัดการและการตั้งค่าคุกกี้', text: '', media: [] }
    },
    {
      id: 'cookie-para-3',
      type: 'paragraph',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '',
        text: 'ท่านสามารถเลือกเปิดหรือปิดการใช้งานคุกกี้บางประเภทได้ผ่านการตั้งค่าในเบราว์เซอร์ของท่าน ทั้งนี้ การปิดคุกกี้ที่จำเป็นอาจส่งผลต่อการทำงานบางส่วนของเว็บไซต์\n\nสอบถามข้อมูลเพิ่มเติม: บริษัท ไอเจนโก้ จำกัด (IGENCO Co., Ltd.) | อีเมล: sales@igenco.co.th | โทร: 0-2523-3559, 063-5254850',
        media: []
      }
    }
  ]
}

export function mergeCookiePolicyPage(raw: unknown): CookiePolicyPageContent {
  const input = (raw && typeof raw === 'object' ? raw : {}) as {
    blocks?: unknown
    translations?: unknown
  }
  const hasBlocks = Array.isArray(input.blocks) && input.blocks.length > 0
  return {
    ...mergeAboutHero(raw, defaultCookieHero),
    blocks: hasBlocks ? (input.blocks as NewsBlock[]) : defaultCookiePolicyBlocks(),
    translations: readContentTranslations(input.translations)
  }
}
