/**
 * โครงสร้างข้อมูลหน้าแผนผังการบริหาร (/about/organization)
 * เชื่อมต่อกับตาราง cms_organization_page และหน้าแก้ไข OrganizationPageEditor.vue
 */
import { readContentTranslations, type ContentTranslation } from './contentTranslations'

export type OrgIconKey =
  | 'Building2'
  | 'Briefcase'
  | 'TrendingUp'
  | 'Cpu'
  | 'Users'
  | 'UserCheck'
  | 'ShoppingCart'
  | 'Calculator'
  | 'Megaphone'
  | 'Award'
  | 'Laptop'
  | 'Layers'
  | 'Network'
  | 'Server'
  | 'ShieldCheck'

export type OrgCeoNode = {
  id: string
  title: string
  en: string
  badge: string
  icon: OrgIconKey
  image: string
  desc: string
  responsibilities: string[]
}

export type OrgDepartmentNode = {
  id: string
  name: string
  en: string
  icon: OrgIconKey
  image: string
  desc: string
  responsibilities: string[]
}

export type OrgDivisionNode = {
  id: string
  title: string
  shortTitle: string
  en: string
  color: string
  icon: OrgIconKey
  image: string
  desc: string
  responsibilities: string[]
  departments: OrgDepartmentNode[]
}

export type OrganizationPageContent = {
  heroTitle: string
  heroAccent: string
  heroLead: string
  ceo: OrgCeoNode
  divisions: OrgDivisionNode[]
  translations: ContentTranslation[]
}

