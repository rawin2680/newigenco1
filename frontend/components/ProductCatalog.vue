<script setup lang="ts">
import { ref } from 'vue'
import {
  ArrowUpRight,
  Box,
  Info,
  X,
  CheckCircle2,
  Cpu,
  ShieldCheck,
  Zap,
  Sparkles,
  Clock,
  Users,
  Smartphone,
  Building2,
  Store,
  ChevronLeft,
  ChevronRight
} from 'lucide-vue-next'
import { useTheme } from '~/composables/useTheme'
import { useStrapiContent } from '~/composables/useStrapiContent'
import { productPath } from '~/shared/productBlocks'
import { useStablePublishedData } from '~/composables/useStablePublishedData'

const { showToast } = useTheme()
const { getProducts } = useStrapiContent()

const categories = ['ทั้งหมด', 'Enterprise Software', 'Service Development', 'E-Commerce']
const inquiryButtonThemes: Record<string, string> = {
  '/products/regist-ai': 'bg-purple-700 text-white',
  '/products/hr-ai': 'bg-green-700 text-white',
  '/products/igenq': 'bg-blue-600 text-white',
  '/products/i-finsoft': 'bg-red-700 text-white',
  '/products/i-smartsoft': 'bg-yellow-400 text-[#422006]',
  '/products/i-smartflow': 'bg-gray-700 text-white',
  '/products/software-ondemand': 'bg-cyan-700 text-white',
  '/products/outsource-service': 'bg-indigo-700 text-white',
  '/products/imme-application': 'bg-orange-700 text-white',
  '/products/i-realestate': 'bg-teal-700 text-white',
  '/products/ipos': 'bg-pink-700 text-white'
}

export interface ProductItem {
  id: number
  title: string
  category: string
  desc: string
  detailedDesc: string
  price: string
  tags: string[]
  specs: { label: string; value: string }[]
  image: string
  accentColor: string
  glowColor: string
  icon: string
  link?: string
}

const finsoftProduct: ProductItem = {
  id: 9,
  title: 'i-FINSOFT – ERP',
  category: 'Enterprise Software',
  desc: 'โปรแกรมบริหารทรัพยากรองค์กรสำหรับหน่วยงานราชการและเอกชน ครอบคลุมงบประมาณ บัญชี พัสดุ บุคลากร และเงินเดือน',
  detailedDesc: 'ระบบงานสามารถทำงานแยกกันหรือเชื่อมโยงข้อมูลเพื่อจัดทำรายงานและสนับสนุนการวางแผนของผู้บริหาร',
  price: 'นัดสาธิตระบบ',
  tags: ['ERP', 'งบประมาณ', 'บัญชี', 'พัสดุ'],
  specs: [
    { label: 'งบประมาณ', value: 'วางแผนงบประมาณแบบมุ่งเน้นผลงาน' },
    { label: 'บัญชี', value: 'บัญชีการเงินและบัญชีต้นทุน' },
    { label: 'พัสดุ', value: 'จัดซื้อจัดจ้างและทะเบียนครุภัณฑ์' },
    { label: 'บุคลากร', value: 'บริหารงานบุคคลและเงินเดือน' }
  ],
  image: '/images/products/i-finsoft-logo.png',
  accentColor: '#B91C1C',
  glowColor: 'rgba(185, 28, 28, 0.25)',
  icon: 'Building2',
  link: '/products/i-finsoft'
}

