<script setup lang="ts">
const { t } = useI18n()
import { ref, computed, watch, reactive, onMounted, onBeforeUnmount, resolveComponent } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  ArrowUpRight,
  ArrowRight,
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
  ChevronRight,
  LayoutGrid,
  Code2,
  ShoppingBag,
  Layers
} from 'lucide-vue-next'
import { useTheme } from '~/composables/useTheme'
import { useStrapiContent } from '~/composables/useStrapiContent'
import { productPath } from '~/shared/productBlocks'
import { isPathPublished, mergeNavbarConfig } from '~/shared/navbarConfig'
import { useLiveRefresh } from '~/composables/useLiveRefresh'
import { useStablePublishedData } from '~/composables/useStablePublishedData'

const { showToast } = useTheme()
const NuxtLinkComp = resolveComponent('NuxtLink')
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
const requestFetch = useRequestFetch()
const { data: fetchedNavbar, refresh: refreshNavbar } = await useAsyncData('home-catalog-navbar', () =>
  requestFetch<{ data: unknown }>('/api/navbar-config')
)
const navbarConfig = computed(() => mergeNavbarConfig(fetchedNavbar.value?.data))
useLiveRefresh(async () => { await refreshNavbar() })
const catalogueThemes = new Map(products.map(product => [product.link, product]))