export function defaultOrganizationPage(): OrganizationPageContent {
  return {
    heroTitle: 'แผนผังการบริหาร',
    heroAccent: 'โครงสร้างองค์กรคล่องตัว',
    heroLead:
      'โครงสร้างการบริหารงานแบบ Small & Smart ที่คล่องตัว ผสานความเชี่ยวชาญเฉพาะด้านและการกำกับดูแลตามมาตรฐานสากล ISO/IEC 29110',
    ceo: {
      id: 'ceo',
      title: 'กรรมการผู้จัดการบริษัท',
      en: 'Managing Director (CEO)',
      badge: 'EXECUTIVE LEADERSHIP',
      icon: 'Building2',
      image: '/images/about/ceo-avatar.jpg',
      desc: 'กำหนดทิศทางยุทธศาสตร์ นโยบายคุณภาพ การลงทุน และการกำกับดูแลการดำเนินงานให้เป็นไปตามหลักธรรมาภิบาลและมาตรฐานสากล',
      responsibilities: [
        'กำหนดยุทธศาสตร์และเป้าหมายการดำเนินธุรกิจระยะยาว',
        'ควบคุมนโยบายคุณภาพตามมาตรฐานสากล ISO/IEC 29110',
        'ประสานงานพันธมิตรภาครัฐและเอกชนระดับประเทศ (BOI, depa, Software Park)',
        'กำกับดูแลการบริหารจัดการองค์กรภายใต้หลักธรรมาภิบาล'
      ]
    },
    divisions: [
      {
        id: 'admin',
        title: 'รองกรรมการสายบริหาร',
        shortTitle: 'สายบริหาร',
        en: 'Deputy Managing Director - Administration',
        color: '#00C864',
        icon: 'Briefcase',
        image: '/images/about/deputy-md-admin-avatar.jpg',
        desc: 'กำกับดูแลงานสนับสนุนองค์กร ทรัพยากรบุคคล การเงิน บัญชี และการจัดซื้อพัสดุ',
        responsibilities: [
          'บริหารจัดการทรัพยากรบุคคลและวัฒนธรรมองค์กร Small & Smart',
          'กำกับดูแลการเงิน บัญชี และงบประมาณโครงการให้โปร่งใส',
          'บริหารการจัดซื้อจัดจ้าง พัสดุ และระบบสนับสนุนสำนักงาน'
        ],
        departments: [
          {
            id: 'hr',
            name: 'ฝ่ายบุคคล',
            en: 'Human Resources (HR)',
            icon: 'Users',
            image: '/images/about/hr-avatar.jpg',
            desc: 'สรรหา พัฒนา และดูแลสวัสดิการของบุคลากรในองค์กร',
            responsibilities: [
              'วางแผนอัตรากำลังและสรรหาบุคลากรด้านเทคโนโลยี',
              'จัดโปรแกรมฝึกอบรมและพัฒนาทักษะวิชาชีพ',
              'ดูแลสิทธิประโยชน์ สวัสดิการ และสิ่งแวดล้อมการทำงานแบบ Small & Smart'
            ]
          },
          {
            id: 'gm',
            name: 'ฝ่ายผู้จัดการทั่วไป',
            en: 'General Management',
            icon: 'UserCheck',
            image: '/images/about/general-management-avatar.jpg',
            desc: 'กำกับดูแลการปฏิบัติการทั่วไปและสนับสนุนงานบริหาร',
            responsibilities: [
              'ประสานงานระหว่างสายงานและติดตามผลการดำเนินงาน',
              'ดูแลงานธุรการ งานสารบรรณ และระเบียบปฏิบัติองค์กร',
              'สนับสนุนทรัพยากรสำหรับการดำเนินโครงการต่าง ๆ'
            ]
          },
          {
            id: 'procurement',
            name: 'ฝ่ายจัดซื้อ - คลัง',
            en: 'Procurement & Inventory',
            icon: 'ShoppingCart',
            image: '/images/about/procurement-inventory-avatar.jpg',
            desc: 'บริหารจัดการการจัดซื้อ อุปกรณ์ และคลังพัสดุระบบ',
            responsibilities: [
              'จัดหาอุปกรณ์ฮาร์ดแวร์และลิขสิทธิ์ซอฟต์แวร์มาตรฐาน',
              'ควบคุมระบบสต็อกและคลังพัสดุโครงการ',
              'ประเมินและคัดเลือกคู่ค้าพันธมิตรที่มีคุณภาพ'
            ]
          },
          {
            id: 'accounting',
            name: 'ฝ่ายบัญชี - การเงิน',
            en: 'Accounting & Finance',
            icon: 'Calculator',
            image: '/images/about/accounting-finance-avatar.jpg',
            desc: 'บริหารบัญชี การเงิน งบประมาณ และการตรวจสอบตามมาตรฐาน',
            responsibilities: [
              'จัดทำบัญชีการเงินและรายงานภาษีตามมาตรฐาน',
              'บริหารจัดการกระแสเงินสดและงบประมาณโครงการ',
              'ประสานงานการตรวจสอบบัญชีกับหน่วยงานกำกับดูแล'
            ]
          }
        ]
      },
      {
        id: 'sales',
        title: 'รองกรรมการสายการขายและการตลาด',
        shortTitle: 'สายการขายและการตลาด',
        en: 'Deputy Managing Director - Sales & Marketing',
        color: '#0EA5E9',
        icon: 'TrendingUp',
        image: '/images/about/deputy-md-sales-marketing-avatar.jpg',
        desc: 'ขับเคลื่อนกลยุทธ์การตลาด การขยายฐานลูกค้าภาครัฐและเอกชน และสร้างความสัมพันธ์ระยะยาว',
        responsibilities: [
          'กำหนดกลยุทธ์การตลาดและการขยายฐานลูกค้าภาครัฐ-เอกชน',
          'กำกับดูแลการนำเสนอโซลูชันและประสานงานโครงการ',
          'ดูแลบริการหลังการขายและสร้างความพึงพอใจระยะยาว'
        ],
        departments: [
          {
            id: 'marketing',
            name: 'ฝ่ายการตลาด',
            en: 'Marketing Division',
            icon: 'Megaphone',
            image: '/images/about/marketing-avatar.jpg',
            desc: 'วางแผนกลยุทธ์การตลาด สื่อสารแบรนด์ และวิเคราะห์ตลาด',
            responsibilities: [
              'สื่อสารภาพลักษณ์แบรนด์โซลูชัน IGENCO',
              'วิเคราะห์แนวโน้มตลาดเทคโนโลยีและความต้องการของลูกค้า',
              'จัดทำสื่อประชาสัมพันธ์และจัดแสดงนิทรรศการเทคโนโลยี'
            ]
          },
          {
            id: 'sales-dept',
            name: 'ฝ่ายการขาย',
            en: 'Sales Division',
            icon: 'TrendingUp',
            image: '/images/about/sales-avatar.jpg',
            desc: 'ประสานงานลูกค้าภาครัฐ-เอกชน และนำเสนอโซลูชันซอฟต์แวร์',
            responsibilities: [
              'ดูแลความต้องการและให้คำปรึกษาแก่ลูกค้าภาครัฐและเอกชน',
              'จัดทำข้อเสนอโครงการและประสานงานการสาธิตระบบ',
              'ติดตามการส่งมอบผลงานและการตรวจรับงานอย่างราบรื่น'
            ]
          },
          {
            id: 'promotion',
            name: 'ฝ่ายส่งเสริมการขาย',
            en: 'Sales Promotion',
            icon: 'Award',
            image: '/images/about/sales-promotion-avatar.jpg',
            desc: 'จัดแคมเปญ ส่งเสริมการขาย และสร้างความสัมพันธ์ลูกค้าระยะยาว',
            responsibilities: [
              'วางแผนแพ็กเกจโซลูชันและสิทธิประโยชน์สำหรับลูกค้าองค์กร',
              'สำรวจความพึงพอใจและดูแลบริการหลังการขาย',
              'สร้างเครือข่ายพันธมิตรทางธุรกิจร่วมกับคู่ค้า'
            ]
          }
        ]
      },
      {
        id: 'tech',
        title: 'รองกรรมการสายสารสนเทศ',
        shortTitle: 'สายสารสนเทศ',
        en: 'Deputy Managing Director - Information Technology',
        color: '#8B5CF6',
        icon: 'Cpu',
        image: '',
        desc: 'ผู้นำด้านวิศวกรรมซอฟต์แวร์ การวิจัยและพัฒนาระบบ Web Application และโครงสร้างพื้นฐานไอที',
        responsibilities: [
          'กำกับดูแลวิศวกรรมซอฟต์แวร์และนวัตกรรมดิจิทัลขององค์กร',
          'ควบคุมมาตรฐาน ISO/IEC 29110 ในทุกกระบวนการพัฒนาซอฟต์แวร์',
          'วางโครงสร้างพื้นฐานระบบเครือข่ายและความปลอดภัยไซเบอร์'
        ],
        departments: [
          {
            id: 'biz-app',
            name: 'Business Application',
            en: 'ระบบงานธุรกิจระดับองค์กร',
            icon: 'Laptop',
            image: '/images/about/business-application-avatar.jpg',
            desc: 'วิจัยและพัฒนา Web Application สำเร็จรูปแบรนด์ IGENCO',
            responsibilities: [
              'ออกแบบและพัฒนาซอฟต์แวร์ e-Office และ ERP เฉพาะองค์กร',
              'พัฒนาระบบ i-SMARTSOFT, I-SERFF และ EFMS',
              'ควบคุมกระบวนการวิศวกรรมซอฟต์แวร์ตามมาตรฐาน ISO/IEC 29110'
            ]
          },
          {
            id: 'inno-app',
            name: 'Innovation Application',
            en: 'นวัตกรรมซอฟต์แวร์ประยุกต์',
            icon: 'Layers',
            image: '/images/about/innovation-application-avatar.jpg',
            desc: 'สร้างสรรค์นวัตกรรมระบบงานใหม่ ๆ เพื่อตอบโจทย์ยุคดิจิทัล',
            responsibilities: [
              'วิจัยเทคโนโลยี AI, Automation และ Cloud Application',
              'พัฒนาต้นแบบโซลูชันนวัตกรรมใหม่ (Proof of Concept)',
              'ทดสอบและปรับปรุงประสิทธิภาพระบบเพื่อรองรับการขยายตัว'
            ]
          },
          {
            id: 'net-mkt',
            name: 'Internet Marketing',
            en: 'การตลาดดิจิทัลและออนไลน์',
            icon: 'Network',
            image: '/images/about/internet-marketing-avatar.jpg',
            desc: 'บริหารช่องทางออนไลน์ การเชื่อมต่อ และบริการดิจิทัล',
            responsibilities: [
              'บริหารจัดการแพลตฟอร์มออนไลน์และเว็บไซต์ขององค์กร',
              'ดูแลระบบการเชื่อมต่อข้อมูลและบริการดิจิทัลสาธารณะ',
              'วิเคราะห์ข้อมูลการเข้าชมและประสบการณ์ผู้ใช้งาน (UX/UI)'
            ]
          },
          {
            id: 'hardware-sec',
            name: 'Hardware & Surveillance',
            en: 'ฮาร์ดแวร์และความปลอดภัย',
            icon: 'Server',
            image: '/images/about/hardware-surveillance-avatar.jpg',
            desc: 'ดูแลระบบโครงสร้างพื้นฐาน แม่ข่าย และอุปกรณ์ความปลอดภัย',
            responsibilities: [
              'วางระบบคอมพิวเตอร์แม่ข่าย (Server) และระบบเครือข่ายความปลอดภัยสูง',
              'ดูแลระบบกล้องวงจรปิด ระบบความปลอดภัยทางกายภาพ และ Cloud Data Center',
              'เฝ้าระวังความเสี่ยงทางไซเบอร์และการสำรองข้อมูลตามมาตรฐาน'
            ]
          }
        ]
      }
    ],
    translations: []
  }
}