const products: ProductItem[] = [
  {
    id: 1,
    title: 'Regist.ai (ระบบบริหารการลงทะเบียนอัจฉริยะ)',
    category: 'Enterprise Software',
    desc: 'ระบบบริหารการลงทะเบียนและจัดการคิวอัจฉริยะ ตอบโจทย์งานสัมมนา ฝึกอบรม โรงพยาบาล และร้านอาหาร ทั้ง Online / Offline',
    detailedDesc: 'ระบบบริหารการลงทะเบียนอัจฉริยะ Regist.ai "ตอบโจทย์ทุกการลงทะเบียน" ช่วยอำนวยความสะดวกในการจัดงานสัมมนา ฝึกอบรม และเผยแพร่ความรู้ เปิดรับลงทะเบียนทั้ง Online / Offline พร้อมเชื่อมต่อฐานข้อมูลร่วมกับ Joomla และ WordPress ได้อย่างไร้รอยต่อ มาพร้อมระบบ i-Queue สำหรับบริหารจัดการคิวงานบริการแบบ New Normal ทั้งงานฉีดวัคซีนและร้านอาหาร',
    price: 'ติดตั้งพร้อมใช้ใน 1 สัปดาห์',
    tags: ['Online / Offline', 'i-Queue System', 'Joomla / WP Ready', 'PDPA Ready'],
    specs: [
      { label: 'การรองรับระบบ', value: 'Web-based (Online & Offline) & Responsive' },
      { label: 'การเชื่อมต่อ CMS', value: 'Joomla, WordPress, Google Forms, REST API' },
      { label: 'ระบบบริหารคิว', value: 'i-Queue หลายช่องบริการ & Restaurant Flow' },
      { label: 'มาตรฐานความปลอดภัย', value: 'PDPA Compliant / QR Code E-Ticket' }
    ],
    image: '/images/products/regist-ai-banner.png',
    accentColor: '#9333EA',
    glowColor: 'rgba(147, 51, 234, 0.25)',
    icon: 'Box',
    link: '/products/regist-ai'
  },
  {
    id: 2,
    title: 'HR.ai (ระบบบริหารทรัพยากรมนุษย์อัจฉริยะ)',
    category: 'Enterprise Software',
    desc: 'ระบบบริหารทรัพยากรมนุษย์อัจฉริยะ ตอบโจทย์ทุกงานบริหารคน ครอบคลุมการทำงานสำหรับ HRM, HRD และ OD รางวัล The Winner OIIO 2019',
    detailedDesc: 'HR.ai (Human Resource Artificial Intelligence) ระบบบริหารงานบุคคลอัจฉริยะครบวงจร ครอบคลุม EIS, HRM, HRD และ OD พัฒนาบน Web-Based Technology และ Hybrid Mobile App รองรับการสั่งการด้วยเสียง (Voice AI) ระบบจดจำใบหน้า (Face ID) และการประมวลผลข้อมูลองค์กรขนาดใหญ่ เชื่อมต่อ RDBMS Oracle และ Active Directory ได้รับรางวัลชนะเลิศ The Winner ในงาน OIIO Thailand Techland 2019',
    price: 'แพ็กเกจองค์กร Cloud & On-Premises',
    tags: ['The Winner OIIO', 'HRM / HRD / OD', 'AI Voice & Face ID', 'SSO / Oracle Ready'],
    specs: [
      { label: 'ขอบเขตระบบ', value: '4 ระบบหลัก (EIS, HRM, HRD, OD)' },
      { label: 'นวัตกรรม AI', value: 'Two-way Voice Command & Face Recognition' },
      { label: 'ฐานข้อมูล & ความปลอดภัย', value: 'Oracle RDBMS, SSL, Single Sign-on (AD)' },
      { label: 'การันตีคุณภาพ', value: 'The Winner OIIO 2019 & ISO/IEC 29110' }
    ],
    image: '/images/products/hr-ai-office-banner.jpg',
    accentColor: '#15803D',
    glowColor: 'rgba(21, 128, 61, 0.25)',
    icon: 'Users',
    link: '/products/hr-ai'
  },
  {
    id: 3,
    title: 'iGenQ (ระบบบริหารคิวอัจฉริยะ)',
    category: 'Enterprise Software',
    desc: 'ระบบจัดการคิวแบบ New Normal แจ้งเตือนผ่าน LINE ไม่ต้องยืนรอ มีหนังสือรับรองผลงานจากศาลากลางจันทบุรี ซอฟต์แวร์คนไทย 100%',
    detailedDesc: 'iGenQ ระบบบริหารคิวอัจฉริยะแบบ New Normal สแกน QR Code รับบัตรคิวอิเล็กทรอนิกส์ (e-Ticket) ทันทีบนสมาร์ทโฟน มีระบบแจ้งเตือนผ่าน LINE Notify เมื่อถึงคิว ไม่ต้องยืนรอคิวหน้าร้าน ช่วยลดความเสี่ยงจากการสัมผัสหน้าจอตู้คีออส ลดต้นทุน Hardware ออกเสียงเรียกคิวผ่าน Bluetooth, Smart Phone, Tablet หรือ Android TV มีหนังสือรับรองผลงานจากศาลากลางจังหวัดจันทบุรี และหนังสือรับรองผลงานลิขสิทธิ์ ซอฟต์แวร์คนไทย 100%',
    price: 'แพ็กเกจ Cloud รายเดือน & รายปี',
    tags: ['New Normal Queue', 'หนังสือรับรองผลงาน', 'LINE Notify', 'ลิขสิทธิ์แท้ 100%'],
    specs: [
      { label: 'การเข้าใช้งาน', value: 'สแกน QR Code บนมือถือ (ไม่ต้องติดตั้ง App)' },
      { label: 'ระบบแจ้งเตือน', value: 'LINE Notify Alert อัตโนมัติเมื่อถึงคิว' },
      { label: 'การออกเสียงเรียก', value: 'รองรับ Android TV, Tablet, ลำโพง Bluetooth' },
      { label: 'รับรองผลงานและลิขสิทธิ์', value: 'หนังสือรับรองผลงานภาครัฐ (ศาลากลางจันทบุรี) & ลิขสิทธิ์แท้ 100%' }
    ],
    image: '/images/products/igenq-poster-1.jpg',
    accentColor: '#2563EB',
    glowColor: 'rgba(37, 99, 235, 0.25)',
    icon: 'Clock',
    link: '/products/igenq'
  },
  finsoftProduct,
  {
    id: 10,
    title: 'i-SmartSoft',
    category: 'Enterprise Software',
    desc: 'โปรแกรมระบบบริหารสำนักงานอิเล็กทรอนิกส์ (e-Office)',
    detailedDesc: 'จัดการเอกสารและงานสำนักงานผ่านเว็บ รองรับการทำงานภาษาไทยและภาษาอังกฤษ',
    price: 'นัดสาธิตระบบ',
    tags: ['e-Office', 'จัดการเอกสาร'],
    specs: [],
    image: '/images/products/i-smartsoft-mascot.png',
    accentColor: '#CA8A04',
    glowColor: 'rgba(202, 138, 4, 0.25)',
    icon: 'Building2',
    link: '/products/i-smartsoft'
  },
  {
    id: 11,
    title: 'i-SmartFlow',
    category: 'Enterprise Software',
    desc: 'เครื่องมือสำหรับออกแบบกระบวนการและกำหนดเส้นทางการทำงาน (Workflow)',
    detailedDesc: 'กำหนดขั้นตอนและเส้นทางการทำงานให้สอดคล้องกับกระบวนการขององค์กร',
    price: 'นัดสาธิตระบบ',
    tags: ['Workflow'],
    specs: [],
    image: '/images/products/i-smartflow-logo.png',
    accentColor: '#4B5563',
    glowColor: 'rgba(75, 85, 99, 0.25)',
    icon: 'Cpu',
    link: '/products/i-smartflow'
  },
  {
    id: 4,
    title: 'Software OnDemand (บริการพัฒนาซอฟต์แวร์ตามสั่ง)',
    category: 'Service Development',
    desc: 'บริการออกแบบและพัฒนาซอฟต์แวร์ตามความต้องการเฉพาะขององค์กร พัฒนาระบบให้ตอบโจทย์กระบวนการทำงานจริง รองรับ Web, Mobile และ Cloud',
    detailedDesc: 'บริการพัฒนาซอฟต์แวร์แบบครบวงจร (Turnkey Custom Software Development) โดยทีมวิศวกรซอฟต์แวร์มืออาชีพของ บริษัท ไอเจนโก้ จำกัด ที่มีประสบการณ์กว่า 12 ปี วิเคราะห์กระบวนการทำงาน ออกแบบสถาปัตยกรรมระบบที่ปลอดภัยและขยายตัวได้ง่ายตามมาตรฐาน ISO/IEC 29110 พร้อมส่งมอบระบบที่ตรงตามโจทย์ธุรกิจ',
    price: 'ปรึกษาและประเมินโครงการ',
    tags: ['Custom Software', 'Web & Mobile', 'Cloud Architecture', 'ISO/IEC 29110'],
    specs: [
      { label: 'รูปแบบการพัฒนา', value: 'Tailor-Made ตามความต้องการและ Workflow องค์กร' },
      { label: 'สถาปัตยกรรมระบบ', value: 'Cloud-Native, Microservices หรือ Monolith Secure' },
      { label: 'แพลตฟอร์มที่รองรับ', value: 'Web Application, Mobile App (iOS/Android), API Gateway' },
      { label: 'มาตรฐานคุณภาพ', value: 'ควบคุมคุณภาพตามมาตรฐานสากล ISO/IEC 29110' }
    ],
    image: '/images/products/software-ondemand.svg',
    accentColor: '#0E7490',
    glowColor: 'rgba(14, 116, 144, 0.25)',
    icon: 'Cpu',
    link: '/products/software-ondemand'
  },
  {
    id: 5,
    title: 'OutSource Service (บริการจัดหาทีมงานไอที)',
    category: 'Service Development',
    desc: 'บริการจัดส่งโปรแกรมเมอร์และทีมผู้เชี่ยวชาญด้าน IT เข้าปฏิบัติงานร่วมกับองค์กร ทั้งแบบ On-Site และ Remote Dedicated Team',
    detailedDesc: 'เพิ่มศักยภาพและเร่งสปีดโครงการเทคโนโลยีขององค์กรอย่างไร้รอยต่อ IGENCO มีบริการจัดหาบุคลากรไอทีคุณภาพสูง อาทิ Frontend/Backend Developers, Mobile Engineers, System Analysts, QA Testers และ Project Managers เข้าเสริมทัพทีมงานของท่านได้ทันที พร้อม Technical Lead คอยกำกับดูแลคุณภาพงานอย่างต่อเนื่อง',
    price: 'รายเดือนตามขนาดทีม (Dedicated Service)',
    tags: ['IT Outsourcing', 'Dedicated Team', 'On-Site & Remote', 'Senior Engineers'],
    specs: [
      { label: 'บุคลากรที่ให้บริการ', value: 'Full-Stack Developers, Mobile, QA, SA, Data, PM' },
      { label: 'รูปแบบการปฏิบัติงาน', value: 'On-Site ประจำองค์กรลูกค้า หรือ Remote Dedicated' },
      { label: 'การการันตีบุคลากร', value: 'คัดกรองทักษะเข้มข้น และสลับเปลี่ยนคนได้ตามเงื่อนไข' },
      { label: 'ความยืดหยุ่นสัญญา', value: 'สัญญารายเดือน/รายปี ปรับขยายทีมได้ตามเฟสของโครงการ' }
    ],
    image: '/images/products/outsource-service.svg',
    accentColor: '#4338CA',
    glowColor: 'rgba(67, 56, 202, 0.25)',
    icon: 'Users',
    link: '/products/outsource-service'
  },
  {
    id: 6,
    title: 'iMme Application (บันทึกงานแต่ง)',
    category: 'E-Commerce',
    desc: 'iMme (i Merry, Merry me) แอปช่วยวางแผนงานแต่ง จัดการแขก และเก็บรูปกับคำอวยพรไว้ในที่เดียว',
    detailedDesc: 'ช่วยคู่บ่าวสาวค้นหาสถานที่ ส่งบัตรเชิญ ติดตามการตอบรับ จัดโต๊ะ และแจ้งเตือนกำหนดการ พร้อมให้แขกร่วมบันทึกภาพและความทรงจำในงาน',
    price: 'WEDDING PLANNER',
    tags: ['วางแผนงานแต่ง', 'บัตรเชิญ', 'ความทรงจำ'],
    specs: [
      { label: 'สถานที่', value: 'ค้นหาสถานที่จัดงานจากตำแหน่งและรัศมีที่กำหนด' },
      { label: 'จัดการแขก', value: 'ส่งบัตรเชิญ รับการตอบรับและจำนวนผู้ติดตาม พร้อมจัดโต๊ะ' },
      { label: 'แจ้งเตือน', value: 'กำหนดการของคู่บ่าวสาวและแขกผู้ร่วมงาน' },
      { label: 'ความทรงจำ', value: 'แชร์ภาพและคำอวยพรในงาน พร้อมแสดงภาพบนโปรเจกเตอร์' }
    ],
    image: '/images/products/imme-application.svg',
    accentColor: '#C2410C',
    glowColor: 'rgba(194, 65, 12, 0.25)',
    icon: 'Smartphone',
    link: '/products/imme-application'
  },
  {
    id: 7,
    title: 'i-RealEstate (ระบบบริหารธุรกิจอสังหาริมทรัพย์)',
    category: 'E-Commerce',
    desc: 'ระบบบริหารจัดการงานขาย การจอง และข้อมูลโครงการอสังหาริมทรัพย์ ทั้งคอนโดมิเนียม โครงการบ้านจัดสรร และอาคารพาณิชย์',
    detailedDesc: 'i-RealEstate ซอฟต์แวร์บริหารจัดการธุรกิจอสังหาริมทรัพย์แบบครบวงจร ครอบคลุมการแสดงผังโครงการแบบ Interactive แปลง/ยูนิตว่าง การจองออนไลน์ การทำสัญญา การติดตามงวดผ่อนดาวน์ และระบบ CRM ติดตามลูกค้าผู้สนใจ ช่วยให้ทีมขายปิดการขายได้รวดเร็วและผู้บริหารเห็นภาพรวมยอดขายทันที',
    price: 'แพ็กเกจโครงการ / Subscription',
    tags: ['Real Estate CRM', 'Unit Layout Masterplan', 'Online Booking', 'Down Payment'],
    specs: [
      { label: 'ฟังก์ชันหลัก', value: 'ผังโครงการ Interactive, จองออนไลน์, สัญญาจะซื้อจะขาย' },
      { label: 'ระบบการเงิน', value: 'ตารางผ่อนดาวน์, ใบแจ้งหนี้, ใบเสร็จรับเงินดิจิทัล' },
      { label: 'ระบบบริหารลูกค้า', value: 'Sales CRM, Lead Funnel, บันทึกประวัติการติดต่อ' },
      { label: 'แดชบอร์ดรายงาน', value: 'สรุปยอดขาย Realtime, อัตราการโอน, วิเคราะห์สต็อกยูนิต' }
    ],
    image: '/images/products/i-realestate.svg',
    accentColor: '#0F766E',
    glowColor: 'rgba(15, 118, 110, 0.25)',
    icon: 'Building2',
    link: '/products/i-realestate'
  },
  {
    id: 8,
    title: 'iPOS (ระบบบริหารจุดขายและการจัดการร้านค้า)',
    category: 'E-Commerce',
    desc: 'ระบบ Point of Sale อัจฉริยะสำหรับร้านค้าและธุรกิจค้าปลีก รองรับการขายหน้าร้าน ตัดสต็อกอัตโนมัติ และดูยอดขายได้ทุกที่ทุกเวลา',
    detailedDesc: 'iPOS ระบบคิดเงินหน้าร้านและบริหารสต็อกสินค้าที่พัฒนาขึ้นเพื่อตอบโจทย์ผู้ประกอบการยุคดิจิทัล รองรับการใช้งานบนคอมพิวเตอร์ แท็บเล็ต และอุปกรณ์ POS Touch Screen เชื่อมต่อลิ้นชักเก็บเงิน เครื่องพิมพ์ใบเสร็จ และบาร์โค้ดสแกนเนอร์ ตัดสต็อกอัตโนมัติทันที และมีแดชบอร์ดสรุปยอดขายรายวันและรายสาขา',
    price: 'พร้อมใช้งานเริ่มต้น / รายเดือน-รายปี',
    tags: ['Smart POS', 'Auto Stock', 'Barcode Ready', 'Multi-Store Report'],
    specs: [
      { label: 'อุปกรณ์ที่รองรับ', value: 'PC Windows, iPad/Tablet, Android POS, Touch Screen' },
      { label: 'ฮาร์ดแวร์ต่อพ่วง', value: 'เครื่องพิมพ์ใบเสร็จ Thermal, ลิ้นชักเก็บเงิน, สแกนเนอร์' },
      { label: 'การตัดสต็อก', value: 'ตัดสต็อกสินค้าทันที, แจ้งเตือนสินค้าใกล้หมด' },
      { label: 'รายงานยอดขาย', value: 'สรุปยอดขายเรียลไทม์, สินค้าขายดี, กำไรเบื้องต้น' }
    ],
    image: '/images/products/ipos.svg',
    accentColor: '#BE185D',
    glowColor: 'rgba(190, 24, 93, 0.25)',
    icon: 'Store',
    link: '/products/ipos'
  }
]

