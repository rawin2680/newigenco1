import type { Chip, Department, IconCard, ModelTier } from '~/types/content'

/* Hero ------------------------------------------------------------------ */
export const hero = {
  badge: 'AI ระดับ ENTERPRISE สำหรับองค์กรที่ต้องการความปลอดภัยและควบคุมข้อมูลได้เอง',
  titleLine1: 'AI Platform ที่องค์กรไว้วางใจ',
  titleLine2: 'ควบคุมข้อมูลได้ 100%',
  titleLine3: 'ไม่รั่วไหลสู่ภายนอก',
  lead: 'ติดตั้ง Private AI เป็น Infrastructure ขององค์กรคุณ — ข้อมูลไม่ออกนอกระบบ รองรับ RAG, Private GPT และ AI Model กว่า 300 ตัวผ่าน Gateway เดียว พร้อม deployment แบบ Cloud, Hybrid หรือ On-Premise ตามนโยบาย IT ขององค์กร',
  cta: { label: 'Demo ฟรี ปรึกษาเลย', to: '/contact' },
  chips: <Chip[]>[
    { icon: 'lock', label: 'PDPA Compliant.' },
    { icon: 'server', label: 'On-Premise Available.' },
    { icon: 'shield', label: 'Enterprise SLA.' },
  ],
  preview: {
    title: 'ผู้ช่วย AI ขององค์กรคุณ',
    subtitle: 'ทำงานบนข้อมูลขององค์กรเอง',
    placeholder: 'วันนี้ให้ช่วยอะไรดีครับ',
    suggestedLabel: 'ตัวอย่างคำถาม',
    suggestions: [
      { title: 'สรุปนโยบายภายในให้หน่อย', detail: 'ให้พนักงานใหม่อ่านเข้าใจง่าย' },
      { title: 'ขั้นตอนขออนุมัติจัดซื้อทำอย่างไร', detail: 'พร้อมแนบเอกสารที่ต้องใช้' },
    ],
  },
}

/* THE SOLUTION ---------------------------------------------------------- */
export const solution = {
  eyebrow: 'THE SOLUTION',
  title: 'IGEN Platform AI แก้ปัญหาอะไรให้องค์กรคุณ',
  lead: 'แพลตฟอร์ม AI ที่ติดตั้งบนระบบขององค์กร เปลี่ยนคลังความรู้ภายในให้เป็นผู้ช่วยอัจฉริยะ โดยข้อมูลไม่ออกนอกองค์กร',
  cards: <IconCard[]>[
    {
      icon: 'chat',
      title: 'Private GPT สำหรับองค์กร',
      description:
        'AI Assistant ที่ทำงานบนข้อมูลภายในองค์กร 100% ไม่ส่งข้อมูลออกสู่ระบบภายนอก ตามมาตรฐานความปลอดภัยระดับ Enterprise',
    },
    {
      icon: 'layers',
      title: 'Knowledge Base + Tools',
      description:
        'เชื่อมต่อเอกสารขององค์กรได้ไม่จำกัด (PDF, Word, TXT) และผสานเครื่องมือภายนอก เพื่อให้ AI ตอบจากข้อมูลจริงขององค์กรได้อย่างแม่นยำและตรวจสอบที่มาได้',
    },
    {
      icon: 'graph',
      title: '300+ AI Models',
      description:
        'Multi-Model Gateway บน LiteLLM เลือกใช้โมเดลได้อิสระ ทั้งโมเดลบนคลาวด์และ Open-source ที่รันภายในองค์กร ไม่ผูกขาดกับผู้ให้บริการรายใดรายหนึ่ง',
    },
    {
      icon: 'lock',
      title: 'Enterprise Security',
      description:
        'จัดการสิทธิ์ระดับ User / Team พร้อม Audit Log ครบทุกการใช้งาน และกำหนด Policy การเข้าถึงข้อมูลได้ตามนโยบายขององค์กร',
    },
  ],
}

