<script setup lang="ts">
const { t } = useSiteText()
import { ref, computed } from 'vue'
import AppHeader from '~/components/AppHeader.vue'
import ContactFooter from '~/components/ContactFooter.vue'
import {
  Users,
  UserCheck,
  Briefcase,
  Award,
  ShieldCheck,
  ArrowLeft,
  ArrowUpRight,
  Cpu,
  Laptop,
  ShoppingCart,
  Calculator,
  Megaphone,
  TrendingUp,
  Network,
  Server,
  Layers,
  ChevronDown,
  Building2,
  Search,
  GitFork,
  X
} from 'lucide-vue-next'

useHead({
  title: 'แผนผังการบริหาร (Interactive Org Chart) - บริษัท ไอเจนโก้ จำกัด (IGENCO)',
  meta: [
    {
      name: 'description',
      content: 'แผนผังและโครงสร้างการบริหารงานแบบอินเทอร์แอคทีฟ บริษัท ไอเจนโก้ จำกัด (IGENCO) โครงสร้างคล่องตัวและได้มาตรฐานสากล ISO/IEC 29110'
    }
  ]
})

interface OrgNodeDetail {
  id: string
  title: string
  en: string
  badge: string
  icon: any
  image?: string
  desc: string
  responsibilities: string[]
  accent?: string
}

interface DepartmentNode {
  id: string
  name: string
  en: string
  icon: any
  desc: string
  image?: string
  responsibilities: string[]
}

interface DivisionNode {
  id: string
  title: string
  shortTitle: string
  en: string
  color: string
  icon: any
  image?: string
  desc: string
  responsibilities: string[]
  departments: DepartmentNode[]
}

const ceoNode: OrgNodeDetail = {
  id: 'ceo',
  title: 'กรรมการผู้จัดการบริษัท',
  en: 'Managing Director (CEO)',
  badge: 'EXECUTIVE LEADERSHIP',
  icon: Building2,
  image: '/images/about/ceo-avatar.jpg',
  desc: 'กำหนดทิศทางยุทธศาสตร์ นโยบายคุณภาพ การลงทุน และการกำกับดูแลการดำเนินงานให้เป็นไปตามหลักธรรมาภิบาลและมาตรฐานสากล',
  responsibilities: [
    'กำหนดยุทธศาสตร์และเป้าหมายการดำเนินธุรกิจระยะยาว',
    'ควบคุมนโยบายคุณภาพตามมาตรฐานสากล ISO/IEC 29110',
    'ประสานงานพันธมิตรภาครัฐและเอกชนระดับประเทศ (BOI, depa, Software Park)',
    'กำกับดูแลการบริหารจัดการองค์กรภายใต้หลักธรรมาภิบาล'
  ]
}