const publishedProducts = await useStablePublishedData('home-published-products', getProducts)
const catalogueThemes = new Map(products.map(product => [product.link, product]))

const activeProductsList = computed(() => {
  const strapiProducts = publishedProducts.value
  if (strapiProducts === null) return products
  return strapiProducts.map((sp, idx) => ({
    id: sp.id || (2000 + idx),
    title: sp.name,
    category: sp.category,
    desc: sp.shortDesc,
    detailedDesc: sp.fullDetails || sp.shortDesc,
    price: sp.badge || 'ENTERPRISE GRADE',
    tags: sp.features?.slice(0, 4) || ['IGENCO Solution'],
    specs: (sp.features || []).map((f, i) => ({ label: `คุณสมบัติ ${i + 1}`, value: f })),
    image: sp.image,
    accentColor: catalogueThemes.get(productPath(sp))?.accentColor || '#00C864',
    glowColor: catalogueThemes.get(productPath(sp))?.glowColor || 'rgba(0, 200, 100, 0.25)',
    icon: 'Box',
    link: productPath(sp) || undefined
  }))
})
const productCategories = reactive([...categories])
watch(activeProductsList, items => {
  productCategories.splice(categories.length, Infinity, ...new Set(items.map(item => item.category).filter(category => category && !categories.includes(category))))
}, { immediate: true })