/* Core Features --------------------------------------------------------- */
export const coreFeatures = {
  title: 'Core Features',
  lead: 'ฟีเจอร์ครบครันสำหรับองค์กร พร้อมใช้งานทันที ไม่ต้องพัฒนาเพิ่ม ลดภาระทีม IT',
  items: <IconCard[]>[
    {
      icon: 'chat',
      title: 'AI Chat ภายในองค์กร',
      description: 'ผู้ช่วย AI สำหรับพนักงาน ใช้งานง่ายคุ้นเคยเหมือนแชตทั่วไป แต่ตอบจากข้อมูลภายในองค์กรของคุณ',
    },
    {
      icon: 'document',
      title: 'Document Intelligence',
      description: 'วิเคราะห์และดึงข้อมูลจากเอกสารปริมาณมากได้อย่างแม่นยำ รองรับ PDF, Word และไฟล์เอกสารหลากหลายรูปแบบ',
    },
    {
      icon: 'search',
      title: 'RAG Search & Answering',
      description: 'ค้นหาและตอบคำถามพร้อมอ้างอิงแหล่งที่มา (Citation) ตรวจสอบได้ว่าคำตอบมาจากเอกสารใด ลดความเสี่ยงข้อมูลผิดพลาด',
    },
    {
      icon: 'layers',
      title: 'Knowledge Base Management',
      description: 'อัปโหลดและจัดการคลังความรู้ขององค์กร พร้อมระบบ Indexing อัตโนมัติ อัปเดตข้อมูลได้ทันทีโดยไม่ต้องเทรนโมเดลใหม่',
    },
    {
      icon: 'academy',
      title: 'Custom AI Assistant',
      description: 'สร้างผู้ช่วย AI เฉพาะแผนกได้ไม่จำกัด เช่น บอท HR, บอท Sales, บอท IT พร้อมปรับแต่ง Prompt และบทบาทเฉพาะตัว',
    },
    {
      icon: 'graph',
      title: 'Multi-Model AI Gateway',
      description: 'สลับใช้โมเดล AI ได้ตามความเหมาะสมของแต่ละงาน ภายในแพลตฟอร์มเดียว ไม่ผูกขาดกับผู้ให้บริการรายใด',
    },
    {
      icon: 'lock',
      title: 'Security & Access Control',
      description: 'รองรับ SSO และการจัดสิทธิ์แบบ Role-based บังคับถึงระดับผู้ใช้ พร้อม Audit Log ครบทุกการเรียกใช้',
    },
    {
      icon: 'chart',
      title: 'Admin Dashboard',
      description: 'แดชบอร์ดภาพรวมการใช้งานทั้งองค์กร ติดตามปริมาณ Token ต้นทุน และพฤติกรรมการใช้งานรายแผนก',
    },
  ],
}

/* Use case switcher ----------------------------------------------------- */
export const departments = {
  title: 'เพิ่มประสิทธิภาพการทำงานในทุกแผนก',
  lead: 'AI ตัวเดียวปรับเปลี่ยนตามบริบทของแต่ละแผนก จัดการความรู้ได้อย่างไร้รอยต่อ',
  promptLabel: 'USER PROMPT EXAMPLE',
  actionLabel: 'AI ACTION',
  items: <Department[]>[
    {
      key: 'hr',
      label: 'HR',
      icon: 'users',
      title: 'HR Use Case',
      prompt: '"สรุปนโยบายการลาพักร้อนให้พนักงานใหม่เข้าใจง่าย"',
      answer: 'อธิบายขั้นตอน สิทธิ์การลา และแนบลิงก์ไปยัง HR Portal อัตโนมัติ',
    },
    {
      key: 'sales',
      label: 'Sales',
      icon: 'briefcase',
      title: 'Sales Use Case',
      prompt: '"ลูกค้ารายนี้เคยคุยเรื่องอะไรไว้บ้าง และเสนอราคาไปเท่าไหร่"',
      answer: 'สรุปประวัติการติดต่อและใบเสนอราคาที่เกี่ยวข้อง พร้อมลิงก์เอกสารต้นทาง',
    },
    {
      key: 'operation',
      label: 'Operation',
      icon: 'settings',
      title: 'Operation Use Case',
      prompt: '"ขั้นตอนขออนุมัติจัดซื้อเกินวงเงินต้องทำอย่างไร"',
      answer: 'ไล่ขั้นตอนตาม SOP พร้อมระบุผู้อนุมัติแต่ละชั้นและแบบฟอร์มที่ต้องใช้',
    },
    {
      key: 'legal',
      label: 'Legal',
      icon: 'scale',
      title: 'Legal Use Case',
      prompt: '"สัญญาฉบับนี้มีเงื่อนไขต่ออายุและค่าปรับอย่างไร"',
      answer: 'สรุปเงื่อนไขสำคัญและวันครบกำหนด พร้อมชี้ข้อสัญญาที่เป็นที่มาของคำตอบ',
    },
    {
      key: 'it',
      label: 'IT Helpdesk',
      icon: 'monitor',
      title: 'IT Helpdesk Use Case',
      prompt: '"ขอสิทธิ์เข้าใช้ระบบภายในต้องทำอย่างไร"',
      answer: 'อธิบายขั้นตอนตามคู่มือ พร้อมแนบแบบฟอร์มและระบุผู้อนุมัติ',
    },
    {
      key: 'support',
      label: 'Support',
      icon: 'headset',
      title: 'Support Use Case',
      prompt: '"ลูกค้าถามเรื่องเงื่อนไขการรับประกัน ตอบอย่างไรให้ถูกต้อง"',
      answer: 'ตอบจากคลังความรู้ผลิตภัณฑ์ พร้อมอ้างอิงหน้าคู่มือที่เป็นที่มา',
    },
    {
      key: 'management',
      label: 'Management',
      icon: 'trending',
      title: 'Management Use Case',
      prompt: '"สรุปภาพรวมการใช้งาน AI ของแต่ละแผนกเดือนนี้"',
      answer: 'สรุปปริมาณการใช้งานและต้นทุนรายแผนก พร้อมชี้จุดที่ใช้งานเติบโตเร็ว',
    },
  ],
}

