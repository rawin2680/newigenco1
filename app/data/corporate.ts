import type { IconName } from '~/types/content'

/**
 * Code-managed copy for the corporate pages (headings, labels, empty states).
 * Content itself (products, news, clients, hero) comes from the CMS.
 * Rule 5: the only figures shown are verifiable facts (founded 2553, product count, ISO/IEC news).
 */
export const homeCopy = {
  stats: {
    years: { value: '16 ปี', label: 'ดำเนินธุรกิจตั้งแต่ปี 2553' },
    products: { label: 'ผลิตภัณฑ์ซอฟต์แวร์' },
    iso: { value: 'ISO/IEC', label: 'ได้รับการรับรองมาตรฐาน' },
  },
  services: { eyebrow: 'Our Service', title: 'บริการของเรา' },
  products: { eyebrow: 'Our Products', title: 'ผลิตภัณฑ์ของ IGENCO', tabsLabel: 'หมวดผลิตภัณฑ์' },
  igen: { eyebrow: 'ผลิตภัณฑ์ใหม่', cta: 'รู้จัก IGEN Platform AI' },
  clients: { eyebrow: 'Our Customers', title: 'หน่วยงานที่ไว้วางใจเรา' },
  news: { eyebrow: 'News', title: 'ข่าวสารล่าสุด' },
  cta: {
    lines: ['ต้องการระบบที่ตอบโจทย์องค์กรของคุณ?', 'คุยกับทีม IGENCO ได้เลย'],
    trustLine: 'ให้คำปรึกษาโดยไม่มีค่าใช้จ่าย',
    label: 'ติดต่อเรา',
    to: '/contact',
  },
} as const

/** Icon per service position when the editor leaves `icon` empty. */
export const serviceIcons: IconName[] = ['users', 'layers', 'server', 'briefcase']

export const productCopy = {
  listTitle: 'ผลิตภัณฑ์ทั้งหมด',
  listLead: 'ซอฟต์แวร์องค์กร บริการพัฒนาระบบ และโซลูชันอีคอมเมิร์ซจาก IGENCO',
  breadcrumbHome: 'หน้าหลัก',
  breadcrumbProducts: 'ผลิตภัณฑ์',
  features: 'ความสามารถหลัก',
  gallery: 'ภาพตัวอย่าง',
  clients: 'หน่วยงานที่ใช้งาน',
  ctaTitle: 'สนใจผลิตภัณฑ์นี้?',
  ctaBody: 'ทีมงานพร้อมให้คำปรึกษาและสาธิตการใช้งาน',
  ctaLabel: 'ขอข้อมูลเพิ่มเติม',
  award: 'รางวัล',
  emptyCategory: 'ยังไม่มีผลิตภัณฑ์ในหมวดนี้',
} as const

export const newsCopy = {
  title: 'ข่าวสาร',
  lead: 'ความเคลื่อนไหวและกิจกรรมของ IGENCO',
  prev: 'ก่อนหน้า',
  next: 'ถัดไป',
  pageLabel: 'หน้า',
  back: 'กลับไปหน้าข่าวสาร',
  empty: 'ยังไม่มีข่าว',
} as const

export const customersCopy = {
  title: 'ลูกค้าของเรา',
  lead: 'หน่วยงานภาครัฐ รัฐวิสาหกิจ สถาบันการศึกษา และเอกชนที่ใช้ระบบของ IGENCO',
  byProduct: 'แยกตามผลิตภัณฑ์',
} as const

export const errorCopy = {
  unavailableTitle: 'ระบบขัดข้องชั่วคราว',
  unavailableBody: 'ไม่สามารถโหลดเนื้อหาได้ในขณะนี้ กรุณาลองใหม่อีกครั้งในอีกสักครู่',
} as const

/** Thai date, e.g. 28 พฤษภาคม 2569. */
export function thaiDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00+07:00`)
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Bangkok' })
}