const itemsPerPage = 12
const {
  activeCategory,
  filteredItems: filteredProducts,
  displayedItems: displayedProducts,
  selectCategory
} = useSectionPagination(activeProductsList, productCategories, itemsPerPage, 'products', 'cat', 'productsPage')

// Active Spotlight Product in the Split-Stage Dossier
const selectedIndex = ref(0)

watch(filteredProducts, () => {
  selectedIndex.value = 0
})

const activeProduct = computed(() => {
  return filteredProducts.value[selectedIndex.value] ?? filteredProducts.value[0] ?? null
})

const selectProduct = (idx: number) => {
  if (idx >= 0 && idx < filteredProducts.value.length) {
    selectedIndex.value = idx
  }
}

const stepProduct = (delta: number) => {
  const len = filteredProducts.value.length
  if (len === 0) return
  selectedIndex.value = (selectedIndex.value + delta + len) % len
}

const getCategoryCount = (cat: string) => {
  if (cat === productCategories[0]) return activeProductsList.value.length
  return activeProductsList.value.filter(item => item.category === cat).length
}

const formatIndex = (idx: number) => String(idx + 1).padStart(2, '0')

const splitProductTitle = (title: string) => {
  const match = title.match(/^([^(]+)\s*\((.+)\)$/)
  if (match) {
    return { name: match[1].trim(), subtitle: match[2].trim() }
  }
  return { name: title, subtitle: '' }
}

// Selected Product for Detail Modal
const selectedProduct = ref<ProductItem | null>(null)

const openProductDetail = (product: ProductItem) => {
  selectedProduct.value = product
}

const closeProductDetail = () => {
  selectedProduct.value = null
}

const handleImageError = (e: Event) => {
  const target = e.target as HTMLImageElement
  if (target) {
    // Elegant fallback SVG tech gradient if remote image fails
    target.src = 'data:image/svg+xml;charset=utf-8,%3Csvg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"%3E%3Crect width="800" height="500" fill="%23021e17"/%3E%3Ccircle cx="400" cy="250" r="140" fill="%2300c864" fill-opacity="0.12"/%3E%3Cpath d="M250 350 L400 150 L550 350 Z" stroke="%2300c864" stroke-width="2" fill="none" opacity="0.4"/%3E%3Ctext x="50%25" y="52%25" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="20" font-weight="bold" fill="%2300c864"%3EIGENCO ENTERPRISE SOLUTION%3C/text%3E%3C/svg%3E'
  }
}

const inquireProduct = (title: string) => {
  if (import.meta.client) {
    const input = document.getElementById('projectSummaryInput') as HTMLInputElement | null
    if (input) {
      input.value = `สนใจสอบถามข้อมูลสินค้า: ${title}`
    }
    const contactSection = document.getElementById('contact')
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth' })
    }
  }
  closeProductDetail()
  showToast(`เลือกสอบถามสินค้า: ${title}`)
}
</script>

