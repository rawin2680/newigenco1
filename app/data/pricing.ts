import type { CompareRow, DeployOption, Plan } from '~/types/content'

export const pricing = {
  title: 'Packages & Plans',
  lead: 'เลือกแผนบริการที่เหมาะสมกับขนาดและนโยบายความปลอดภัยขององค์กรคุณ โดยทีมวิศวกรผู้เชี่ยวชาญพร้อมให้คำปรึกษา',
  note: 'ราคาคิดตามขนาดองค์กร ปริมาณการใช้งาน และรูปแบบการติดตั้ง — ปรึกษาฟรีก่อนตัดสินใจ',
  cta: { label: 'ขอใบเสนอราคา หรือ ปรึกษาฟรี', to: '/contact' },

  plans: <Plan[]>[
    {
      name: 'Starter',
      description: 'เหมาะสำหรับทีมขนาดเล็ก ทดลองใช้งาน RAG',
      features: [
        'AI Chat Assistant',
        'Knowledge Base 1 ชุด',
        'จัดการผู้ใช้ได้สูงสุด 10 คน',
        'Cloud Deployment',
        'Standard Support',
      ],
    },
    {
      name: 'Business',
      description: 'เหมาะสำหรับบริษัทที่ต้องการจัดการหลายแผนก',
      features: [
        'Knowledge Base หลายชุด',
        'จัดสิทธิ์แบบทีม (Team-based Permissions)',
        'Document Intelligence ขั้นสูง',
        'ผู้ใช้ไม่จำกัด (คิดตามผู้ใช้งานจริง)',
        'Custom AI Agent',
      ],
      featured: true,
    },
    {
      name: 'Enterprise',
      description: 'จัดการข้อมูลระดับบริษัท เชื่อมต่อระบบซับซ้อน',
      features: [
        'ครบทุกฟีเจอร์ในแผน Business',
        'เชื่อมต่อ Custom API และ SSO',
        'DLP และ Security Policy ขั้นสูง',
        'Hybrid / Private Cloud Deployment',
        'SLA ระดับ Premium 24/7',
      ],
    },
    {
      name: 'On-Premise',
      description: 'สำหรับหน่วยงานรัฐและธนาคารที่ห้ามเชื่อมอินเทอร์เน็ต',
      features: [
        'ติดตั้งแบบ Air-gapped',
        'เชื่อมต่อ Local LLM (Ollama)',
        'ข้อมูลเป็นขององค์กร 100%',
        'ให้คำปรึกษาการจัดสเปกเครื่อง',
        'ทีม Implementation เฉพาะโครงการ',
      ],
    },
  ],

  compareTitle: 'ทำไมต้อง IGEN Platform AI',
  compareLead: 'เปรียบเทียบความแตกต่างระหว่าง IGEN Platform AI กับ AI Chat ทั่วไปในท้องตลาด',
  compareCols: { ours: 'IGEN Platform AI', theirs: 'AI Chat ทั่วไป' },
  compare: <CompareRow[]>[
    { label: 'ตอบคำถามอิงจากไฟล์ข้อมูลขององค์กร', ours: true, theirs: false },
    { label: 'ป้องกันข้อมูลความลับรั่วไหลออกนอกองค์กร', ours: true, theirs: false },
    { label: 'มีระบบจัดการสิทธิ์ (Role-based Access)', ours: true, theirs: false },
    { label: 'แสดงแหล่งที่มาของข้อมูล (Citation)', ours: true, theirs: false },
    { label: 'Dashboard สรุปการใช้งานของพนักงาน', ours: true, theirs: false },
    { label: 'สลับ AI Model ได้หลายค่ายผ่าน Gateway เดียว', ours: true, theirs: false },
    { label: 'ติดตั้งใน Private Cloud / On-Premise ได้', ours: true, theirs: false },
    { label: 'มี Audit Log ครบทุกการเรียกใช้', ours: true, theirs: false },
  ],

  deployEyebrow: 'Deployment Options',
  deployTitle: 'ติดตั้งได้ตามนโยบายองค์กรของคุณ',
  deployLead: 'ยืดหยุ่นสูงสุด ตอบโจทย์ทั้งองค์กรที่ต้องการเริ่มใช้งานรวดเร็ว และองค์กรที่ต้องการความเป็นส่วนตัวของข้อมูลระดับสูงสุด',
  deployOptions: <DeployOption[]>[
    {
      icon: 'cloud',
      title: 'Cloud SaaS',
      description: 'ระบบพร้อมใช้งานทันทีบนคลาวด์ของเรา อัปเดตอัตโนมัติ เหมาะสำหรับองค์กรทั่วไป',
      tagline: 'เริ่มต้นได้เร็วที่สุด',
    },
    {
      icon: 'hybrid',
      title: 'Hybrid Cloud',
      description: 'รัน Application บนคลาวด์ แต่เก็บ Knowledge Base ไว้บน Storage ภายในองค์กร',
      tagline: 'สมดุลระหว่างความสะดวกและความปลอดภัย',
    },
    {
      icon: 'server',
      title: 'Private Cloud / VPC',
      description: 'ติดตั้งในเครือข่าย VPC หรือ Private Cloud ของคุณ ไม่วิ่งออกอินเทอร์เน็ตสาธารณะ',
      tagline: 'สำหรับองค์กรที่ต้องการความเป็นส่วนตัวสูง',
    },
    {
      icon: 'lock',
      title: 'On-Premise (Air-gapped)',
      description: 'ติดตั้งใน Server ขององค์กร 100% รวมถึงการรัน Local AI Model เหมาะสำหรับธนาคารและหน่วยงานรัฐ',
      tagline: 'ความปลอดภัยสูงสุด',
    },
  ],
}
