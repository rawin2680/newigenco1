import { normalizeParagraphFormat, type NewsBlock, type ParagraphFormat } from './newsBlocks'

export type LocationPageContent = {
  badge: string
  heading?: string
  headingMain: string
  headingHighlight: string
  intro: string
  headingFormat?: ParagraphFormat
  introFormat?: ParagraphFormat
  blocks: NewsBlock[]
}

export const defaultLocationHeader = {
  badge: 'HEADQUARTERS & LOCATION // ตำแหน่งที่ตั้งสำนักงาน',
  headingMain: 'ตำแหน่งที่ตั้ง',
  headingHighlight: 'สำนักงานใหญ่',
  intro: 'สำนักงานใหญ่ บริษัท ไอเจนโก้ จำกัด (IGENCO) ตั้งอยู่บนถนนวิภาวดีรังสิต แขวงสนามบิน เขตดอนเมือง กรุงเทพมหานคร ใกล้สนามบินดอนเมือง และสะพานกลับรถเข้าฐานทัพอากาศ'
}

export function defaultLocationBlocks(): NewsBlock[] {
  const emptyExtras = { url: '', columns: ['หัวคอลัมน์'], rows: [['']] }
  return [
    {
      id: 'location-hq-heading',
      type: 'heading',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: 'ข้อมูลสำนักงานใหญ่ บริษัท ไอเจนโก้ จำกัด (IGENCO)',
        text: '',
        media: []
      }
    },
    {
      id: 'location-hq-para',
      type: 'paragraph',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '',
        text:
          '**ที่อยู่:** เลขที่ 89/35 อาคารจูเคี่ยวเล้ง ชั้น 3 ถนนวิภาวดีรังสิต แขวงสนามบิน เขตดอนเมือง กรุงเทพมหานคร 10210\n' +
          '**เบอร์โทรศัพท์:** 0-2523-3559 (ต่อ 2), 0-2523-3560 (ต่อ 1), 063-525-4850 (ฝ่ายขาย)\n' +
          '**เลขประจำตัวผู้เสียภาษี:** 0115553003741\n' +
          '**เวลาเปิดทำการ:** วันจันทร์ - วันศุกร์ เวลา 08:30 - 17:30 น. (แนะนำให้นัดหมายล่วงหน้าเพื่อเตรียมห้องประชุมและทีมผู้เชี่ยวชาญสาธิตระบบ)',
        media: []
      }
    },
    {
      id: 'location-map-image',
      type: 'gallery',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '',
        text: '',
        media: [
          {
            url: '/images/contact/igenco-office-map-modern.jpg',
            alt: 'แผนที่เส้นทางเข้าสู่อาคารจูเคี่ยวเล้ง บริษัท ไอเจนโก้ จำกัด',
            caption: 'แผนที่ภาพเส้นทางเข้าสู่อาคารจูเคี่ยวเล้ง ชั้น 3 ถนนวิภาวดีรังสิต'
          }
        ]
      }
    },
    {
      id: 'location-steps-heading',
      type: 'heading',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: 'แนวทางสังเกตการเดินทางเข้าสู่อาคาร (Step-by-Step)',
        text: '',
        media: []
      }
    },
    {
      id: 'location-steps-para',
      type: 'paragraph',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '',
        text:
          '- **Step 01 · เดินทางบนถนนวิภาวดีรังสิต (ขาออก):** มุ่งหน้าไปทางสนามบินดอนเมือง / รังสิต สังเกตป้ายบอกทางสะพานกลับรถเข้าฐานทัพอากาศ\n' +
          '- **Step 02 · ชิดซ้ายขึ้นสะพานกลับรถ:** ชิดซ้ายขึ้นสะพานกลับรถเข้าฐานทัพอากาศ (Air Force Base U-Turn Bridge)\n' +
          '- **Step 03 · ผ่านประตูทางเข้าฐานทัพอากาศ / จุดกลับรถ:** เลี้ยวตามแนวเส้นทางลูกศร เข้าสู่แนวกลุ่มอาคารสำนักงาน\n' +
          '- **Step 04 · ถึงอาคารจูเคี่ยวเล้ง ชั้น 3:** อาคารเลขที่ 89/35 ชั้น 3 สังเกตป้ายบริษัท ไอเจนโก้ จำกัด มีที่จอดรถสำหรับผู้มาติดต่อ',
        media: []
      }
    },
    {
      id: 'location-transit-heading',
      type: 'heading',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: 'คำแนะนำการเดินทางด้วยขนส่งสาธารณะและรถยนต์',
        text: '',
        media: []
      }
    },
    {
      id: 'location-transit-para',
      type: 'paragraph',
      visible: true,
      data: {
        ...emptyExtras,
        level: 'h2',
        title: '',
        text:
          '- **รถไฟฟ้าสายสีแดง (SRT Red Line):** ลงสถานีดอนเมือง (Don Mueang Station) ต่อรถสาธารณะตามแนวถนนวิภาวดีรังสิตเพียง 5 นาที\n' +
          '- **ใกล้สนามบินนานาชาติดอนเมือง:** เดินทางสะดวก อยู่ใกล้ท่าอากาศยานดอนเมือง เหมาะสำหรับการประสานงานและการเดินทางจากต่างจังหวัด\n' +
          '- **รถโดยสารประจำทาง (ขสมก.):** สาย 29, 59, 95ก, 504, 510, 555 หรือรถตู้สายรังสิต-จตุจักร วิ่งผ่านหน้าอาคาร\n' +
          '- **รถยนต์ส่วนบุคคล:** เดินทางบนถนนวิภาวดีรังสิต (ฝั่งขาออก มุ่งหน้าดอนเมือง/รังสิต) มีลานจอดรถรองรับผู้มาติดต่อภายในอาคาร',
        media: []
      }
    }
  ]
}

export function mergeLocationPage(raw: unknown): LocationPageContent {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : null
  const blocks = Array.isArray(obj?.blocks) && obj.blocks.length > 0
    ? (obj.blocks as NewsBlock[])
    : defaultLocationBlocks()
  const str = (key: keyof typeof defaultLocationHeader) =>
    typeof obj?.[key] === 'string' ? (obj[key] as string) : defaultLocationHeader[key]
  return {
    badge: str('badge'),
    heading: typeof obj?.heading === 'string' ? obj.heading : undefined,
    headingMain: str('headingMain'),
    headingHighlight: str('headingHighlight'),
    intro: str('intro'),
    headingFormat: normalizeParagraphFormat(obj?.headingFormat),
    introFormat: normalizeParagraphFormat(obj?.introFormat),
    blocks
  }
}
