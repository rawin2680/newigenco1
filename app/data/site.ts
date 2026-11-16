import type { NavLink } from '~/types/content'

export const site = {
  name: 'IGEN Platform AI',
  legalName: 'บริษัท ไอเจนโก้ จำกัด',
  legalNameEn: 'IGENCO',
  tagline: 'Private AI Platform สำหรับองค์กร',
  description:
    'แพลตฟอร์ม AI สำหรับองค์กรจาก IGENCO เปลี่ยนข้อมูลภายในองค์กรให้เป็นผู้ช่วยอัจฉริยะที่ปลอดภัยและควบคุมได้',
  locale: 'th_TH',
} as const

export const contact = {
  email: 'contact@igenco.co.th',
  // TODO(devmix): ใส่เบอร์/ที่อยู่จริงก่อน go-live — ตลาดองค์กร/ราชการเช็คตัวตนบริษัทก่อนคุย
  phone: '',
  address: '',
} as const

export const mainNav: NavLink[] = [
  { label: 'Features', to: '/igen-platform-ai#features' },
  { label: 'Pricing', to: '/igen-platform-ai/pricing' },
  {
    label: 'Solution',
    to: '#',
    children: [
      { label: 'หน่วยงานราชการ', to: '/igen-platform-ai/government' },
      { label: 'รัฐวิสาหกิจและโครงสร้างพื้นฐาน', to: '/igen-platform-ai/state-enterprise' },
      { label: 'องค์กรเอกชนขนาดใหญ่', to: '/igen-platform-ai/enterprise' },
    ],
  },
  { label: 'Contact', to: '/contact' },
]

export const headerCta = { label: 'เริ่มต้นใช้งาน', to: '/contact' }

export const footerLinks: NavLink[] = [
  { label: 'Features', to: '/igen-platform-ai#features' },
  { label: 'Pricing', to: '/igen-platform-ai/pricing' },
  { label: 'Contact', to: '/contact' },
]