<template>
  <section id="products" class="scroll-mt-20 py-20 sm:py-28 px-5 sm:px-10 lg:px-16 max-w-[1440px] mx-auto relative z-10">
    <!-- Top Editorial Header + Architectural Category Tabs -->
    <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-8 mb-10 border-b border-[#022C22]/15 dark:border-[#00FF88]/15">
      <div class="space-y-3">
        <div class="inline-flex items-center gap-2.5 text-[11px] font-mono font-bold uppercase tracking-[0.18em] text-[#022C22]/65 dark:text-[#00FF88]/80">
          <span class="w-5 h-[1.5px] bg-[#00C864] dark:bg-[#00FF88]" aria-hidden="true" />
          <span>PRODUCT INDEX · {{ formatIndex(activeProductsList.length - 1) }} SOLUTIONS</span>
        </div>
        <h2 class="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight leading-[1.15] text-[#022C22] dark:text-[#F4FBF7]">
          ผลิตภัณฑ์และ<span class="text-[#00994D] dark:text-[#00FF88]">โซลูชันองค์กร</span>
        </h2>
      </div>

      <!-- Precision Underline Category Tabs -->
      <nav
        aria-label="หมวดหมู่ผลิตภัณฑ์"
        class="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-transparent"
      >
        <button
          v-for="cat in productCategories"
          :key="cat"
          type="button"
          :class="[
            'group relative pb-2.5 text-xs sm:text-sm font-semibold transition-colors duration-200 cursor-pointer select-none flex items-baseline gap-1.5',
            activeCategory === cat
              ? 'text-[#022C22] dark:text-[#F4FBF7]'
              : 'text-[#022C22]/55 dark:text-[#F4FBF7]/50 hover:text-[#022C22] dark:hover:text-[#F4FBF7]'
          ]"
          @click="selectCategory(cat)"
        >
          <span>{{ cat }}</span>
          <span
            class="text-[11px] font-mono tabular-nums"
            :class="activeCategory === cat ? 'text-[#00994D] dark:text-[#00FF88] font-bold' : 'opacity-60'"
          >
            ({{ getCategoryCount(cat) }})
          </span>
          <span
            class="absolute bottom-0 left-0 right-0 h-[2px] transition-transform duration-300 origin-left"
            :class="activeCategory === cat ? 'scale-x-100 bg-[#00C864] dark:bg-[#00FF88]' : 'scale-x-0 bg-current/30 group-hover:scale-x-100'"
          />
        </button>
      </nav>
    </div>

    <!-- Mobile / Tablet Horizontal Product Strip (< lg) -->
    <div class="lg:hidden mb-6 -mx-5 px-5 overflow-x-auto no-scrollbar">
      <div class="flex items-stretch gap-2.5 min-w-max pb-2">
        <button
          v-for="(product, idx) in displayedProducts"
          :key="product.link || product.title"
          type="button"
          class="px-3.5 py-2.5 rounded-xl border text-left transition-all duration-200 cursor-pointer flex items-center gap-2.5"
          :class="selectedIndex === idx
            ? 'bg-[#022C22] text-[#F6F9F7] border-[#022C22] dark:bg-[#00FF88] dark:text-[#020806] dark:border-[#00FF88] shadow-sm'
            : 'bg-white/80 dark:bg-[#061811]/70 border-[#022C22]/12 dark:border-[#00FF88]/15 text-[#022C22] dark:text-[#F4FBF7]'"
          @click="selectProduct(idx)"
        >
          <span class="text-[11px] font-mono tabular-nums opacity-65">{{ formatIndex(idx) }}</span>
          <span class="text-xs font-bold whitespace-nowrap">{{ splitProductTitle(product.title).name }}</span>
        </button>
      </div>
    </div>

    <!-- Asymmetric Split-Stage Architectural Dossier -->
    <div v-if="activeProduct" class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
      <!-- LEFT RAIL (lg:col-span-5): Interactive Product Index Ledger -->
      <div class="hidden lg:block lg:col-span-5 border border-[#022C22]/12 dark:border-[#00FF88]/15 rounded-2xl overflow-hidden bg-white/75 dark:bg-[#04120D]/80 backdrop-blur-sm">
        <div class="px-5 py-3.5 border-b border-[#022C22]/10 dark:border-[#00FF88]/10 flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-[#022C22]/55 dark:text-[#F4FBF7]/50">
          <span>สารบัญระบบ ({{ displayedProducts.length }})</span>
          <span>คลิกเพื่อดูรายละเอียด</span>
        </div>

        <div class="divide-y divide-[#022C22]/10 dark:divide-[#00FF88]/10">
          <button
            v-for="(product, idx) in displayedProducts"
            :key="product.link || product.title"
            type="button"
            class="w-full text-left px-5 py-3.5 transition-all duration-200 cursor-pointer flex items-center justify-between gap-4 relative group"
            :class="selectedIndex === idx
              ? 'bg-[#022C22] text-[#F6F9F7] dark:bg-[#0A291E] dark:text-[#F4FBF7]'
              : 'hover:bg-[#022C22]/[0.035] dark:hover:bg-[#00FF88]/[0.05] text-[#022C22] dark:text-[#F4FBF7]'"
            @click="selectProduct(idx)"
          >
            <!-- Crisp left accent bar when active -->
            <span
              class="absolute left-0 top-0 bottom-0 w-[3.5px] transition-opacity duration-200"
              :style="{ backgroundColor: selectedIndex === idx ? product.accentColor : 'transparent' }"
              aria-hidden="true"
            />

            <div class="flex items-center gap-3.5 min-w-0">
              <span
                class="text-xs font-mono tabular-nums shrink-0 transition-colors"
                :class="selectedIndex === idx ? 'text-[#00FF88] font-bold' : 'opacity-45 group-hover:opacity-80'"
              >
                {{ formatIndex(idx) }}
              </span>

              <div class="min-w-0">
                <div class="text-sm font-bold truncate leading-snug">
                  {{ splitProductTitle(product.title).name }}
                </div>
                <div
                  v-if="splitProductTitle(product.title).subtitle"
                  class="text-xs truncate mt-0.5"
                  :class="selectedIndex === idx ? 'text-[#F6F9F7]/70 dark:text-[#F4FBF7]/70' : 'opacity-55'"
                >
                  {{ splitProductTitle(product.title).subtitle }}
                </div>
              </div>
            </div>

            <div class="flex items-center gap-2.5 shrink-0">
              <span
                class="w-2 h-2 rounded-[2px] shrink-0"
                :style="{ backgroundColor: product.accentColor }"
                aria-hidden="true"
              />
              <ArrowUpRight
                class="w-4 h-4 transition-transform duration-200"
                :class="selectedIndex === idx ? 'text-[#00FF88] translate-x-0.5 -translate-y-0.5' : 'opacity-30 group-hover:opacity-75'"
              />
            </div>
          </button>
        </div>
      </div>

      <!-- RIGHT STAGE (lg:col-span-7): Sticky Editorial Spotlight Canvas -->
      <div class="lg:col-span-7 lg:sticky lg:top-28">
        <Transition name="dossier-fade" mode="out-in">
          <article
            :key="activeProduct.link || activeProduct.title"
            class="border border-[#022C22]/15 dark:border-[#00FF88]/20 rounded-2xl overflow-hidden bg-white dark:bg-[#051610] shadow-[0_20px_50px_-24px_rgba(2,44,34,0.14)] dark:shadow-[0_24px_60px_-24px_rgba(0,0,0,0.65)]"
          >
            <!-- Top Stage Bar: Index + Category + Prev/Next Stepper -->
            <div class="px-5 sm:px-7 py-3.5 border-b border-[#022C22]/10 dark:border-[#00FF88]/12 flex items-center justify-between gap-4 bg-[#F6F9F7]/70 dark:bg-[#030E0A]">
              <div class="flex items-center gap-3 min-w-0">
                <span
                  class="w-2.5 h-2.5 rounded-[2px] shrink-0"
                  :style="{ backgroundColor: activeProduct.accentColor }"
                />
                <span class="text-xs font-mono font-bold uppercase tracking-wider text-[#022C22]/80 dark:text-[#F4FBF7]/85 truncate">
                  {{ formatIndex(selectedIndex) }} / {{ formatIndex(displayedProducts.length - 1) }} · {{ activeProduct.category }}
                </span>
              </div>

              <div class="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  aria-label="ผลิตภัณฑ์ก่อนหน้า"
                  class="w-8 h-8 rounded-lg border border-[#022C22]/15 dark:border-[#00FF88]/20 flex items-center justify-center hover:bg-[#022C22] hover:text-white dark:hover:bg-[#00FF88] dark:hover:text-[#020806] transition-colors cursor-pointer"
                  @click="stepProduct(-1)"
                >
                  <ChevronLeft class="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="ผลิตภัณฑ์ถัดไป"
                  class="w-8 h-8 rounded-lg border border-[#022C22]/15 dark:border-[#00FF88]/20 flex items-center justify-center hover:bg-[#022C22] hover:text-white dark:hover:bg-[#00FF88] dark:hover:text-[#020806] transition-colors cursor-pointer"
                  @click="stepProduct(1)"
                >
                  <ChevronRight class="w-4 h-4" />
                </button>
              </div>
            </div>

            <!-- Visual Frame (Architectural Registration Marks, No Fake Device Bezels) -->
            <component
              :is="activeProduct.link ? 'NuxtLink' : 'div'"
              :to="activeProduct.link"
              class="relative block aspect-[16/9] w-full overflow-hidden border-b border-[#022C22]/10 dark:border-[#00FF88]/12 bg-[#EEF3F0] dark:bg-[#020B08] group"
            >
              <!-- Subtle corner crosshairs -->
              <span class="absolute top-3 left-3 z-10 text-[11px] font-mono text-[#022C22]/35 dark:text-[#F4FBF7]/30 select-none pointer-events-none">+</span>
              <span class="absolute top-3 right-3 z-10 text-[11px] font-mono text-[#022C22]/35 dark:text-[#F4FBF7]/30 select-none pointer-events-none">+</span>
              <span class="absolute bottom-3 left-3 z-10 text-[11px] font-mono text-[#022C22]/35 dark:text-[#F4FBF7]/30 select-none pointer-events-none">+</span>
              <span class="absolute bottom-3 right-3 z-10 text-[11px] font-mono text-[#022C22]/35 dark:text-[#F4FBF7]/30 select-none pointer-events-none">+</span>

              <img
                v-if="activeProduct.image"
                :src="activeProduct.image"
                :alt="activeProduct.title"
                :class="[
                  'w-full h-full transition-transform duration-700 ease-out',
                  { 'object-top origin-top': activeProduct.link === '/products/igenq' },
                  activeProduct.link === '/products/i-smartsoft' ||
                  activeProduct.link === '/products/i-smartflow' ||
                  activeProduct.link === '/products/i-finsoft'
                    ? 'object-contain p-8 sm:p-10 bg-white group-hover:scale-[1.03]'
                    : activeProduct.link === '/products/regist-ai'
                      ? 'object-contain p-4 sm:p-6 bg-purple-50 dark:bg-purple-950/40 group-hover:scale-[1.03]'
                      : 'object-cover group-hover:scale-[1.04]'
                ]"
                @error="handleImageError"
              >
              <div v-else class="grid h-full place-items-center">
                <Cpu class="size-12 opacity-40" aria-hidden="true" />
              </div>

              <!-- Subtle Deployment / Readiness Tag -->
              <div class="absolute bottom-3.5 left-5 z-10">
                <span class="inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-[11px] font-mono font-semibold bg-[#022C22]/90 text-[#F6F9F7] dark:bg-[#020806]/90 dark:text-[#00FF88] backdrop-blur-sm border border-white/10">
                  <span class="w-1.5 h-1.5 rounded-full bg-[#00FF88]" />
                  {{ activeProduct.price }}
                </span>
              </div>
            </component>

            <!-- Dossier Body -->
            <div class="p-6 sm:p-8 space-y-6">
              <div class="space-y-3">
                <h3 class="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#022C22] dark:text-[#F4FBF7] leading-snug">
                  {{ activeProduct.title }}
                </h3>
                <p class="text-sm sm:text-[15px] text-[#022C22]/75 dark:text-[#F4FBF7]/75 leading-relaxed">
                  {{ activeProduct.detailedDesc || activeProduct.desc }}
                </p>
              </div>

              <!-- 2x2 Technical Specs Matrix (Hairline Grid) -->
              <div
                v-if="activeProduct.specs && activeProduct.specs.length"
                class="grid grid-cols-1 sm:grid-cols-2 border border-[#022C22]/12 dark:border-[#00FF88]/15 rounded-xl overflow-hidden divide-y sm:divide-y-0 sm:gap-px bg-[#022C22]/10 dark:bg-[#00FF88]/12"
              >
                <div
                  v-for="spec in activeProduct.specs.slice(0, 4)"
                  :key="spec.label"
                  class="p-3.5 sm:p-4 bg-white dark:bg-[#051610] space-y-1"
                >
                  <div class="text-[11px] font-mono uppercase tracking-wider text-[#022C22]/50 dark:text-[#F4FBF7]/50">
                    {{ spec.label }}
                  </div>
                  <div class="text-xs sm:text-sm font-semibold text-[#022C22] dark:text-[#F4FBF7] leading-snug">
                    {{ spec.value }}
                  </div>
                </div>
              </div>

              <!-- Minimalist Tags -->
              <div v-if="activeProduct.tags && activeProduct.tags.length" class="flex flex-wrap gap-2">
                <span
                  v-for="tag in activeProduct.tags"
                  :key="tag"
                  class="px-2.5 py-1 rounded-md text-[11px] font-mono text-[#022C22]/70 dark:text-[#F4FBF7]/70 bg-[#022C22]/[0.045] dark:bg-white/[0.05] border border-[#022C22]/10 dark:border-white/10"
                >
                  {{ tag }}
                </span>
              </div>

              <!-- Action Bar -->
              <div class="pt-5 border-t border-[#022C22]/10 dark:border-[#00FF88]/12 flex flex-wrap items-center justify-between gap-3">
                <div class="flex flex-wrap items-center gap-3">
                  <NuxtLink
                    v-if="activeProduct.link"
                    :to="activeProduct.link"
                    class="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-[#022C22] text-[#F6F9F7] hover:bg-[#033d2f] dark:bg-[#00FF88] dark:text-[#020806] dark:hover:bg-[#00e077] transition-all flex items-center gap-2 shadow-sm active:scale-[0.98]"
                  >
                    <span>ดูรายละเอียดฉบับเต็ม</span>
                    <ArrowUpRight class="w-4 h-4" />
                  </NuxtLink>
                  <button
                    v-else
                    type="button"
                    class="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-[#022C22] text-[#F6F9F7] hover:bg-[#033d2f] dark:bg-[#00FF88] dark:text-[#020806] dark:hover:bg-[#00e077] transition-all flex items-center gap-2 shadow-sm active:scale-[0.98] cursor-pointer"
                    @click="openProductDetail(activeProduct)"
                  >
                    <Info class="w-4 h-4" />
                    <span>ดูรายละเอียด</span>
                  </button>

                  <button
                    type="button"
                    class="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold border border-[#022C22]/20 dark:border-[#00FF88]/30 text-[#022C22] dark:text-[#F4FBF7] hover:border-[#022C22] dark:hover:border-[#00FF88] hover:bg-[#022C22]/[0.04] dark:hover:bg-[#00FF88]/10 transition-all flex items-center gap-2 cursor-pointer active:scale-[0.98]"
                    @click="inquireProduct(activeProduct.title)"
                  >
                    <span>สอบถามสินค้านี้</span>
                    <ArrowUpRight class="w-4 h-4 opacity-70" />
                  </button>
                </div>
              </div>
            </div>
          </article>
        </Transition>
      </div>
    </div>

    <!-- Product Detail Modal Drawer -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-300 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition duration-200 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="selectedProduct"
          class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-md cursor-pointer"
          role="dialog"
          aria-modal="true"
          @click="closeProductDetail"
        >
          <div
            class="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto spatial-glass rounded-3xl p-6 sm:p-8 border border-white/20 shadow-2xl custom-modal-scrollbar cursor-default"
            :style="{
              boxShadow: `0 24px 60px ${selectedProduct.glowColor}`
            }"
            @click.stop
          >
            <!-- Close Button -->
            <button
              type="button"
              class="absolute top-5 right-5 w-9 h-9 rounded-full bg-current/10 hover:bg-current/20 flex items-center justify-center transition-all cursor-pointer z-10"
              aria-label="Close modal"
              @click.stop="closeProductDetail"
            >
              <X class="w-5 h-5 pointer-events-none" />
            </button>

            <!-- Modal Header -->
            <div class="flex items-center gap-3 mb-4">
              <span
                class="px-3 py-1 rounded-full text-xs font-mono font-bold text-white"
                :style="{ backgroundColor: selectedProduct.accentColor }"
              >
                {{ selectedProduct.category }}
              </span>
              <span class="text-xs font-mono opacity-60">
                PROD-ID // 0{{ selectedProduct.id }}
              </span>
            </div>

            <h3 class="text-2xl sm:text-3xl font-display font-extrabold mb-3">
              {{ selectedProduct.title }}
            </h3>

            <!-- Product Image Preview -->
            <div v-if="selectedProduct.image" class="relative aspect-[16/9] w-full rounded-2xl overflow-hidden mb-6 bg-black/20 border border-current/10">
              <img
                :src="selectedProduct.image"
                :alt="selectedProduct.title"
                class="w-full h-full object-cover"
                @error="handleImageError"
              >
            </div>

            <!-- Detailed Description -->
            <div class="mb-6 space-y-2">
              <h4 class="text-xs font-mono uppercase tracking-wider font-bold text-[#00C864] dark:text-[#00FF88]">
                ข้อมูลผลิตภัณฑ์และจุดเด่น (PRODUCT OVERVIEW)
              </h4>
              <p class="text-sm sm:text-base opacity-90 leading-relaxed">
                {{ selectedProduct.detailedDesc }}
              </p>
            </div>

            <!-- Specifications Table -->
            <div v-if="selectedProduct.specs.length" class="mb-6 space-y-3">
              <h4 class="text-xs font-mono uppercase tracking-wider font-bold text-[#00C864] dark:text-[#00FF88]">
                ข้อมูลจำเพาะทางเทคนิค (SPECIFICATIONS)
              </h4>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div
                  v-for="spec in selectedProduct.specs"
                  :key="spec.label"
                  class="p-3.5 rounded-xl bg-current/5 border border-current/10 space-y-1"
                >
                  <div class="text-[11px] font-mono opacity-60">
                    {{ spec.label }}
                  </div>
                  <div class="text-xs sm:text-sm font-semibold flex items-center gap-1.5">
                    <CheckCircle2 class="w-3.5 h-3.5 text-[#00C864] dark:text-[#00FF88] flex-shrink-0" />
                    <span>{{ spec.value }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Tags -->
            <div class="flex flex-wrap gap-2 mb-8">
              <span
                v-for="tag in selectedProduct.tags"
                :key="tag"
                class="px-3 py-1 rounded-lg text-xs font-mono bg-current/5 border border-current/10"
              >
                # {{ tag }}
              </span>
            </div>

            <!-- Modal Action Buttons -->
            <div class="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-current/10">
              <div class="text-sm font-mono font-bold text-[#00C864] dark:text-[#00FF88]">
                ราคา / ค่าบริการ: {{ selectedProduct.price }}
              </div>
              <div class="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                <NuxtLink
                  v-if="selectedProduct.link"
                  :to="selectedProduct.link"
                  class="flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs font-bold bg-[#00C864] hover:bg-[#00a854] text-[#022C22] dark:text-[#020806] transition-all flex items-center justify-center gap-1.5 shadow-md hover:scale-105 active:scale-95"
                >
                  <span>ดูหน้าระบบฉบับเต็ม</span>
                  <ArrowUpRight class="w-3.5 h-3.5" />
                </NuxtLink>
                <button
                  type="button"
                  class="flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs font-semibold spatial-glass hover:bg-current/10 transition-all cursor-pointer"
                  @click.stop="closeProductDetail"
                >
                  ปิดหน้าต่าง
                </button>
                <button
                  type="button"
                  class="flex-1 sm:flex-none px-5 py-2.5 rounded-xl text-xs font-bold bg-[#00C864] text-[#022C22] dark:bg-[#00FF88] dark:text-[#020806] hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-[0_8px_24px_rgba(0,200,100,0.3)]"
                  @click="inquireProduct(selectedProduct.title)"
                >
                  <span>สอบถามสินค้านี้</span>
                  <ArrowUpRight class="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </section>
</template>

<style scoped>
.dossier-fade-enter-active,
.dossier-fade-leave-active {
  transition: opacity 0.18s ease-out, transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}
.dossier-fade-enter-from {
  opacity: 0;
  transform: translateY(6px);
}
.dossier-fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