const activeProductsList = computed(() => {
  const strapiProducts = (publishedProducts.value || []).filter(sp => {
    const p = productPath(sp)
    return !p || isPathPublished(navbarConfig.value.items, p)
  })
  return strapiProducts.map((sp, idx) => ({
    id: sp.id || (2000 + idx),
    title: sp.name,
    category: sp.category,
    desc: sp.shortDesc,
    detailedDesc: sp.fullDetails || sp.shortDesc,
    price: sp.badge || 'ENTERPRISE GRADE',
    tags: sp.features?.slice(0, 4) || ['IGENCO Solution'],
    specs: (sp.features || []).map((f, i) => ({ label: t('catalog.spec', { n: i + 1 }), value: f })),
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

const categoryCounts = computed(() => {
  const counts: Record<string, number> = { 'ทั้งหมด': activeProductsList.value.length }
  for (const item of activeProductsList.value) {
    if (item.category) counts[item.category] = (counts[item.category] || 0) + 1
  }
  return counts
})

const categoryLabels: Record<string, string> = {
  'Enterprise Software': 'Enterprise Software',
  'Service Development': 'Service Development',
  'E-Commerce': 'B2B/B2C E-Commerce'
}
const categoryLabel = (cat: string) => (cat === 'ทั้งหมด' ? t('category.all') : categoryLabels[cat] || cat)

const categoryIcon = (cat: string) => {
  if (cat === 'ทั้งหมด') return LayoutGrid
  if (cat === 'Enterprise Software') return Building2
  if (cat === 'Service Development') return Code2
  if (cat === 'E-Commerce') return ShoppingBag
  return Layers
}

// โทนสีของไอคอนตามหมวดผลิตภัณฑ์: น้ำเงิน / ฟ้าน้ำทะเล / เขียว (กลุ่มสีเย็นเข้ากับแบรนด์)
const categoryTone = (cat: string) => {
  if (cat === 'Enterprise Software') return 'bg-[#EFF4FF] border-[#C7D7FB] text-[#1D4ED8] dark:bg-[#7BA3F5]/[0.12] dark:border-[#7BA3F5]/35 dark:text-[#9DBAF8]'
  if (cat === 'Service Development') return 'bg-[#ECF8FA] border-[#BFE3EA] text-[#0E7490] dark:bg-[#4FC8E0]/[0.12] dark:border-[#4FC8E0]/35 dark:text-[#6FD3E7]'
  if (cat === 'E-Commerce') return 'bg-[#ECF8F1] border-[#BFE8D2] text-[#047A42] dark:bg-[#4BE09A]/[0.12] dark:border-[#4BE09A]/35 dark:text-[#4BE09A]'
  return 'bg-slate-50 border-slate-200 text-[#0F1E33] dark:bg-white/5 dark:border-white/15 dark:text-slate-100'
}
const categoryIconColor = (cat: string) => {
  if (cat === 'Enterprise Software') return 'text-[#1D4ED8] dark:text-[#9DBAF8]'
  if (cat === 'Service Development') return 'text-[#0E7490] dark:text-[#6FD3E7]'
  if (cat === 'E-Commerce') return 'text-[#047A42] dark:text-[#4BE09A]'
  return 'text-[#0F1E33] dark:text-slate-100'
}

const itemsPerPage = 6
const {
  activeCategory,
  filteredItems: filteredProducts,
  displayedItems: displayedProducts,
  currentPage,
  totalPages,
  selectCategory,
  prevPage,
  nextPage
} = useSectionPagination(activeProductsList, productCategories, itemsPerPage, 'products', 'cat', 'productsPage')

// Dynamic Spotlight Index (Bento Showcase default; never hardcoded to a specific product slug)
const spotlightIndex = ref(0)
watch([activeCategory, currentPage, displayedProducts], () => {
  if (spotlightIndex.value >= displayedProducts.value.length) {
    spotlightIndex.value = 0
  }
})

const spotlightProduct = computed(() => displayedProducts.value[spotlightIndex.value] || displayedProducts.value[0] || null)
const nonSpotlightProducts = computed(() => displayedProducts.value.filter((_, idx) => idx !== spotlightIndex.value))
const useBentoStage = computed(() => displayedProducts.value.length >= 3)
const bentoLeft = computed(() => nonSpotlightProducts.value.slice(0, 2))
const bentoRight = computed(() => nonSpotlightProducts.value.slice(2, 4))
const bentoCenterBottom = computed(() => nonSpotlightProducts.value[4] || null)
const extraProducts = computed(() => (useBentoStage.value ? nonSpotlightProducts.value.slice(5) : displayedProducts.value))

const cycleSpotlight = (dir: -1 | 1) => {
  const len = displayedProducts.value.length
  if (len <= 1) return
  spotlightIndex.value = (spotlightIndex.value + dir + len) % len
}

const focusInSpotlight = (product: ProductItem) => {
  const idx = displayedProducts.value.findIndex(
    p => (product.link && p.link === product.link) || p.title === product.title
  )
  if (idx !== -1) {
    spotlightIndex.value = idx
  }
}

const productOrderLabel = (product: ProductItem) => {
  const idx = activeProductsList.value.findIndex(
    p => (product.link && p.link === product.link) || p.title === product.title
  )
  return idx !== -1 ? String(idx + 1).padStart(2, '0') : ''
}

const scrollToCatalogGrid = () => {
  selectCategory('ทั้งหมด')
  if (import.meta.client) {
    document.getElementById('catalog-bento-stage')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

// Mouse-tracking radial glow + 3D Tilt & Glare per card
const cardCoords = ref<Record<string, { x: number; y: number; rx: number; ry: number; gx: number; gy: number; active: boolean }>>({})
const onCardMouseMove = (e: MouseEvent, key: string) => {
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  const nx = (x / rect.width) * 2 - 1
  const ny = (y / rect.height) * 2 - 1
  cardCoords.value[key] = {
    x,
    y,
    rx: -ny * 4.5,
    ry: nx * 4.5,
    gx: (x / rect.width) * 100,
    gy: (y / rect.height) * 100,
    active: true
  }
}
const onCardMouseLeave = (key: string) => {
  cardCoords.value[key] = { x: 0, y: 0, rx: 0, ry: 0, gx: 50, gy: 50, active: false }
}
const cardTiltStyle = (key: string) => {
  const c = cardCoords.value[key]
  if (!c?.active) return { transform: 'perspective(900px) rotateX(0deg) rotateY(0deg)' }
  return { transform: `perspective(900px) rotateX(${c.rx}deg) rotateY(${c.ry}deg) translateY(-4px)` }
}

// Magnetic Button Effect (Physics pull toward cursor + spring snap-back)
const magneticCoords = ref<Record<string, { x: number; y: number }>>({})
const onMagneticMove = (e: MouseEvent, key: string) => {
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
  const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.24
  const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.24
  magneticCoords.value[key] = { x: dx, y: dy }
}
const onMagneticLeave = (key: string) => {
  magneticCoords.value[key] = { x: 0, y: 0 }
}
const magneticStyle = (key: string) => {
  const m = magneticCoords.value[key]
  if (!m) return {}
  return { transform: `translate3d(${m.x}px, ${m.y}px, 0)` }
}

// Interactive Micro-UI: Live Feature Check Simulator inside Spotlight Card
const checkedFeatures = ref<Record<string, boolean>>({})
watch(spotlightProduct, (prod) => {
  if (!prod) return
  const next: Record<string, boolean> = {}
  ;(prod.tags || []).slice(0, 3).forEach((t, i) => {
    next[t] = i === 0
  })
  checkedFeatures.value = next
}, { immediate: true })

const toggleMicroFeature = (tag: string) => {
  checkedFeatures.value[tag] = !checkedFeatures.value[tag]
}

const microReadiness = computed(() => {
  const keys = Object.keys(checkedFeatures.value)
  if (!keys.length) return 100
  const active = keys.filter(k => checkedFeatures.value[k]).length
  return Math.round((active / keys.length) * 100)
})

// GSAP ScrollTrigger Reveal (respects prefers-reduced-motion)
const showroomRef = ref<HTMLElement | null>(null)
let gsapCtx: gsap.Context | null = null

onMounted(() => {
  if (!import.meta.client || !showroomRef.value) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  gsap.registerPlugin(ScrollTrigger)
  gsapCtx = gsap.context(() => {
    gsap.from('.showroom-reveal', {
      scrollTrigger: {
        trigger: showroomRef.value,
        start: 'top 80%',
        toggleActions: 'play none none none'
      },
      opacity: 0,
      y: 28,
      duration: 0.7,
      stagger: 0.08,
      ease: 'power3.out',
      clearProps: 'transform'
    })
  }, showroomRef.value)
})

onBeforeUnmount(() => {
  gsapCtx?.revert()
})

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
      input.value = t('catalog.interested', { title })
    }
    const contactSection = document.getElementById('contact')
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth' })
    }
  }
  closeProductDetail()
  showToast(t('catalog.picked', { title }))
}
</script>

<template>
  <section
    id="products"
    ref="showroomRef"
    class="relative w-full py-24 sm:py-28 overflow-hidden bg-[#F8FAFC] text-slate-900 dark:bg-[#0A1220] dark:text-white transition-colors duration-300 scroll-mt-16"
  >
    <!-- Custom SVG Dot-Matrix Wave + Cinematic Emerald Spotlights + Subtle Noise -->
    <div aria-hidden="true" class="pointer-events-none absolute inset-0 overflow-hidden">
      <div class="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[520px] rounded-full bg-[#00C864]/10 dark:bg-[#00C864]/15 blur-[130px]" />
      <div class="absolute bottom-0 right-[-120px] w-[560px] h-[420px] rounded-full bg-[#1D4ED8]/10 dark:bg-[#7BA3F5]/10 blur-[120px]" />
      <svg class="absolute inset-x-0 top-16 w-full h-[380px] opacity-35 dark:opacity-25" viewBox="0 0 1440 380" fill="none" preserveAspectRatio="none">
        <defs>
          <pattern id="showroom-dots" x="0" y="0" width="22" height="22" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.3" fill="#00C864" fill-opacity="0.35" />
          </pattern>
          <linearGradient id="wave-fade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="white" stop-opacity="0.1" />
            <stop offset="50%" stop-color="white" stop-opacity="0.9" />
            <stop offset="100%" stop-color="white" stop-opacity="0.2" />
          </linearGradient>
          <mask id="wave-mask">
            <path d="M0 190 Q 360 90 720 190 T 1440 160 L 1440 380 L 0 380 Z" fill="url(#wave-fade)" />
          </mask>
        </defs>
        <rect width="1440" height="380" fill="url(#showroom-dots)" mask="url(#wave-mask)" />
        <path d="M0 190 Q 360 90 720 190 T 1440 160" stroke="#1D4ED8" stroke-opacity="0.22" stroke-width="1.5" />
      </svg>
      <div class="showroom-noise absolute inset-0 opacity-[0.025] dark:opacity-[0.035]" />
    </div>

    <div class="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 space-y-12">
      <!-- =========================================================
           1. SHOWROOM HERO HEADER (Title + 3D Glass Cube)
      ========================================================== -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div class="lg:col-span-7 space-y-5 showroom-reveal">
          <div class="inline-flex items-center gap-2.5 pl-1.5 pr-3.5 py-1.5 rounded-full bg-[#EAF1F6] border border-[#DDE5ED] text-[#1D4ED8] dark:bg-[#17253B] dark:border-[#22324A] dark:text-[#7BA3F5] text-[11px] font-bold uppercase tracking-[0.18em]">
            <span class="w-6 h-6 rounded-full bg-white dark:bg-[#0A1220] flex items-center justify-center shadow-sm">
              <Layers class="w-3.5 h-3.5" />
            </span>
            <span>PRODUCTS &amp; SOLUTIONS</span>
          </div>

          <h2 class="font-display font-black tracking-tight leading-[1.15] text-3xl sm:text-5xl lg:text-[3.5rem] text-slate-900 dark:text-white">
            {{ $t('catalog.titleA') }}<span class="text-[#047A42] dark:text-[#4BE09A] dark:drop-shadow-[0_0_24px_rgba(47,213,131,0.22)]">{{ $t('catalog.titleB') }}</span>{{ $t('catalog.titleC') }}
          </h2>

          <p class="text-sm sm:text-base text-slate-600 dark:text-slate-100/80 max-w-xl leading-relaxed">
            {{ $t('catalog.intro') }}
          </p>

          <div class="flex flex-wrap items-center gap-3.5 pt-1">
            <a
              href="#contact"
              class="magnetic-btn inline-flex items-center gap-2 px-6 py-3 rounded-full font-bold text-xs sm:text-sm bg-[#00C864] hover:bg-[#2FD583] text-[#0F1E33] dark:bg-[#2FD583] dark:hover:bg-[#4BE09A] dark:text-[#0F1E33] shadow-[0_8px_24px_rgba(0,168,89,0.28)] dark:shadow-[0_0_25px_rgba(47,213,131,0.22)] hover:shadow-[0_12px_30px_rgba(0,168,89,0.4)] active:scale-95"
              :style="magneticStyle('hero-demo')"
              @mousemove="onMagneticMove($event, 'hero-demo')"
              @mouseleave="onMagneticLeave('hero-demo')"
            >
              <Zap class="w-4 h-4" />
              <span>{{ $t('catalog.contactUs') }}</span>
            </a>
            <NuxtLink
              to="/products"
              class="magnetic-btn inline-flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-xs sm:text-sm bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 shadow-sm dark:bg-white/5 dark:hover:bg-white/10 dark:text-white dark:border-white/20 backdrop-blur-md hover:border-[#00C864] dark:hover:border-[#4BE09A]/50 active:scale-95 cursor-pointer"
              :style="magneticStyle('hero-all')"
              @mousemove="onMagneticMove($event, 'hero-all')"
              @mouseleave="onMagneticLeave('hero-all')"
            >
              <span>{{ $t('catalog.allProducts', { n: activeProductsList.length }) }}</span>
              <ArrowRight class="w-4 h-4 text-[#047A42] dark:text-[#4BE09A]" />
            </NuxtLink>
          </div>
        </div>

        <!-- Right: Lazy-loaded Three.js 3D IGENCO Cube -->
        <div class="lg:col-span-5 relative showroom-reveal">
          <ClientOnly>
            <ProductShowroomBackdrop />
          </ClientOnly>
        </div>
      </div>

      <!-- =========================================================
           2. ANIMATED CATEGORY FILTER TABS (Live from Strapi CMS)
      ========================================================== -->
      <div id="catalog-bento-stage" class="flex flex-wrap items-center justify-center gap-2.5 pt-2 showroom-reveal">
        <button
          v-for="cat in productCategories"
          :key="cat"
          type="button"
          :class="[
            'inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-250 select-none cursor-pointer border',
            activeCategory === cat
              ? 'bg-[#00C864] hover:bg-[#2FD583] text-[#0F1E33] dark:bg-[#2FD583] dark:hover:bg-[#4BE09A] dark:text-[#0F1E33] border-transparent font-bold shadow-[0_8px_22px_rgba(0,168,89,0.28)] dark:shadow-[0_0_24px_rgba(47,213,131,0.22)] scale-[1.03]'
              : 'bg-white text-slate-700 border-slate-200 hover:border-[#00C864] hover:text-[#047A42] shadow-sm dark:bg-[#111C2E]/80 dark:text-slate-100/80 dark:border-slate-500/20 dark:hover:border-[#4BE09A]/50 dark:hover:text-white backdrop-blur-md'
          ]"
          @click="selectCategory(cat)"
        >
          <component :is="categoryIcon(cat)" :class="['w-4 h-4 shrink-0', activeCategory === cat ? '' : categoryIconColor(cat)]" />
          <span>{{ categoryLabel(cat) }}</span>
          <span
            :class="[
              'px-2 py-0.5 rounded-full text-[11px] font-mono tabular-nums',
              activeCategory === cat
                ? 'bg-white/25 text-white dark:bg-[#0F1E33]/20 dark:text-[#0F1E33]'
                : 'bg-slate-50 text-slate-700 dark:bg-white/10 dark:text-slate-200/80'
            ]"
          >
            {{ categoryCounts[cat] || 0 }}
          </span>
        </button>
      </div>

      <!-- =========================================================
           3. ASYMMETRIC BENTO SHOWCASE (Dynamic from Strapi CMS)
      ========================================================== -->
      <Transition name="catalog-page" mode="out-in">
        <div :key="activeCategory + '-' + currentPage" class="space-y-8">
          <!-- Top 3-Column Bento Stage (when >= 3 items) -->
          <div v-if="useBentoStage && spotlightProduct" class="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
            <!-- Left Flanking Bento Column -->
            <div class="lg:col-span-3 flex flex-col gap-5">
              <article
                v-for="product in bentoLeft"
                :key="product.link || product.title"
                class="bento-glass-card bg-white dark:bg-[#111C2E] border border-slate-200 dark:border-white/10 shadow-[0_4px_20px_rgba(15,23,42,0.05)] dark:shadow-[0_12px_30px_rgba(0,0,0,0.45)] hover:border-slate-300 dark:hover:border-[#4BE09A]/50 flex-1 rounded-2xl p-5 flex flex-col justify-between group cursor-pointer relative overflow-hidden"
                @mousemove="onCardMouseMove($event, product.link || product.title)"
                @mouseleave="onCardMouseLeave(product.link || product.title)"
              >
                <div
                  v-if="cardCoords[product.link || product.title]?.active"
                  aria-hidden="true"
                  class="pointer-events-none absolute inset-0 transition-opacity duration-300"
                  :style="{
                    background: `radial-gradient(240px circle at ${cardCoords[product.link || product.title].x}px ${cardCoords[product.link || product.title].y}px, rgba(29, 78, 216, 0.07), transparent 70%)`
                  }"
                />
                <div class="relative z-10 space-y-2">
                  <div class="flex items-start justify-between gap-2">
                    <div class="flex items-start gap-2 min-w-0">
                      <span :class="['rounded-xl border flex items-center justify-center shrink-0 mt-0.5 transition-transform group-hover:scale-110', 'w-8 h-8', categoryTone(product.category)]">
                        <component :is="categoryIcon(product.category)" class="w-4 h-4" />
                      </span>
                      <component
                        :is="product.link ? NuxtLinkComp : 'button'"
                        :to="product.link"
                        type="button"
                        class="text-sm sm:text-base font-extrabold text-slate-900 group-hover:text-[#047A42] dark:text-white dark:group-hover:text-[#4BE09A] transition-colors leading-snug text-left"
                        @click="!product.link && openProductDetail(product)"
                      >
                        {{ product.title }}
                      </component>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                      <span
                        v-if="productOrderLabel(product)"
                        class="px-2 py-0.5 rounded-md bg-[#EAF1F6] border border-[#DDE5ED] text-[11px] font-mono font-bold tabular-nums text-[#1D4ED8] dark:bg-[#17253B] dark:border-[#22324A] dark:text-[#7BA3F5]"
                      >
                        #{{ productOrderLabel(product) }}
                      </span>
                      <button
                        type="button"
                        :title="$t('catalog.feature')"
                        :aria-label="$t('catalog.feature')"
                        class="shrink-0 p-1.5 rounded-lg border border-slate-200 bg-slate-50/70 hover:border-[#00C864] hover:bg-[#00C864] text-[#047A42] hover:text-[#0F1E33] dark:border-white/15 dark:bg-white/5 dark:hover:border-[#4BE09A] dark:hover:bg-[#2FD583] dark:text-slate-200/80 dark:hover:text-[#0F1E33] transition-all cursor-pointer"
                        @click.stop="focusInSpotlight(product)"
                      >
                        <ArrowUpRight class="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p class="text-xs text-slate-600 dark:text-slate-50/85 line-clamp-2 leading-relaxed">
                    {{ product.desc }}
                  </p>
                </div>

                <div class="relative z-10 mt-4 flex items-end justify-between gap-2.5">
                  <component
                    :is="product.link ? NuxtLinkComp : 'button'"
                    :to="product.link"
                    type="button"
                    class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#00C864]/35 bg-slate-50 hover:bg-[#00C864] text-[#047A42] hover:text-[#0F1E33] dark:border-[#4BE09A]/40 dark:bg-[#2FD583]/[0.12] dark:hover:bg-[#2FD583] dark:text-[#4BE09A] dark:hover:text-[#0F1E33] text-[11px] font-bold transition-all shrink-0 cursor-pointer"
                    @click="!product.link && openProductDetail(product)"
                  >
                    <span>{{ $t('catalog.seeMore') }}</span>
                    <ArrowRight class="w-3.5 h-3.5" />
                  </component>
                  <component
                    :is="product.link ? NuxtLinkComp : 'div'"
                    :to="product.link"
                    class="flex-1 max-w-[180px] sm:max-w-[192px] shrink-0 group/screen"
                  >
                    <div class="rounded-t-lg border border-slate-500/35 bg-slate-800 dark:bg-[#0F1E33] p-1 shadow-[0_8px_20px_rgba(0,0,0,0.2)] dark:shadow-[0_8px_20px_rgba(0,0,0,0.45)]">
                      <div class="aspect-[16/10] w-full rounded overflow-hidden bg-white flex items-center justify-center">
                        <img
                          v-if="product.image"
                          :src="product.image"
                          :alt="product.title"
                          class="w-full h-full object-contain p-1 group-hover:scale-105 transition-transform duration-500"
                          loading="lazy"
                          decoding="async"
                          @error="handleImageError"
                        >
                        <Cpu v-else class="size-7 text-[#047A42]" />
                      </div>
                    </div>
                    <div class="mx-auto h-1.5 w-[106%] -ml-[3%] rounded-b-md bg-gradient-to-r from-slate-600 via-slate-300 to-slate-600 opacity-85" />
                  </component>
                </div>
              </article>
            </div>

            <!-- Center Column: Spotlight Hero Pedestal Card + Bottom Wide Bento Card (matching Reference 2) -->
            <div class="lg:col-span-6 flex flex-col gap-5">
              <article
                class="spotlight-glass-card tilt-card flex-1 rounded-3xl p-6 sm:p-7 flex flex-col justify-between relative overflow-hidden group"
                :style="cardTiltStyle('spotlight')"
                @mousemove="onCardMouseMove($event, 'spotlight')"
                @mouseleave="onCardMouseLeave('spotlight')"
              >
                <div
                  v-if="cardCoords['spotlight']?.active"
                  aria-hidden="true"
                  class="pointer-events-none absolute inset-0"
                  :style="{
                    background: `radial-gradient(360px circle at ${cardCoords['spotlight'].x}px ${cardCoords['spotlight'].y}px, rgba(0, 255, 136, 0.18), transparent 65%), linear-gradient(115deg, transparent 35%, rgba(255,255,255,0.08) ${cardCoords['spotlight'].gx}%, transparent 75%)`
                  }"
                />

                <div class="relative z-10 flex items-center justify-between gap-2 pb-4 border-b border-white/10">
                  <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2FD583] text-[#0F1E33] text-[11px] font-bold">
                    <span>{{ spotlightProduct.category }}</span>
                  </span>
                  <span class="text-[11px] font-mono text-slate-100/80">
                    {{ String(spotlightIndex + 1).padStart(2, '0') }} / {{ String(displayedProducts.slice(0, 6).length).padStart(2, '0') }}
                  </span>
                </div>

                <div class="relative z-10 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center my-auto py-4">
                  <div class="sm:col-span-5 space-y-4">
                    <div class="flex items-start gap-3">
                      <span class="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
                        <component :is="categoryIcon(spotlightProduct.category)" class="w-5 h-5 text-[#4BE09A]" />
                      </span>
                      <h3 class="text-lg sm:text-xl font-black text-white leading-snug">
                        {{ spotlightProduct.title }}
                      </h3>
                    </div>

                    <p class="text-xs sm:text-sm text-slate-50/95 leading-relaxed">
                      {{ spotlightProduct.desc }}
                    </p>

                    <div class="flex flex-wrap items-center gap-2 pt-1">
                      <NuxtLink
                        v-if="spotlightProduct.link"
                        :to="spotlightProduct.link"
                        class="magnetic-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold bg-[#2FD583] hover:bg-[#4BE09A] text-[#0F1E33] shadow-lg active:scale-95"
                        :style="magneticStyle('spot-detail')"
                        @mousemove="onMagneticMove($event, 'spot-detail')"
                        @mouseleave="onMagneticLeave('spot-detail')"
                      >
                        <span>{{ $t('catalog.details') }}</span>
                        <ArrowRight class="w-3.5 h-3.5" />
                      </NuxtLink>
                      <button
                        v-else
                        type="button"
                        class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold bg-[#2FD583] hover:bg-[#4BE09A] text-[#0F1E33] shadow-lg cursor-pointer"
                        @click="openProductDetail(spotlightProduct)"
                      >
                        <span>{{ $t('catalog.details') }}</span>
                        <ArrowRight class="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <!-- Laptop Mockup Frame on Glowing Emerald Pedestal -->
                  <div class="sm:col-span-7 relative pt-2">
                    <component
                      :is="spotlightProduct.link ? NuxtLinkComp : 'div'"
                      :to="spotlightProduct.link"
                      class="block relative z-10"
                    >
                      <div class="rounded-t-xl border-2 border-[#4BE09A]/45 bg-[#0F1E33] p-1.5 shadow-[0_18px_45px_rgba(0,0,0,0.65)]">
                        <div class="aspect-[16/10] w-full rounded-lg overflow-hidden bg-white flex items-center justify-center">
                          <img
                            v-if="spotlightProduct.image"
                            :src="spotlightProduct.image"
                            :alt="spotlightProduct.title"
                            class="w-full h-full object-contain p-1.5 group-hover:scale-105 transition-transform duration-700"
                            @error="handleImageError"
                          >
                          <Cpu v-else class="size-12 text-[#047A42]" />
                        </div>
                      </div>
                      <div class="mx-auto h-2 w-[108%] -ml-[4%] rounded-b-lg bg-gradient-to-r from-slate-700 via-slate-300 to-slate-700 shadow-lg" />
                    </component>
                    <!-- 3D Glowing Emerald Pedestal Stage -->
                    <div aria-hidden="true" class="relative mx-auto -mt-1 w-11/12">
                      <div class="h-4 w-full rounded-[50%] bg-gradient-to-b from-[#2FD583]/35 to-slate-950/80 border border-[#4BE09A]/45 shadow-[0_0_30px_rgba(47,213,131,0.22)]" />
                      <div class="mx-auto h-3 w-10/12 bg-gradient-to-b from-slate-900/70 to-transparent rounded-b-full blur-[2px]" />
                    </div>
                  </div>
                </div>

                <!-- Centered Spotlight Switcher Controls (< • • • >) -->
                <div class="relative z-10 mt-4 pt-3 flex items-center justify-center gap-2.5">
                  <button
                    type="button"
                    :aria-label="$t('catalog.prev')"
                    class="w-8 h-8 rounded-full border border-white/30 bg-white/10 hover:bg-[#2FD583] text-white hover:text-[#0F1E33] flex items-center justify-center transition-all cursor-pointer"
                    @click="cycleSpotlight(-1)"
                  >
                    <ChevronLeft class="w-4 h-4" />
                  </button>
                  <div class="flex items-center gap-1.5 px-1">
                    <button
                      v-for="(_, idx) in displayedProducts.slice(0, 6)"
                      :key="idx"
                      type="button"
                      :aria-label="$t('catalog.pickFeatured', { n: idx + 1 })"
                      :class="[
                        'h-2 rounded-full transition-all cursor-pointer',
                        spotlightIndex === idx ? 'w-5 bg-[#2FD583] shadow-[0_0_8px_#4BE09A]' : 'w-2 bg-white/35 hover:bg-white/65'
                      ]"
                      @click="spotlightIndex = idx"
                    />
                  </div>
                  <button
                    type="button"
                    :aria-label="$t('catalog.next')"
                    class="w-8 h-8 rounded-full border border-white/30 bg-white/10 hover:bg-[#2FD583] text-white hover:text-[#0F1E33] flex items-center justify-center transition-all cursor-pointer"
                    @click="cycleSpotlight(1)"
                  >
                    <ChevronRight class="w-4 h-4" />
                  </button>
                </div>
              </article>

              <!-- Bottom Center Wide Bento Card (6th item in Bento Stage) -->
              <article
                v-if="bentoCenterBottom"
                class="bento-glass-card bg-white dark:bg-[#111C2E] border border-slate-200 dark:border-white/10 shadow-[0_4px_20px_rgba(15,23,42,0.05)] dark:shadow-[0_12px_30px_rgba(0,0,0,0.45)] hover:border-slate-300 dark:hover:border-[#4BE09A]/50 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-5 group cursor-pointer relative overflow-hidden"
                @mousemove="onCardMouseMove($event, 'center-bottom')"
                @mouseleave="onCardMouseLeave('center-bottom')"
              >
                <div
                  v-if="cardCoords['center-bottom']?.active"
                  aria-hidden="true"
                  class="pointer-events-none absolute inset-0"
                  :style="{
                    background: `radial-gradient(280px circle at ${cardCoords['center-bottom'].x}px ${cardCoords['center-bottom'].y}px, rgba(29, 78, 216, 0.07), transparent 70%)`
                  }"
                />
                <div class="relative z-10 space-y-2.5 flex-1 min-w-0">
                  <div class="flex items-start justify-between gap-2">
                    <div class="flex items-start gap-2.5 min-w-0">
                      <span :class="['rounded-xl border flex items-center justify-center shrink-0 mt-0.5 transition-transform group-hover:scale-110', 'w-9 h-9', categoryTone(bentoCenterBottom.category)]">
                        <component :is="categoryIcon(bentoCenterBottom.category)" class="w-4 h-4" />
                      </span>
                      <component
                        :is="bentoCenterBottom.link ? NuxtLinkComp : 'button'"
                        :to="bentoCenterBottom.link"
                        type="button"
                        class="text-sm sm:text-base font-extrabold text-slate-900 group-hover:text-[#047A42] dark:text-white dark:group-hover:text-[#4BE09A] transition-colors leading-snug text-left"
                        @click="!bentoCenterBottom.link && openProductDetail(bentoCenterBottom)"
                      >
                        {{ bentoCenterBottom.title }}
                      </component>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                      <span
                        v-if="productOrderLabel(bentoCenterBottom)"
                        class="px-2 py-0.5 rounded-md bg-[#EAF1F6] border border-[#DDE5ED] text-[11px] font-mono font-bold tabular-nums text-[#1D4ED8] dark:bg-[#17253B] dark:border-[#22324A] dark:text-[#7BA3F5]"
                      >
                        #{{ productOrderLabel(bentoCenterBottom) }}
                      </span>
                      <button
                        type="button"
                        :title="$t('catalog.feature')"
                        :aria-label="$t('catalog.feature')"
                        class="shrink-0 p-1.5 rounded-lg border border-slate-200 bg-slate-50/70 hover:border-[#00C864] hover:bg-[#00C864] text-[#047A42] hover:text-[#0F1E33] dark:border-white/15 dark:bg-white/5 dark:hover:border-[#4BE09A] dark:hover:bg-[#2FD583] dark:text-slate-200/80 dark:hover:text-[#0F1E33] transition-all cursor-pointer"
                        @click.stop="focusInSpotlight(bentoCenterBottom)"
                      >
                        <ArrowUpRight class="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p class="text-xs text-slate-600 dark:text-slate-50/85 line-clamp-2 leading-relaxed">
                    {{ bentoCenterBottom.desc }}
                  </p>
                  <component
                    :is="bentoCenterBottom.link ? NuxtLinkComp : 'button'"
                    :to="bentoCenterBottom.link"
                    type="button"
                    class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#00C864]/35 bg-slate-50 hover:bg-[#00C864] text-[#047A42] hover:text-[#0F1E33] dark:border-[#4BE09A]/40 dark:bg-[#2FD583]/[0.12] dark:hover:bg-[#2FD583] dark:text-[#4BE09A] dark:hover:text-[#0F1E33] text-[11px] font-bold transition-all cursor-pointer"
                    @click="!bentoCenterBottom.link && openProductDetail(bentoCenterBottom)"
                  >
                    <span>{{ $t('catalog.seeMore') }}</span>
                    <ArrowRight class="w-3.5 h-3.5" />
                  </component>
                </div>

                <component
                  :is="bentoCenterBottom.link ? NuxtLinkComp : 'div'"
                  :to="bentoCenterBottom.link"
                  class="relative z-10 w-full sm:w-52 shrink-0"
                >
                  <div class="rounded-t-lg border border-slate-500/35 bg-slate-800 dark:bg-[#0F1E33] p-1 shadow-lg">
                    <div class="aspect-[16/10] w-full rounded overflow-hidden bg-white flex items-center justify-center">
                      <img
                        v-if="bentoCenterBottom.image"
                        :src="bentoCenterBottom.image"
                        :alt="bentoCenterBottom.title"
                        class="w-full h-full object-contain p-1 group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                        decoding="async"
                        @error="handleImageError"
                      >
                      <Cpu v-else class="size-7 text-[#047A42]" />
                    </div>
                  </div>
                  <div class="mx-auto h-1.5 w-[106%] -ml-[3%] rounded-b-md bg-gradient-to-r from-slate-600 via-slate-300 to-slate-600 opacity-85" />
                </component>
              </article>
            </div>

            <!-- Right Flanking Bento Column -->
            <div class="lg:col-span-3 flex flex-col gap-5">
              <article
                v-for="product in bentoRight"
                :key="product.link || product.title"
                class="bento-glass-card bg-white dark:bg-[#111C2E] border border-slate-200 dark:border-white/10 shadow-[0_4px_20px_rgba(15,23,42,0.05)] dark:shadow-[0_12px_30px_rgba(0,0,0,0.45)] hover:border-slate-300 dark:hover:border-[#4BE09A]/50 flex-1 rounded-2xl p-5 flex flex-col justify-between group cursor-pointer relative overflow-hidden"
                @mousemove="onCardMouseMove($event, product.link || product.title)"
                @mouseleave="onCardMouseLeave(product.link || product.title)"
              >
                <div
                  v-if="cardCoords[product.link || product.title]?.active"
                  aria-hidden="true"
                  class="pointer-events-none absolute inset-0 transition-opacity duration-300"
                  :style="{
                    background: `radial-gradient(240px circle at ${cardCoords[product.link || product.title].x}px ${cardCoords[product.link || product.title].y}px, rgba(29, 78, 216, 0.07), transparent 70%)`
                  }"
                />
                <div class="relative z-10 space-y-2">
                  <div class="flex items-start justify-between gap-2">
                    <div class="flex items-start gap-2 min-w-0">
                      <span :class="['rounded-xl border flex items-center justify-center shrink-0 mt-0.5 transition-transform group-hover:scale-110', 'w-8 h-8', categoryTone(product.category)]">
                        <component :is="categoryIcon(product.category)" class="w-4 h-4" />
                      </span>
                      <component
                        :is="product.link ? NuxtLinkComp : 'button'"
                        :to="product.link"
                        type="button"
                        class="text-sm sm:text-base font-extrabold text-slate-900 group-hover:text-[#047A42] dark:text-white dark:group-hover:text-[#4BE09A] transition-colors leading-snug text-left"
                        @click="!product.link && openProductDetail(product)"
                      >
                        {{ product.title }}
                      </component>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                      <span
                        v-if="productOrderLabel(product)"
                        class="px-2 py-0.5 rounded-md bg-[#EAF1F6] border border-[#DDE5ED] text-[11px] font-mono font-bold tabular-nums text-[#1D4ED8] dark:bg-[#17253B] dark:border-[#22324A] dark:text-[#7BA3F5]"
                      >
                        #{{ productOrderLabel(product) }}
                      </span>
                      <button
                        type="button"
                        :title="$t('catalog.feature')"
                        :aria-label="$t('catalog.feature')"
                        class="shrink-0 p-1.5 rounded-lg border border-slate-200 bg-slate-50/70 hover:border-[#00C864] hover:bg-[#00C864] text-[#047A42] hover:text-[#0F1E33] dark:border-white/15 dark:bg-white/5 dark:hover:border-[#4BE09A] dark:hover:bg-[#2FD583] dark:text-slate-200/80 dark:hover:text-[#0F1E33] transition-all cursor-pointer"
                        @click.stop="focusInSpotlight(product)"
                      >
                        <ArrowUpRight class="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p class="text-xs text-slate-600 dark:text-slate-50/85 line-clamp-2 leading-relaxed">
                    {{ product.desc }}
                  </p>
                </div>

                <div class="relative z-10 mt-4 flex items-end justify-between gap-2.5">
                  <component
                    :is="product.link ? NuxtLinkComp : 'button'"
                    :to="product.link"
                    type="button"
                    class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#00C864]/35 bg-slate-50 hover:bg-[#00C864] text-[#047A42] hover:text-[#0F1E33] dark:border-[#4BE09A]/40 dark:bg-[#2FD583]/[0.12] dark:hover:bg-[#2FD583] dark:text-[#4BE09A] dark:hover:text-[#0F1E33] text-[11px] font-bold transition-all shrink-0 cursor-pointer"
                    @click="!product.link && openProductDetail(product)"
                  >
                    <span>{{ $t('catalog.seeMore') }}</span>
                    <ArrowRight class="w-3.5 h-3.5" />
                  </component>
                  <component
                    :is="product.link ? NuxtLinkComp : 'div'"
                    :to="product.link"
                    class="flex-1 max-w-[180px] sm:max-w-[192px] shrink-0 group/screen"
                  >
                    <div class="rounded-t-lg border border-slate-500/35 bg-slate-800 dark:bg-[#0F1E33] p-1 shadow-[0_8px_20px_rgba(0,0,0,0.2)] dark:shadow-[0_8px_20px_rgba(0,0,0,0.45)]">
                      <div class="aspect-[16/10] w-full rounded overflow-hidden bg-white flex items-center justify-center">
                        <img
                          v-if="product.image"
                          :src="product.image"
                          :alt="product.title"
                          class="w-full h-full object-contain p-1 group-hover:scale-105 transition-transform duration-500"
                          loading="lazy"
                          decoding="async"
                          @error="handleImageError"
                        >
                        <Cpu v-else class="size-7 text-[#047A42]" />
                      </div>
                    </div>
                    <div class="mx-auto h-1.5 w-[106%] -ml-[3%] rounded-b-md bg-gradient-to-r from-slate-600 via-slate-300 to-slate-600 opacity-85" />
                  </component>
                </div>
              </article>
            </div>
          </div>

          <!-- Uniform Product Showcase Grid (Default balanced view + Remaining items) -->
          <div v-if="extraProducts.length" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <article
              v-for="product in extraProducts"
              :key="product.link || product.title"
              class="bento-glass-card bg-white dark:bg-[#111C2E] border border-slate-200 dark:border-white/10 shadow-[0_4px_20px_rgba(15,23,42,0.05)] dark:shadow-[0_12px_30px_rgba(0,0,0,0.45)] hover:border-slate-300 dark:hover:border-[#4BE09A]/50 rounded-2xl p-5 sm:p-6 flex flex-col justify-between group relative overflow-hidden"
              :style="{ borderColor: `${product.accentColor || '#00C864'}45` }"
              @mousemove="onCardMouseMove($event, 'grid-' + (product.link || product.title))"
              @mouseleave="onCardMouseLeave('grid-' + (product.link || product.title))"
            >
              <div
                aria-hidden="true"
                class="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full blur-2xl opacity-20 group-hover:opacity-40 transition-opacity duration-300"
                :style="{ backgroundColor: product.accentColor || '#00C864' }"
              />
              <div
                v-if="cardCoords['grid-' + (product.link || product.title)]?.active"
                aria-hidden="true"
                class="pointer-events-none absolute inset-0"
                :style="{
                  background: `radial-gradient(280px circle at ${cardCoords['grid-' + (product.link || product.title)].x}px ${cardCoords['grid-' + (product.link || product.title)].y}px, ${product.glowColor || 'rgba(0, 200, 100, 0.14)'}, transparent 70%)`
                }"
              />

              <!-- Top: Icon + Full Readable Title + Focus Button -->
              <div class="relative z-10 space-y-2.5">
                <div class="flex items-start justify-between gap-2.5">
                  <div class="flex items-start gap-2.5 min-w-0">
                    <span
                      class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border mt-0.5"
                      :style="{
                        backgroundColor: `${product.accentColor || '#00C864'}18`,
                        borderColor: `${product.accentColor || '#00C864'}45`
                      }"
                    >
                      <component :is="categoryIcon(product.category)" class="w-4 h-4" :style="{ color: product.accentColor || '#00C864' }" />
                    </span>
                    <component
                      :is="product.link ? NuxtLinkComp : 'button'"
                      :to="product.link"
                      type="button"
                      class="text-base sm:text-lg font-extrabold text-slate-900 group-hover:text-[#047A42] dark:text-white dark:group-hover:text-[#4BE09A] transition-colors leading-snug text-left"
                      @click="!product.link && openProductDetail(product)"
                    >
                      {{ product.title }}
                    </component>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <span
                      v-if="productOrderLabel(product)"
                      class="px-2 py-0.5 rounded-md bg-[#EAF1F6] border border-[#DDE5ED] text-[11px] font-mono font-bold tabular-nums text-[#1D4ED8] dark:bg-[#17253B] dark:border-[#22324A] dark:text-[#7BA3F5]"
                    >
                      #{{ productOrderLabel(product) }}
                    </span>
                    <component
                      :is="product.link ? NuxtLinkComp : 'button'"
                      :to="product.link"
                      type="button"
                      :title="$t('catalog.openPage')"
                      :aria-label="$t('catalog.openPage')"
                      class="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 bg-slate-100 hover:bg-slate-200 text-slate-600 dark:border-white/15 dark:bg-white/10 dark:hover:bg-white/15 dark:text-slate-300 text-[11px] font-semibold transition-colors cursor-pointer"
                      @click.stop="!product.link && openProductDetail(product)"
                    >
                      <span>{{ product.tags?.[0] || $t('catalog.system') }}</span>
                      <ArrowUpRight class="w-3 h-3" />
                    </component>
                  </div>
                </div>

                <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-2 min-h-[2.5rem] leading-relaxed">
                  {{ product.desc }}
                </p>
              </div>

              <!-- Middle: Clean Mini UI Window Preview -->
              <component
                :is="product.link ? NuxtLinkComp : 'div'"
                :to="product.link"
                class="relative z-10 my-4 block rounded-xl border border-slate-200/90 dark:border-white/15 bg-[#F8FAFC] dark:bg-[#111C2E] overflow-hidden shadow-inner group/screen"
              >
                <div class="flex items-center justify-between px-3 py-1.5 bg-slate-100/90 dark:bg-white/5 border-b border-slate-200/80 dark:border-white/10">
                  <div class="flex items-center gap-1">
                    <span class="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-white/30" />
                    <span class="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-white/30" />
                    <span class="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-white/30" />
                  </div>
                  <span class="text-[10px] font-mono text-slate-400 truncate max-w-[140px]">
                    {{ product.category }}
                  </span>
                </div>
                <div class="aspect-[16/10] w-full bg-white flex items-center justify-center p-2.5">
                  <img
                    v-if="product.image"
                    :src="product.image"
                    :alt="product.title"
                    class="w-full h-full object-contain group-hover/screen:scale-[1.03] transition-transform duration-500"
                    loading="lazy"
                    decoding="async"
                    @error="handleImageError"
                  >
                  <Cpu v-else class="size-10 text-slate-400" />
                </div>
              </component>

              <!-- Bottom: Consistent Action Bar -->
              <div class="relative z-10 pt-3 border-t border-slate-200/80 dark:border-white/10 flex items-center justify-between gap-2">
                <NuxtLink
                  v-if="product.link"
                  :to="product.link"
                  class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-50 hover:bg-[#00C864] text-[#047A42] hover:text-[#0F1E33] border border-slate-200 dark:bg-[#2FD583]/[0.12] dark:hover:bg-[#2FD583] dark:text-[#4BE09A] dark:hover:text-[#0F1E33] dark:border-[#4BE09A]/35 text-xs font-bold transition-all"
                >
                  <span>{{ $t('catalog.details') }}</span>
                  <ArrowRight class="w-3.5 h-3.5" />
                </NuxtLink>
                <button
                  v-else
                  type="button"
                  class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-50 hover:bg-[#00C864] text-[#047A42] hover:text-[#0F1E33] border border-slate-200 dark:bg-[#2FD583]/[0.12] dark:hover:bg-[#2FD583] dark:text-[#4BE09A] dark:hover:text-[#0F1E33] dark:border-[#4BE09A]/35 text-xs font-bold transition-all cursor-pointer"
                  @click="openProductDetail(product)"
                >
                  <span>{{ $t('catalog.details') }}</span>
                  <ArrowRight class="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  class="px-3.5 py-1.5 rounded-full text-xs font-semibold text-slate-600 hover:text-[#047A42] hover:bg-slate-50 dark:text-slate-200/80 dark:hover:text-[#4BE09A] dark:hover:bg-white/10 transition-all cursor-pointer"
                  @click="inquireProduct(product.title)"
                >
                  {{ $t('catalog.askThis') }}
                </button>
              </div>
            </article>
          </div>
        </div>
      </Transition>
      <!-- =========================================================
           4. BOTTOM PAGINATION BAR (< >)
      ========================================================== -->
      <div
        v-if="totalPages > 1"
        class="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-slate-200/80 dark:border-white/10"
      >
        <div class="text-xs font-mono text-slate-600 dark:text-slate-200/70">
          {{ $t('catalog.showing', { from: ((currentPage - 1) * itemsPerPage) + 1, to: Math.min(currentPage * itemsPerPage, filteredProducts.length), total: filteredProducts.length }) }}
        </div>

        <div class="flex items-center gap-2 p-1.5 px-3 rounded-full bg-white border border-slate-200 shadow-sm dark:bg-white/5 dark:border-white/15 sm:ml-auto">
          <button
            type="button"
            :disabled="currentPage === 1"
            :aria-label="$t('catalog.back')"
            :title="$t('catalog.back')"
            class="w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer disabled:opacity-30 text-slate-700 hover:bg-[#00C864] hover:text-[#0F1E33] dark:text-white dark:hover:bg-[#2FD583] dark:hover:text-[#0F1E33]"
            @click="prevPage"
          >
            <ChevronLeft class="w-4 h-4" />
          </button>

          <span class="text-xs font-mono font-bold px-2 text-slate-800 dark:text-white select-none">
            {{ currentPage }} / {{ totalPages }}
          </span>

          <button
            type="button"
            :disabled="currentPage === totalPages"
            :aria-label="$t('catalog.forward')"
            :title="$t('catalog.forward')"
            class="w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer disabled:opacity-30 text-slate-700 hover:bg-[#00C864] hover:text-[#0F1E33] dark:text-white dark:hover:bg-[#2FD583] dark:hover:text-[#0F1E33]"
            @click="nextPage"
          >
            <ChevronRight class="w-4 h-4" />
          </button>
        </div>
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
              <h4 class="text-xs font-mono uppercase tracking-wider font-bold text-[#047A42] dark:text-[#4BE09A]">
                {{ $t('catalog.overview') }}
              </h4>
              <p class="text-sm sm:text-base opacity-90 leading-relaxed">
                {{ selectedProduct.detailedDesc }}
              </p>
            </div>

            <!-- Specifications Table -->
            <div v-if="selectedProduct.specs.length" class="mb-6 space-y-3">
              <h4 class="text-xs font-mono uppercase tracking-wider font-bold text-[#047A42] dark:text-[#4BE09A]">
                {{ $t('catalog.specs') }}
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
                    <CheckCircle2 class="w-3.5 h-3.5 text-[#047A42] dark:text-[#4BE09A] flex-shrink-0" />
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
              <div class="text-sm font-mono font-bold text-[#047A42] dark:text-[#4BE09A]">
                {{ $t('catalog.price', { price: selectedProduct.price }) }}
              </div>
              <div class="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                <NuxtLink
                  v-if="selectedProduct.link"
                  :to="selectedProduct.link"
                  class="flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs font-bold bg-[#00C864] hover:bg-[#00a854] text-[#0F1E33] dark:text-[#0A1220] transition-all flex items-center justify-center gap-1.5 shadow-md hover:scale-105 active:scale-95"
                >
                  <span>{{ $t('catalog.fullPage') }}</span>
                  <ArrowUpRight class="w-3.5 h-3.5" />
                </NuxtLink>
                <button
                  type="button"
                  class="flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs font-semibold spatial-glass hover:bg-current/10 transition-all cursor-pointer"
                  @click.stop="closeProductDetail"
                >
                  {{ $t('catalog.close') }}
                </button>
                <button
                  type="button"
                  class="flex-1 sm:flex-none px-5 py-2.5 rounded-xl text-xs font-bold bg-[#00C864] text-[#0F1E33] dark:bg-[#2FD583] dark:text-[#0A1220] hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-[0_8px_24px_rgba(0,200,100,0.3)]"
                  @click="inquireProduct(selectedProduct.title)"
                >
                  <span>{{ $t('catalog.askThis') }}</span>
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
.bento-glass-card {
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.25s ease, box-shadow 0.25s ease, background-color 0.25s ease;
}

.bento-glass-card:hover {
  transform: translateY(-3px);
}

.tilt-card {
  transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.3s ease, box-shadow 0.3s ease;
  will-change: transform;
}

.magnetic-btn {
  transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.25s ease, background-color 0.2s ease, border-color 0.2s ease;
  will-change: transform;
}

.spotlight-glass-card {
  background:
    radial-gradient(420px 260px at 100% 0%, rgba(47, 213, 131, 0.16), transparent 70%),
    linear-gradient(155deg, #1B3358 0%, #13253F 60%, #0F1E33 100%);
  border: 1.5px solid rgba(47, 213, 131, 0.55);
  box-shadow: 0 22px 54px rgba(15, 30, 51, 0.28), 0 4px 16px rgba(15, 30, 51, 0.12);
}

:global(.dark) .spotlight-glass-card {
  background:
    radial-gradient(420px 260px at 100% 0%, rgba(47, 213, 131, 0.14), transparent 70%),
    linear-gradient(155deg, #17294A 0%, #111C2E 60%, #0D172A 100%);
  border-color: rgba(75, 224, 154, 0.45);
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.55);
}

.showroom-noise {
  background-image: radial-gradient(rgba(255, 255, 255, 0.6) 0.5px, transparent 0.5px);
  background-size: 6px 6px;
}

/* Fluid Transition for Category Switching */
.catalog-page-enter-active,
.catalog-page-leave-active {
  transition: opacity 0.22s ease-out, transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}
.catalog-page-enter-from {
  opacity: 0;
  transform: translateY(12px) scale(0.99);
}
.catalog-page-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.99);
}

@media (prefers-reduced-motion: reduce) {
  .bento-glass-card,
  .catalog-page-enter-active,
  .catalog-page-leave-active {
    transition: none !important;
  }
}
</style>