function normalizeStringArray(raw: unknown, fallback: string[]): string[] {
  if (!Array.isArray(raw)) return [...fallback]
  return raw.map(item => (typeof item === 'string' ? item.trim() : '')).filter(Boolean)
}

function normalizeDepartment(raw: any, index: number): OrgDepartmentNode {
  return {
    id: typeof raw?.id === 'string' && raw.id.trim() ? raw.id.trim() : `dept-${index + 1}`,
    name: typeof raw?.name === 'string' ? raw.name : '',
    en: typeof raw?.en === 'string' ? raw.en : '',
    icon: typeof raw?.icon === 'string' && raw.icon ? (raw.icon as OrgIconKey) : 'Users',
    image: typeof raw?.image === 'string' ? raw.image : '',
    desc: typeof raw?.desc === 'string' ? raw.desc : '',
    responsibilities: normalizeStringArray(raw?.responsibilities, [])
  }
}

function normalizeDivision(raw: any, index: number): OrgDivisionNode {
  const departments = Array.isArray(raw?.departments)
    ? raw.departments.map((dept: any, deptIdx: number) => normalizeDepartment(dept, deptIdx))
    : []
  return {
    id: typeof raw?.id === 'string' && raw.id.trim() ? raw.id.trim() : `div-${index + 1}`,
    title: typeof raw?.title === 'string' ? raw.title : '',
    shortTitle: typeof raw?.shortTitle === 'string' ? raw.shortTitle : '',
    en: typeof raw?.en === 'string' ? raw.en : '',
    color: typeof raw?.color === 'string' && raw.color ? raw.color : '#00C864',
    icon: typeof raw?.icon === 'string' && raw.icon ? (raw.icon as OrgIconKey) : 'Briefcase',
    image: typeof raw?.image === 'string' ? raw.image : '',
    desc: typeof raw?.desc === 'string' ? raw.desc : '',
    responsibilities: normalizeStringArray(raw?.responsibilities, []),
    departments
  }
}