/* Multi-Model Gateway --------------------------------------------------- */
export const modes = {
  title: 'เลือก AI Model ให้เหมาะกับแต่ละงาน ลดต้นทุน ไม่ผูกขาดกับ Provider รายเดียว',
  lead: 'ให้องค์กรมีอิสระในการเลือกใช้ AI สลับโมเดลได้ทันทีตามลักษณะงาน ทั้งงานด้านภาษา การวิเคราะห์เชิงลึก และการควบคุมต้นทุนได้อย่างแม่นยำ',
  tiers: <ModelTier[]>[
    {
      icon: 'rocket',
      title: 'Fast & Economy',
      description: 'สำหรับงานตอบคำถามทั่วไปที่ต้องการความเร็วและต้นทุนต่อครั้งต่ำ',
    },
    {
      icon: 'code',
      title: 'Reasoning & Coding',
      description: 'สำหรับงานวิเคราะห์และตรรกะซับซ้อน เช่น สรุปสัญญา หรืองานเขียนโค้ด',
    },
    {
      icon: 'server',
      title: 'Local / On-Prem Models',
      description: 'สำหรับข้อมูลความลับสูงสุด รันโมเดล Open-source ภายใน Server ขององค์กร',
    },
    {
      icon: 'sparkle',
      title: 'Specialized Models',
      description: 'โมเดลเฉพาะทาง เช่น งานอ่านเอกสารภาษาไทย งานฝังเวกเตอร์ และงานแปลง Speech',
    },
  ],
  panel: {
    title: 'Model Routing',
    rows: ['เลือกโมเดลที่ดีที่สุดอัตโนมัติ', 'สำรองอัตโนมัติเมื่อโมเดลหลักไม่พร้อม', 'คุมต้นทุนและประสิทธิภาพได้'],
    badges: [
      { name: 'Cloud', note: 'Smart', tone: 'default' as const },
      { name: 'Local', note: 'Private', tone: 'accent' as const },
      { name: 'Hybrid', note: 'Balanced', tone: 'muted' as const },
    ],
  },
}

/* Closing CTA ----------------------------------------------------------- */
export const closingCta = {
  lines: ['เริ่มสร้าง AI ภายในองค์กรของคุณกับ', 'IGEN Platform AI วันนี้', 'ปลอดภัย ควบคุมได้ พร้อมใช้งานจริง'],
  trustLine: 'PDPA Compliant | On-Premise Available | Enterprise SLA',
  cta: { label: 'นัดปรึกษาผู้เชี่ยวชาญฟรี', to: '/contact' },
}