const divisions: DivisionNode[] = [
  {
    id: 'admin',
    title: 'รองกรรมการสายบริหาร',
    shortTitle: 'สายบริหาร',
    en: 'Deputy Managing Director - Administration',
    color: '#00C864',
    icon: Briefcase,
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
        icon: Users,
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
        icon: UserCheck,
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
        icon: ShoppingCart,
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
        icon: Calculator,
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
    icon: TrendingUp,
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
        icon: Megaphone,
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
        icon: TrendingUp,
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
        icon: Award,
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
    icon: Cpu,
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
        icon: Laptop,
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
        icon: Layers,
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
        icon: Network,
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
        icon: Server,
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
]

const quickHighlights = [
  { icon: Building2, value: '1 CEO', label: 'ผู้บริหารสูงสุดและกำหนดยุทธศาสตร์', accent: false },
  { icon: Network, value: '3 สายงาน', label: 'บริหาร · การขายและการตลาด · สารสนเทศ', accent: true },
  { icon: Users, value: '11 ฝ่าย', label: 'ทีมผู้เชี่ยวชาญเฉพาะด้านครบวงจร', accent: false },
  { icon: ShieldCheck, value: 'ISO 29110', label: 'มาตรฐานวิศวกรรมซอฟต์แวร์สากล', accent: true }
]

const searchQuery = ref('')
const activeDivision = ref<'all' | string>('all')
const viewMode = ref<'tree' | 'grid'>('tree')
const expandedDivisions = ref<Record<string, boolean>>({
  admin: true,
  sales: true,
  tech: true
})
const selectedNode = ref<OrgNodeDetail>(ceoNode)

const filteredDivisions = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return divisions
    .filter(d => activeDivision.value === 'all' || d.id === activeDivision.value)
    .map(div => {
      if (!q) return div
      const divMatches =
        div.title.toLowerCase().includes(q) ||
        div.en.toLowerCase().includes(q) ||
        div.desc.toLowerCase().includes(q)
      const matchingDepts = div.departments.filter(
        dept =>
          dept.name.toLowerCase().includes(q) ||
          dept.en.toLowerCase().includes(q) ||
          dept.desc.toLowerCase().includes(q) ||
          dept.responsibilities.some(r => r.toLowerCase().includes(q))
      )
      if (divMatches) return div
      if (matchingDepts.length > 0) return { ...div, departments: matchingDepts }
      return null
    })
    .filter((d): d is DivisionNode => d !== null)
})

function selectCeo() {
  selectedNode.value = ceoNode
}

function selectDivision(div: DivisionNode) {
  selectedNode.value = {
    id: div.id,
    title: div.title,
    en: div.en,
    badge: `${div.departments.length} แผนกภายใต้สายงาน`,
    icon: div.icon,
    image: div.image,
    desc: div.desc,
    responsibilities: div.responsibilities,
    accent: div.color
  }
}

function selectDepartment(dept: DepartmentNode, div: DivisionNode) {
  selectedNode.value = {
    id: dept.id,
    title: dept.name,
    en: dept.en,
    badge: div.shortTitle,
    icon: dept.icon,
    image: dept.image,
    desc: dept.desc,
    responsibilities: dept.responsibilities,
    accent: div.color
  }
}

function toggleDivision(id: string) {
  expandedDivisions.value[id] = !expandedDivisions.value[id]
}

function setAllExpanded(open: boolean) {
  for (const d of divisions) {
    expandedDivisions.value[d.id] = open
  }
}
</script>