export function mergeOrganizationPage(raw: unknown): OrganizationPageContent {
  const defaults = defaultOrganizationPage()
  if (!raw || typeof raw !== 'object') return defaults
  const input = raw as Record<string, any>
  const ceoRaw = input.ceo && typeof input.ceo === 'object' ? input.ceo : {}
  const divisions = Array.isArray(input.divisions)
    ? input.divisions.map((div: any, idx: number) => normalizeDivision(div, idx))
    : defaults.divisions

  return {
    heroTitle: typeof input.heroTitle === 'string' && input.heroTitle.trim() ? input.heroTitle : defaults.heroTitle,
    heroAccent: typeof input.heroAccent === 'string' && input.heroAccent.trim() ? input.heroAccent : defaults.heroAccent,
    heroLead: typeof input.heroLead === 'string' && input.heroLead.trim() ? input.heroLead : defaults.heroLead,
    ceo: {
      id: typeof ceoRaw.id === 'string' && ceoRaw.id.trim() ? ceoRaw.id : defaults.ceo.id,
      title: typeof ceoRaw.title === 'string' && ceoRaw.title.trim() ? ceoRaw.title : defaults.ceo.title,
      en: typeof ceoRaw.en === 'string' ? ceoRaw.en : defaults.ceo.en,
      badge: typeof ceoRaw.badge === 'string' ? ceoRaw.badge : defaults.ceo.badge,
      icon: typeof ceoRaw.icon === 'string' && ceoRaw.icon ? (ceoRaw.icon as OrgIconKey) : defaults.ceo.icon,
      image: typeof ceoRaw.image === 'string' ? ceoRaw.image : defaults.ceo.image,
      desc: typeof ceoRaw.desc === 'string' ? ceoRaw.desc : defaults.ceo.desc,
      responsibilities:
        Array.isArray(ceoRaw.responsibilities)
          ? normalizeStringArray(ceoRaw.responsibilities, [])
          : defaults.ceo.responsibilities
    },
    divisions,
    translations: readContentTranslations(input.translations)
  }
}
