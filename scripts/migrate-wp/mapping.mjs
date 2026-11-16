// Static mapping data for the one-off WordPress (igenco.dev) -> Strapi migration.
// Source of truth: docs/superpowers/specs/2026-11-16-igenco-site-cms-design.md §8.

export const CATEGORIES = [
  { slug: 'enterprise-software', name: 'Enterprise Software', order: 1 },
  { slug: 'service-development', name: 'Service Development', order: 2 },
  { slug: 'e-commerce', name: 'E-Commerce', order: 3 },
]

// Taglines are short factual descriptors derived from the WP titles and are to be confirmed by the editor in the CMS.
// Keyed by WP product slug. The product slug on the new site is the same WP slug.
// `name` / `altName` come from here, never from the WP title (which carries Thai descriptors).
export const PRODUCT_META = {
  'i-smartsoft': { name: 'i-SMARTSOFT', category: 'enterprise-software', tagline: 'โปรแกรมระบบบริหารสำนักงานอิเล็กทรอนิกส์', order: 1 },
  'i-smartflow': { name: 'i-SMARTFLOW', category: 'enterprise-software', tagline: 'ระบบบริหารงานตามขั้นตอนการทำงาน (Workflow)', order: 2 },
  'i-regist': { name: 'Regist.ai', altName: 'i-Regist', category: 'enterprise-software', tagline: 'ระบบบริหารการลงทะเบียนอัจฉริยะ', order: 3 },
  'i-huris': {
    name: 'HR.ai',
    altName: 'i-Huris',
    category: 'enterprise-software',
    tagline: 'ระบบบริหารทรัพยากรมนุษย์อัจฉริยะ',
    order: 4,
    award: 'The Winner · OIIO2019',
  },
  'i-finsoft-erp': { name: 'i-FINSOFT – ERP', category: 'enterprise-software', tagline: 'ระบบบริหารทรัพยากรองค์กร (ERP)', order: 5 },
  'i-education': { name: 'i-EDUCATION', category: 'enterprise-software', tagline: 'ระบบบริหารจัดการด้านการศึกษา', order: 6 },
  'igenco-bsc': { name: 'iGenco BSC', category: 'enterprise-software', tagline: 'ระบบประเมินและวัดผลการปฏิบัติงาน', order: 7 },
  'software-ondemand': { name: 'Software OnDemand', category: 'service-development', tagline: 'บริการพัฒนาซอฟต์แวร์ตามความต้องการ', order: 1 },
  'outsource-service': { name: 'OutSource Service', category: 'service-development', tagline: 'บริการด้านบุคลากรเทคโนโลยีสารสนเทศ', order: 2 },
  ipos: { name: 'iPOS', category: 'e-commerce', tagline: 'ระบบบริหารการขายหน้าร้าน (POS)', order: 1 },
  'i-realestate': { name: 'i-RealEstate', category: 'e-commerce', tagline: 'ระบบบริหารการขายและจองคอนโด', order: 2 },
  'imme-application': { name: 'iMme Application', category: 'e-commerce', tagline: 'แอปพลิเคชันบันทึกงานแต่ง', order: 3 },
}

// Keyed by WP post id (verified against https://igenco.dev/wp-json/wp/v2/posts, 6 posts).
// ASCII kebab-case from the English meaning of the Thai title.
export const POST_SLUGS = {
  16507: 'system-handover-meeting', // การประชุมหารือส่งมอบระบบ
  16504: '16th-anniversary', // การเฉลิมฉลอง ครบรอบ 16 ปี
  13832: 'iso-iec-certification', // IGENCO ผ่านการรับรองมาตรฐาน ISO/IEC
  13721: 'efms-electronic-data-briefing', // การประชุมชี้แจงการใช้งานระบบรับและจัดเก็บข้อมูลอิเล็กทรอนิกส์ (EFMS)
  13662: '8th-anniversary', // IGENCO ครบรอบ 8 ปี
  13626: 'i-serff-training-day', // I-SERFF Training Day
}

// Keyed by WP page slug.
export const PAGE_MAP = {
  history: { slug: 'about-history', title: 'ประวัติความเป็นมา' },
  profile: { slug: 'about-policy', title: 'นโยบายบริษัท' },
  'value-and-corporate-culture': { slug: 'about-values', title: 'ค่านิยมและวัฒนธรรมองค์กร' },
  organization: { slug: 'about-organization', title: 'แผนผังการบริหาร' },
  apply: { slug: 'careers', title: 'ร่วมงานกับเรา' },
  'privacy-policy-2': { slug: 'privacy', title: 'นโยบายความเป็นส่วนตัว' },
}

// Theme demo / superseded pages — never migrated (spec §8).
export const EXCLUDED_PAGES = [
  'cri_demo',
  'home2',
  'business-startup-homepage',
  'pricing',
  'home',
  'blog',
  'news',
  'about-us',
  'contact-us',
  'customer-2',
]

// /customer-2/ heading -> product slug (client groups become the product.clients relation).
// "Network & Infrastructure" has no product page, so it is intentionally absent.
export const CUSTOMER_GROUP_PRODUCTS = {
  'Enterprice Resource Planing (ERP)': 'i-finsoft-erp',
  'Intranet/Internet - Human Resource Information System (i-Huris)': 'i-huris',
  'Intranet/Internet - Registration System (i-Regist)': 'i-regist',
  'Office Automation Solution (E-OFFICE)': 'i-smartsoft',
  'Software Development (Ondemand)': 'software-ondemand',
  'Outsource Service': 'outsource-service',
}
