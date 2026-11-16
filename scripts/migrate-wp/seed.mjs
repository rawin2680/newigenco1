// Hand-written seed values (not scraped). Sources: spec §8, the approved prototype (docs/prototype/index.html)
// and the contact page of igenco.dev. NOT migrated: the old footer phone "02 532-5151" and the theme's demo address.

export const SITE_SETTING = {
  companyName: 'บริษัท ไอเจนโก้ จำกัด',
  companyNameEn: 'IGENCO Co., Ltd.',
  taxId: '0115553003741',
  address: '89/35 อาคารจูเคี่ยวเล้ง ชั้น 3 ถนนวิภาวดีรังสิต แขวงสนามบิน เขตดอนเมือง กรุงเทพมหานคร 10210',
  phones: [
    { label: '02-523-3559 ชั้น 2', url: 'tel:025233559' },
    { label: '02-523-3560 ชั้น 3', url: 'tel:025233560' },
  ],
  emails: [{ label: 'sales@igenco.co.th', url: 'mailto:sales@igenco.co.th' }],
  socials: [],
}

export const HOME = {
  heroEyebrow: 'IGENCO Co., Ltd. · ตั้งแต่ 2553',
  heroTitle: 'ซอฟต์แวร์องค์กร',
  heroTitleAccent: 'ที่หน่วยงานไทยไว้วางใจ',
  heroSubtitle:
    'ให้คำปรึกษา พัฒนาระบบ และวางโครงสร้างเทคโนโลยีสารสนเทศ ให้ภาคราชการ รัฐวิสาหกิจ สถาบันการศึกษา และภาคเอกชน มากว่า 16 ปี',
  primaryCta: { label: 'ดูผลิตภัณฑ์ทั้งหมด', url: '/products' },
  secondaryCta: { label: 'ปรึกษาเรา', url: '/contact' },
  services: [
    { title: 'IT Consultant', description: 'ให้คำปรึกษาด้านเทคโนโลยีสารสนเทศ' },
    { title: 'Software Development', description: 'พัฒนาระบบงานตามความต้องการ' },
    { title: 'IT Infrastructure', description: 'วางระบบคอมพิวเตอร์และเครือข่าย' },
    { title: 'Business Application', description: 'แอปพลิเคชันทางธุรกิจสำเร็จรูป' },
  ],
}

// iGenQ has no WP page. Seeded as a DRAFT so the Editor fills in the body before publishing.
export const IGENQ = {
  name: 'iGenQ',
  slug: 'igenq',
  category: 'enterprise-software',
  summary: 'โปรแกรมระบบจัดการคิวอัจฉริยะ ช่วยจัดการคิวผ่านเว็บไซต์',
  body: '',
  order: 8,
}