<template>
  <div class="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#020c08] text-[#0F172A] dark:text-[#F1F5F9] transition-colors selection:bg-[#00C864] selection:text-[#022C22]">
    <AppHeader />

    <!-- Modern Emerald Hero Banner -->
    <section class="relative pt-28 sm:pt-32 pb-20 sm:pb-24 bg-gradient-to-br from-[#022C22] via-[#044736] to-[#021e17] text-white overflow-hidden">
      <div aria-hidden="true" class="pointer-events-none absolute inset-0 overflow-hidden">
        <div class="absolute -top-24 left-1/4 w-[520px] h-[320px] rounded-full bg-[#00C864]/20 blur-[120px]" />
        <div class="absolute bottom-0 right-[-80px] w-[420px] h-[280px] rounded-full bg-[#00FF88]/15 blur-[110px]" />
      </div>

      <div class="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 space-y-6">
        <!-- Breadcrumb & Sub-nav -->
        <div class="flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-emerald-100/75">
          <div class="flex items-center gap-2">
            <NuxtLink to="/" class="hover:text-[#00FF88] flex items-center gap-1 transition-colors">
              <ArrowLeft class="w-3.5 h-3.5" />
              <span>หน้าแรก</span>
            </NuxtLink>
            <span>/</span>
            <NuxtLink to="/#about" class="hover:text-[#00FF88] transition-colors">เกี่ยวกับเรา</NuxtLink>
            <span>/</span>
            <span class="text-[#00FF88] font-bold">แผนผังการบริหาร</span>
          </div>

          <div class="hidden sm:flex items-center gap-3 text-[11px]">
            <NuxtLink to="/about/history" class="hover:text-[#00FF88] transition-colors">ประวัติความเป็นมา</NuxtLink>
            <span>•</span>
            <NuxtLink to="/about/policy" class="hover:text-[#00FF88] transition-colors">นโยบายบริษัท</NuxtLink>
            <span>•</span>
            <NuxtLink to="/about/values" class="hover:text-[#00FF88] transition-colors">ค่านิยม SMART</NuxtLink>
          </div>
        </div>

        <div class="max-w-4xl space-y-4 pt-2">
          <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#00FF88]/15 border border-[#00FF88]/30 text-xs font-mono font-bold tracking-[0.18em] uppercase text-[#00FF88]">
            <Network class="w-3.5 h-3.5" />
            <span>ORGANIZATION CHART // แผนผังการบริหาร</span>
          </div>
          <h1 class="text-3xl sm:text-5xl lg:text-[3.25rem] font-display font-black tracking-tight text-white leading-[1.15]">
            {{ t('orgStructure') }}<br class="hidden sm:block">
            {{ t('interactive') }} <span class="text-[#00FF88]">(IGENCO)</span>
          </h1>
          <p class="text-base sm:text-lg text-emerald-100/80 leading-relaxed max-w-3xl">
            คลิกเลือกตำแหน่งหรือฝ่ายงานที่ต้องการเพื่อดูบทบาทหน้าที่และความรับผิดชอบของแต่ละสายงานภายใต้มาตรฐาน ISO/IEC 29110
          </p>
        </div>
      </div>
    </section>

    <main class="flex-1 max-w-[1440px] w-full mx-auto px-5 sm:px-10 lg:px-16 pb-20">
      <!-- Floating Glass Highlights Bar -->
      <div class="relative z-20 -mt-10 sm:-mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-10 sm:mb-12">
        <div
          v-for="stat in quickHighlights"
          :key="stat.label"
          class="rounded-2xl bg-white/95 dark:bg-[#071f16]/95 backdrop-blur-xl border border-emerald-500/20 dark:border-[#00FF88]/20 shadow-[0_12px_32px_rgba(2,44,34,0.08)] dark:shadow-[0_16px_36px_rgba(0,0,0,0.45)] p-5 sm:p-6 space-y-2"
        >
          <div class="flex items-center justify-between">
            <span class="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-[#00FF88]/15 border border-emerald-200 dark:border-[#00FF88]/30 text-[#00A854] dark:text-[#00FF88] flex items-center justify-center">
              <component :is="stat.icon" class="w-4 h-4" />
            </span>
          </div>
          <div
            :class="[
              'text-xl sm:text-2xl lg:text-3xl font-mono font-extrabold tracking-tight',
              stat.accent ? 'text-[#00A854] dark:text-[#00FF88]' : 'text-[#022C22] dark:text-white'
            ]"
          >
            {{ stat.value }}
          </div>
          <div class="text-xs font-medium text-slate-600 dark:text-emerald-100/70">
            {{ stat.label }}
          </div>
        </div>
      </div>

      <!-- Interactive Filter & View Toolbar -->
      <div class="mb-8 p-4 rounded-2xl bg-white dark:bg-[#071c14] border border-slate-200/90 dark:border-white/10 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <!-- Division Filter Pills -->
        <div class="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            :class="[
              'px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer',
              activeDivision === 'all'
                ? 'bg-[#00C864] text-[#022C22] dark:bg-[#00FF88] dark:text-[#020806] shadow-sm'
                : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10'
            ]"
            @click="activeDivision = 'all'"
          >
            ทั้งหมด (3 สายงาน)
          </button>
          <button
            v-for="div in divisions"
            :key="div.id"
            type="button"
            :class="[
              'px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer',
              activeDivision === div.id
                ? 'bg-[#00C864] text-[#022C22] dark:bg-[#00FF88] dark:text-[#020806] shadow-sm'
                : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10'
            ]"
            @click="activeDivision = div.id; expandedDivisions[div.id] = true"
          >
            {{ div.shortTitle }}
          </button>
        </div>

        <!-- Search + View Switcher + Expand/Collapse -->
        <div class="flex flex-wrap items-center gap-2.5">
          <div class="relative flex-1 sm:w-60 sm:flex-none">
            <Search class="w-3.5 h-3.5 text-[#00A854] dark:text-[#00FF88] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="ค้นหาฝ่าย, ตำแหน่ง, หน้าที่..."
              class="w-full pl-8 pr-16 py-2 rounded-xl bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/15 text-xs focus:outline-none focus:border-[#00C864]"
            >
            <VoiceInputButton search @transcript="searchQuery = $event" />
            <button
              v-if="searchQuery"
              type="button"
              class="absolute right-10 top-1/2 -translate-y-1/2 opacity-50 hover:opacity-100 cursor-pointer"
              aria-label="ล้างคำค้นหา"
              @click="searchQuery = ''"
            >
              <X class="w-3.5 h-3.5" />
            </button>
          </div>

          <div class="flex items-center rounded-xl bg-slate-100 dark:bg-white/5 p-1">
            <button
              type="button"
              :class="[
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer',
                viewMode === 'tree' ? 'bg-white dark:bg-[#071c14] text-[#00A854] dark:text-[#00FF88] shadow-sm' : 'opacity-65 hover:opacity-100'
              ]"
              @click="viewMode = 'tree'"
            >
              <GitFork class="w-3.5 h-3.5" />
              <span>ผังโครงสร้าง</span>
            </button>
            <button
              type="button"
              :class="[
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer',
                viewMode === 'grid' ? 'bg-white dark:bg-[#071c14] text-[#00A854] dark:text-[#00FF88] shadow-sm' : 'opacity-65 hover:opacity-100'
              ]"
              @click="viewMode = 'grid'"
            >
              <BrandIcon name="grid" class="w-3.5 h-3.5" />
              <span>มุมมองการ์ด</span>
            </button>
          </div>

          <div v-if="viewMode === 'tree'" class="hidden sm:flex items-center gap-1">
            <button
              type="button"
              class="px-2.5 py-2 rounded-xl border border-slate-200 dark:border-white/15 text-[11px] font-bold hover:border-[#00C864] cursor-pointer"
              @click="setAllExpanded(true)"
            >
              กางทั้งหมด
            </button>
            <button
              type="button"
              class="px-2.5 py-2 rounded-xl border border-slate-200 dark:border-white/15 text-[11px] font-bold hover:border-[#00C864] cursor-pointer"
              @click="setAllExpanded(false)"
            >
              ย่อทั้งหมด
            </button>
          </div>
        </div>
      </div>

      <!-- Main Workspace: Interactive Chart (Left) + Inspector & About Nav (Right) -->
      <div class="pb-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start border-b border-slate-200/80 dark:border-white/10">
        <!-- Left Column: Interactive Org Tree / Grid -->
        <div class="lg:col-span-8 space-y-6">
          <!-- TREE MODE -->
          <div v-if="viewMode === 'tree'" class="space-y-6">
            <!-- CEO Apex Node -->
            <div class="flex flex-col items-center">
              <button
                type="button"
                :class="[
                  'w-full max-w-md p-5 rounded-3xl border text-left transition-all cursor-pointer flex items-center gap-4 shadow-sm',
                  selectedNode.id === 'ceo'
                    ? 'bg-gradient-to-br from-emerald-50 to-white dark:from-[#0a2b1d] dark:to-[#071c14] border-[#00C864] ring-2 ring-[#00C864]/30 shadow-md'
                    : 'bg-white dark:bg-[#071c14] border-slate-200/90 dark:border-white/10 hover:border-[#00C864]/60'
                ]"
                @click="selectCeo"
              >
                <div class="w-14 h-14 rounded-2xl overflow-hidden bg-emerald-100 dark:bg-[#00FF88]/15 border border-[#00C864]/30 shrink-0 flex items-center justify-center">
                  <img v-if="ceoNode.image" :src="ceoNode.image" :alt="ceoNode.title" class="w-full h-full object-cover">
                  <BrandIcon name="office" v-else class="w-6 h-6 text-[#00A854]" />
                </div>
                <div class="min-w-0 flex-1">
                  <div class="text-[10px] font-mono font-bold uppercase tracking-wider text-[#00A854] dark:text-[#00FF88]">
                    {{ ceoNode.badge }}
                  </div>
                  <div class="text-base sm:text-lg font-extrabold text-[#022C22] dark:text-white truncate">
                    {{ ceoNode.title }}
                  </div>
                  <div class="text-xs font-mono opacity-60 truncate">{{ ceoNode.en }}</div>
                </div>
              </button>

              <!-- Vertical Stem -->
              <div class="w-0.5 h-6 bg-gradient-to-b from-[#00C864] to-slate-300 dark:to-white/20" />
            </div>

            <!-- Empty Search State -->
            <div v-if="filteredDivisions.length === 0" class="p-10 rounded-3xl bg-white dark:bg-[#071c14] border border-slate-200 dark:border-white/10 text-center space-y-2">
              <p class="text-sm font-bold">ไม่พบสายงานหรือฝ่ายที่ตรงกับ "{{ searchQuery }}"</p>
              <button type="button" class="text-xs font-bold text-[#00A854] hover:underline cursor-pointer" @click="searchQuery = ''; activeDivision = 'all'">
                แสดงโครงสร้างทั้งหมด
              </button>
            </div>

            <!-- Divisions Columns -->
            <div v-else class="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
              <div
                v-for="div in filteredDivisions"
                :key="div.id"
                class="rounded-3xl bg-white dark:bg-[#071c14] border border-slate-200/90 dark:border-white/10 shadow-sm overflow-hidden flex flex-col"
              >
                <!-- Colored Top Accent -->
                <div class="h-1.5 w-full" :style="{ backgroundColor: div.color }" />

                <!-- Division Header (Clickable to Inspect) -->
                <div class="p-4 border-b border-slate-100 dark:border-white/10 space-y-3">
                  <div
                    role="button"
                    tabindex="0"
                    :class="[
                      'p-3 rounded-2xl border transition-all cursor-pointer flex items-start gap-3',
                      selectedNode.id === div.id
                        ? 'bg-emerald-50/80 dark:bg-[#00FF88]/10 border-[#00C864]'
                        : 'bg-slate-50/70 dark:bg-white/[0.03] border-transparent hover:border-slate-200 dark:hover:border-white/15'
                    ]"
                    @click="selectDivision(div)"
                    @keydown.enter="selectDivision(div)"
                  >
                    <div
                      class="w-10 h-10 rounded-xl overflow-hidden shrink-0 flex items-center justify-center border"
                      :style="{ backgroundColor: `${div.color}15`, borderColor: `${div.color}35`, color: div.color }"
                    >
                      <img v-if="div.image" :src="div.image" :alt="div.title" class="w-full h-full object-cover">
                      <component :is="div.icon" v-else class="w-5 h-5" />
                    </div>
                    <div class="min-w-0 flex-1">
                      <div class="text-sm font-extrabold text-[#022C22] dark:text-white leading-snug">
                        {{ div.title }}
                      </div>
                      <div class="text-[10px] font-mono opacity-55 truncate mt-0.5">{{ div.en }}</div>
                    </div>
                  </div>

                  <div class="flex items-center justify-between px-1">
                    <span class="text-[11px] font-mono font-bold opacity-60">
                      {{ div.departments.length }} ฝ่ายงาน
                    </span>
                    <button
                      type="button"
                      class="inline-flex items-center gap-1 text-[11px] font-bold text-[#00A854] dark:text-[#00FF88] hover:underline cursor-pointer"
                      @click="toggleDivision(div.id)"
                    >
                      <span>{{ expandedDivisions[div.id] || searchQuery ? 'ซ่อนฝ่าย' : 'แสดงฝ่าย' }}</span>
                      <ChevronDown
                        class="w-3.5 h-3.5 transition-transform duration-200"
                        :class="{ 'rotate-180': expandedDivisions[div.id] || searchQuery }"
                      />
                    </button>
                  </div>
                </div>

                <!-- Departments Tree List -->
                <div
                  v-if="expandedDivisions[div.id] || searchQuery"
                  class="p-3.5 space-y-2 bg-slate-50/40 dark:bg-black/15"
                >
                  <button
                    v-for="dept in div.departments"
                    :key="dept.id"
                    type="button"
                    :class="[
                      'w-full p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3',
                      selectedNode.id === dept.id
                        ? 'bg-white dark:bg-[#0a2b1d] border-[#00C864] ring-1 ring-[#00C864]/40 shadow-sm'
                        : 'bg-white/80 dark:bg-white/[0.03] border-slate-200/70 dark:border-white/10 hover:border-[#00C864]/50'
                    ]"
                    @click="selectDepartment(dept, div)"
                  >
                    <span
                      class="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border"
                      :style="{ backgroundColor: `${div.color}15`, borderColor: `${div.color}30`, color: div.color }"
                    >
                      <component :is="dept.icon" class="w-4 h-4" />
                    </span>
                    <div class="min-w-0 flex-1">
                      <div class="text-xs font-bold text-[#022C22] dark:text-white truncate">
                        {{ dept.name }}
                      </div>
                      <div class="text-[10px] font-mono opacity-55 truncate">{{ dept.en }}</div>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- GRID DIRECTORY MODE -->
          <div v-else class="space-y-6">
            <div v-if="filteredDivisions.length === 0" class="p-10 rounded-3xl bg-white dark:bg-[#071c14] border border-slate-200 dark:border-white/10 text-center space-y-2">
              <p class="text-sm font-bold">ไม่พบสายงานหรือฝ่ายที่ตรงกับ "{{ searchQuery }}"</p>
              <button type="button" class="text-xs font-bold text-[#00A854] hover:underline cursor-pointer" @click="searchQuery = ''; activeDivision = 'all'">
                แสดงโครงสร้างทั้งหมด
              </button>
            </div>

            <div
              v-for="div in filteredDivisions"
              :key="div.id"
              class="rounded-3xl bg-white dark:bg-[#071c14] border border-slate-200/90 dark:border-white/10 p-5 sm:p-6 shadow-sm space-y-4"
            >
              <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-white/10 pb-3">
                <div class="flex items-center gap-3">
                  <span
                    class="w-9 h-9 rounded-xl flex items-center justify-center border"
                    :style="{ backgroundColor: `${div.color}15`, borderColor: `${div.color}35`, color: div.color }"
                  >
                    <component :is="div.icon" class="w-4 h-4" />
                  </span>
                  <div>
                    <h2 class="text-base font-extrabold text-[#022C22] dark:text-white">{{ div.title }}</h2>
                    <div class="text-[11px] font-mono opacity-55">{{ div.en }}</div>
                  </div>
                </div>
                <button
                  type="button"
                  class="text-xs font-bold text-[#00A854] dark:text-[#00FF88] hover:underline cursor-pointer"
                  @click="selectDivision(div)"
                >
                  ดูรายละเอียดสายงาน
                </button>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  v-for="dept in div.departments"
                  :key="dept.id"
                  type="button"
                  :class="[
                    'p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3',
                    selectedNode.id === dept.id
                      ? 'bg-emerald-50/70 dark:bg-[#00FF88]/10 border-[#00C864]'
                      : 'bg-slate-50/80 dark:bg-white/[0.03] border-slate-200/70 dark:border-white/10 hover:border-[#00C864]/50'
                  ]"
                  @click="selectDepartment(dept, div)"
                >
                  <span
                    class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border mt-0.5"
                    :style="{ backgroundColor: `${div.color}15`, borderColor: `${div.color}30`, color: div.color }"
                  >
                    <component :is="dept.icon" class="w-4 h-4" />
                  </span>
                  <div class="min-w-0 flex-1 space-y-1">
                    <div class="text-sm font-bold text-[#022C22] dark:text-white">{{ dept.name }}</div>
                    <div class="text-[11px] font-mono opacity-55">{{ dept.en }}</div>
                    <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">{{ dept.desc }}</p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Column: Sticky Inspector + About Side Navigation -->
        <div class="lg:col-span-4 space-y-6 lg:sticky lg:top-32">
          <!-- Selected Node Detail Inspector -->
          <div class="p-6 rounded-3xl bg-white dark:bg-[#071c14] border border-[#00C864]/35 shadow-sm space-y-4">
            <div class="flex items-center justify-between border-b border-slate-200/80 dark:border-white/10 pb-3">
              <span class="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00A854] dark:text-[#00FF88]">
                {{ selectedNode.badge }}
              </span>
              <span class="text-[10px] font-mono opacity-50">NODE DETAILS</span>
            </div>

            <div class="flex items-center gap-3.5">
              <div class="w-14 h-14 rounded-2xl overflow-hidden bg-emerald-50 dark:bg-[#00FF88]/15 border border-[#00C864]/30 shrink-0 flex items-center justify-center">
                <img v-if="selectedNode.image" :src="selectedNode.image" :alt="selectedNode.title" class="w-full h-full object-cover">
                <component :is="selectedNode.icon" v-else class="w-6 h-6 text-[#00A854] dark:text-[#00FF88]" />
              </div>
              <div class="min-w-0">
                <h3 class="text-base sm:text-lg font-extrabold text-[#022C22] dark:text-white leading-snug">
                  {{ selectedNode.title }}
                </h3>
                <div class="text-xs font-mono opacity-60 truncate">{{ selectedNode.en }}</div>
              </div>
            </div>

            <p v-if="selectedNode.desc" class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {{ selectedNode.desc }}
            </p>

            <div class="space-y-2 pt-2 border-t border-slate-100 dark:border-white/10">
              <div class="text-xs font-bold text-[#022C22] dark:text-white">บทบาทและความรับผิดชอบหลัก:</div>
              <ul class="space-y-2">
                <li
                  v-for="(item, idx) in selectedNode.responsibilities"
                  :key="idx"
                  class="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed"
                >
                  <BrandIcon name="check" class="w-3.5 h-3.5 text-[#00A854] dark:text-[#00FF88] shrink-0 mt-0.5" />
                  <span>{{ item }}</span>
                </li>
              </ul>
            </div>
          </div>

          <!-- Compact About Us Navigation -->
          <AboutSideNav />
        </div>
      </div>

      <!-- Navigation Footer -->
      <div class="pt-10 flex flex-wrap items-center justify-between gap-4">
        <NuxtLink
          to="/about/careers"
          class="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#00C864] text-[#022C22] dark:bg-[#00FF88] dark:text-[#020806] font-bold text-sm hover:opacity-90 transition-all shadow-md"
        >
          <span>ดูตำแหน่งงานและร่วมงานกับเราต่อไป</span>
          <ArrowUpRight class="w-4 h-4" />
        </NuxtLink>
        <NuxtLink
          to="/about/values"
          class="px-4 py-2.5 rounded-full border border-slate-300 dark:border-white/15 text-xs font-mono font-semibold hover:border-[#00C864] transition-colors"
        >
          ย้อนกลับไปค่านิยมองค์กร (SMART)
        </NuxtLink>
      </div>
    </main>

    <ContactFooter />
  </div>
</template>
