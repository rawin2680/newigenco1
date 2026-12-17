import type { NewsBlock } from './newsBlocks'
import { readContentTranslations, type ContentTranslation } from './contentTranslations'
import { mergeAboutHero, type AboutHeroFields } from './aboutHero'

export type PdpaPageContent = AboutHeroFields & {
  blocks: NewsBlock[]
  translations: ContentTranslation[]
}

const defaultPdpaHero: AboutHeroFields = {
  heroTitle: 'การคุ้มครองข้อมูลส่วนบุคคล',
  heroAccent: 'นโยบายความเป็นส่วนตัว (PDPA)',
  heroLead: 'บริษัท ไอเจนโก้ จำกัด ให้ความสำคัญอย่างยิ่งต่อการคุ้มครองข้อมูลส่วนบุคคลของท่านตามพระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562',
  heroStats: [
    { value: 'พ.ร.บ. 2562', label: 'ปฏิบัติตามกฎหมาย PDPA ครบถ้วน' },
    { value: 'Security', label: 'เข้ารหัสและควบคุมสิทธิ์การเข้าถึง' },
    { value: 'Consent', label: 'โปร่งใสและขอความยินยอมชัดเจน' },
    { value: 'DPO', label: 'มีช่องทางติดต่อเจ้าหน้าที่คุ้มครองข้อมูล' }
  ]
}

export function defaultPdpaBlocks(): NewsBlock[] {
  const emptyExtras = { url: '', columns: ['หัวคอลัมน์'], rows: [['']] }
  return [
    {
      id: 'pdpa-docs-heading',
      type: 'heading',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: 'เอกสารการคุ้มครองข้อมูลส่วนบุคคล (PDPA Documents)',
        text: '',
        media: []
      }
    },
    {
      id: 'pdpa-docs-para',
      type: 'paragraph',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '',
        text:
          'บริษัท ไอเจนโก้ จำกัด ให้ความสำคัญอย่างยิ่งต่อการคุ้มครองข้อมูลส่วนบุคคลของท่าน เพื่อให้ท่านมั่นใจว่าข้อมูลส่วนบุคคลของท่านจะได้รับความคุ้มครองตาม **พระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA)**\n\n' +
          '- [นโยบายการคุ้มครองข้อมูลส่วนบุคคล (Privacy Policy) — PDF](https://igenco.co.th/attactment/pdpa/02-privacyPolicy.pdf)\n' +
          '- [แบบคำร้องขอใช้สิทธิของเจ้าของข้อมูลส่วนบุคคล — PDF](https://igenco.co.th/attactment/pdpa/09-privacyPolicy.pdf)\n' +
          '- [คำประกาศเกี่ยวกับความเป็นส่วนตัวในการใช้กล้องวงจรปิด (CCTV Privacy Notice) — PDF](https://igenco.co.th/attactment/pdpa/12-privacyPolicy.pdf)\n' +
          '- [คำประกาศเกี่ยวกับความเป็นส่วนตัวสำหรับผู้สมัครงานและผู้ปฏิบัติงาน — PDF](https://igenco.co.th/attactment/pdpa/15-privacyPolicy.pdf)',
        media: []
      }
    },
    {
      id: 'pdpa-collect-heading',
      type: 'heading',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '1. ข้อมูลส่วนบุคคลที่เราเก็บรวบรวม',
        text: '',
        media: []
      }
    },
    {
      id: 'pdpa-collect-para',
      type: 'paragraph',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '',
        text:
          'บริษัทฯ อาจเก็บรวบรวมข้อมูลส่วนบุคคลของท่านเมื่อท่านใช้งานเว็บไซต์ ติดต่อสอบถาม หรือใช้บริการระบบของเรา ได้แก่:\n\n' +
          '- **ข้อมูลการระบุตัวตน** เช่น ชื่อ-นามสกุล, ตำแหน่ง, ชื่อองค์กร หรือหน่วยงาน\n' +
          '- **ข้อมูลการติดต่อ** เช่น หมายเลขโทรศัพท์, ที่อยู่อีเมล, ที่อยู่สถานที่ทำงาน\n' +
          '- **ข้อมูลทางเทคนิค** เช่น IP Address, ชนิดเบราว์เซอร์, คุกกี้ และประวัติการเข้าชมเว็บไซต์',
        media: []
      }
    },
    {
      id: 'pdpa-purpose-heading',
      type: 'heading',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '2. วัตถุประสงค์ในการเก็บรวบรวมและใช้ข้อมูล',
        text: '',
        media: []
      }
    },
    {
      id: 'pdpa-purpose-para',
      type: 'paragraph',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '',
        text:
          '- เพื่อการติดต่อประสานงาน ตอบข้อซักถาม และให้คำปรึกษาด้านระบบเทคโนโลยีสารสนเทศ\n' +
          '- เพื่อจัดทำข้อเสนอโครงการ สัญญา และการส่งมอบงานบริการตามมาตรฐานสากล\n' +
          '- เพื่อปรับปรุงประสิทธิภาพเว็บไซต์และความปลอดภัยของระบบสารสนเทศ\n' +
          '- เพื่อปฏิบัติตามข้อกำหนดของกฎหมายและหน่วยงานกำกับดูแลที่เกี่ยวข้อง',
        media: []
      }
    },
    {
      id: 'pdpa-rights-heading',
      type: 'heading',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '3. สิทธิของเจ้าของข้อมูลส่วนบุคคลและการติดต่อ',
        text: '',
        media: []
      }
    },
    {
      id: 'pdpa-rights-para',
      type: 'paragraph',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '',
        text:
          'ท่านมีสิทธิขอเข้าถึง ขอรับสำเนา ขอแก้ไขให้ถูกต้อง ขอให้ลบหรือระงับการใช้ข้อมูลส่วนบุคคลของท่านได้ตามที่กฎหมาย PDPA กำหนด รวมถึงสามารถศึกษารายละเอียด [นโยบายการใช้คุกกี้ (Cookie Policy)](/cookie-policy) เพิ่มเติมได้\n\n' +
          '**ติดต่อเจ้าหน้าที่คุ้มครองข้อมูลส่วนบุคคล:** บริษัท ไอเจนโก้ จำกัด โทร `0-2523-3559`',
        media: []
      }
    }
  ]
}

export function mergePdpaPage(raw: unknown): PdpaPageContent {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : null
  const blocks = Array.isArray(obj?.blocks) && obj.blocks.length > 0
    ? (obj.blocks as NewsBlock[])
    : defaultPdpaBlocks()
  return {
    ...mergeAboutHero(obj, defaultPdpaHero),
    blocks,
    translations: readContentTranslations(obj?.translations)
  }
}
