import type { NewsBlock } from './newsBlocks'
import { readContentTranslations, type ContentTranslation } from './contentTranslations'
import { mergeAboutHero, type AboutHeroFields } from './aboutHero'

export type PolicyPageContent = AboutHeroFields & {
  blocks: NewsBlock[]
  translations: ContentTranslation[]
}

const defaultPolicyHero: AboutHeroFields = {
  heroTitle: 'นโยบายบริษัท',
  heroAccent: 'วิสัยทัศน์และพันธกิจ (IGENCO)',
  heroLead: 'เจตนารมณ์ วิสัยทัศน์ และพันธกิจในการขับเคลื่อนวิศวกรรมซอฟต์แวร์ไทยสู่ความเป็นเลิศตามมาตรฐานสากล ภายใต้หลักบรรษัทภิบาล',
  heroStats: [
    { value: 'VISION', label: 'ผู้นำด้านระบบเทคโนโลยีสารสนเทศ' },
    { value: '4 พันธกิจ', label: 'ส่งมอบคุณค่าและโซลูชันทันสมัย' },
    { value: 'ISO 29110', label: 'ควบคุมคุณภาพตามมาตรฐานสากล' },
    { value: 'ธรรมาภิบาล', label: 'ซื่อสัตย์ โปร่งใส ตรวจสอบได้' }
  ]
}

export function defaultPolicyBlocks(): NewsBlock[] {
  const emptyExtras = { url: '', columns: ['หัวคอลัมน์'], rows: [['']] }
  return [
    {
      id: 'policy-vision-heading',
      type: 'heading',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: 'วิสัยทัศน์ (VISION)',
        text: '',
        media: []
      }
    },
    {
      id: 'policy-vision-para',
      type: 'paragraph',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '',
        text:
          '**"เป็นผู้นำในด้านพัฒนาและให้บริการด้วยระบบเทคโนโลยีสารสนเทศด้วยบริการที่เป็นเลิศตามมาตรฐานสากล ภายใต้บรรษัทภิบาล"**\n\n' +
          'บริษัท ไอเจนโก้ จำกัด ยึดมั่นในวิสัยทัศน์การเป็นผู้นำด้านเทคโนโลยีสารสนเทศ ที่ไม่เพียงมุ่งเน้นการสร้างสรรค์นวัตกรรมซอฟต์แวร์ที่ทันสมัยเท่านั้น แต่ยังให้ความสำคัญสูงสุดกับคุณภาพการบริการที่เป็นเลิศตามกรอบมาตรฐานสากล พร้อมทั้งดำเนินธุรกิจด้วยความซื่อสัตย์ โปร่งใส และมีธรรมาภิบาลในทุกมิติ',
        media: []
      }
    },
    {
      id: 'policy-vision-image',
      type: 'gallery',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '',
        text: '',
        media: [
          {
            url: '/images/about/igenco-vision-policy.png',
            alt: 'ภาพสัญลักษณ์วิสัยทัศน์ นโยบายบริษัท ไอเจนโก้ จำกัด',
            caption: 'IGENCO // VISION 2026'
          }
        ]
      }
    },
    {
      id: 'policy-mission-heading',
      type: 'heading',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: 'พันธกิจ 4 ประการแห่งการส่งมอบคุณค่า (MISSION)',
        text: '',
        media: []
      }
    },
    {
      id: 'policy-mission-para',
      type: 'paragraph',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '',
        text:
          '- **01. ให้บริการทางด้านการวิเคราะห์ ออกแบบ พัฒนาระบบงานคอมพิวเตอร์ด้วยเทคโนโลยีสารสนเทศที่ทันสมัย** — มุ่งมั่นสร้างสรรค์โซลูชันระบบงานที่ตอบสนองความต้องการในยุคดิจิทัล ด้วยสถาปัตยกรรมซอฟต์แวร์ที่ทันสมัย แม่นยำ และปลอดภัยสูง\n' +
          '- **02. ปฏิบัติงานตามหลักวิชาการ ใช้ความรู้และประสบการณ์ที่เชี่ยวชาญของบุคลากรอย่างมืออาชีพ** — ดำเนินงานบนรากฐานของวิศวกรรมซอฟต์แวร์ที่ได้มาตรฐานสากล ผสานความเชี่ยวชาญของทีมงานที่มีประสบการณ์ในสายงาน IT มายาวนานกว่า 20 ปี\n' +
          '- **03. ส่งมอบงานที่มีคุณภาพ สอดคล้องกับความต้องการของลูกค้า** — ยึดถือความพึงพอใจและความสำเร็จขององค์กรลูกค้าเป็นหัวใจสำคัญ ใส่ใจในทุกขั้นตอนเพื่อส่งมอบผลงานที่สร้างประโยชน์และคุณค่าอย่างแท้จริง\n' +
          '- **04. ดำเนินกิจการด้วยความซื่อสัตย์และโปร่งใส โดยยึดหลักบรรษัทภิบาล** — ยึดมั่นในการกำกับดูแลกิจการที่ดี มีจริยธรรม โปร่งใส ตรวจสอบได้ เพื่อสร้างความมั่นคง ยั่งยืน และความไว้วางใจระยะยาวต่อผู้มีส่วนได้ส่วนเสียทุกฝ่าย',
        media: []
      }
    },
    {
      id: 'policy-pillars-heading',
      type: 'heading',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: 'ปรัชญาการทำงานที่มุ่งเน้นลูกค้าและคุณภาพที่เหนือความประทับใจ',
        text: '',
        media: []
      }
    },
    {
      id: 'policy-pillars-para',
      type: 'paragraph',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '',
        text:
          '- **การทำงานอย่างใกล้ชิดกับลูกค้า (Close Client Collaboration)** — ใส่ใจในทุกขั้นตอนและแนวทางการพัฒนาระบบ เพื่อให้มั่นใจว่างบประมาณและโซลูชันที่ได้จะตอบสนองเป้าหมายและความต้องการของลูกค้าอย่างแท้จริง\n' +
          '- **ผลิตภัณฑ์คุณภาพแบรนด์ IGENCO (Proprietary Innovation)** — วิจัยและพัฒนาผลิตภัณฑ์ระบบงานคอมพิวเตอร์ที่ได้มาตรฐาน เพื่อเป็นทางเลือกที่มีประสิทธิภาพในรูปแบบ Web Application คุณภาพสูง\n' +
          '- **ความต่อเนื่องและยั่งยืนตามมาตรฐานสากล (Sustainability & Governance)** — ควบคุมคุณภาพตามมาตรฐาน ISO/IEC 29110 พร้อมดำเนินงานด้วยความซื่อสัตย์ โปร่งใส และสร้างความไว้วางใจระยะยาว',
        media: []
      }
    }
  ]
}

export function mergePolicyPage(raw: unknown): PolicyPageContent {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : null
  const blocks = Array.isArray(obj?.blocks) && obj.blocks.length > 0
    ? (obj.blocks as NewsBlock[])
    : defaultPolicyBlocks()
  return {
    ...mergeAboutHero(obj, defaultPolicyHero),
    blocks,
    translations: readContentTranslations(obj?.translations)
  }
}
