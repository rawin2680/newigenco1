import type { NavLink } from '~/types/content'

export const site = {
  name: 'IGENCO',
  legalName: 'บริษัท ไอเจนโก้ จำกัด',
  legalNameEn: 'IGENCO',
  tagline: 'Private AI Platform สำหรับองค์กร',
  description:
    'แพลตฟอร์ม AI สำหรับองค์กรจาก IGENCO เปลี่ยนข้อมูลภายในองค์กรให้เป็นผู้ช่วยอัจฉริยะที่ปลอดภัยและควบคุมได้',
  corporateTagline: 'ซอฟต์แวร์องค์กรสำหรับภาคราชการ รัฐวิสาหกิจ การศึกษา และเอกชน',
  locale: 'th_TH',
} as const

export const contact = {
  email: 'contact@igenco.co.th',
  // TODO(devmix): ใส่เบอร์/ที่อยู่จริงก่อน go-live — ตลาดองค์กร/ราชการเช็คตัวตนบริษัทก่อนคุย
  phone: '',
  address: '',
} as const

export const mainNav: NavLink[] = [
  { label: 'หน้าหลัก', to: '/' },
  { label: 'ผลิตภัณฑ์', to: '/products', mega: true },
  { label: 'ลูกค้า', to: '/customers' },
  { label: 'ข่าวสาร', to: '/news' },
  {
    label: 'เกี่ยวกับเรา',
    to: '/about/history',
    children: [
      { label: 'ประวัติความเป็นมา', to: '/about/history' },
      { label: 'นโยบายบริษัท', to: '/about/policy' },
      { label: 'ค่านิยมและวัฒนธรรมองค์กร', to: '/about/values' },
      { label: 'แผนผังองค์กร', to: '/about/organization' },
      { label: 'ร่วมงานกับเรา', to: '/careers' },
    ],
  },
]

export const headerCta = { label: 'ติดต่อเรา', to: '/contact' }

export const footerLinks: NavLink[] = [
  { label: 'ลูกค้า', to: '/customers' },
  { label: 'ข่าวสาร', to: '/news' },
  { label: 'ประวัติความเป็นมา', to: '/about/history' },
  { label: 'ร่วมงานกับเรา', to: '/careers' },
  { label: 'นโยบายความเป็นส่วนตัว', to: '/privacy' },
  { label: 'ติดต่อเรา', to: '/contact' },
]

/** UI labels that are not CMS content (rule: no hardcoded copy in components). */
export const ui = {
  viewDetails: 'ดูรายละเอียด',
  readMore: 'อ่านต่อ',
  viewAll: 'ดูทั้งหมด',
  relatedProducts: 'ผลิตภัณฑ์อื่นในหมวดเดียวกัน',
  or: 'หรือ',
  homeAria: 'IGENCO หน้าแรก',
  mainNav: 'เมนูหลัก',
  mobileNav: 'เมนูหลัก (มือถือ)',
  openMenu: 'เปิดเมนู',
  closeMenu: 'ปิดเมนู',
  skipToContent: 'ข้ามไปยังเนื้อหาหลัก',
  allProducts: 'ผลิตภัณฑ์ทั้งหมด',
  featured: 'ผลิตภัณฑ์เด่น',
  footerProducts: 'ผลิตภัณฑ์',
  footerCompany: 'บริษัท',
  footerContact: 'ติดต่อ',
  taxId: 'เลขประจำตัวผู้เสียภาษี',
  rights: 'สงวนลิขสิทธิ์',
  empty: 'ยังไม่มีข้อมูล',
  loadError: 'โหลดข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้ง',
} as const
