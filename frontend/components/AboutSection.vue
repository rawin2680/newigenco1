<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  ShieldCheck,
  Zap,
  Briefcase,
  FileText,
  Network,
  X,
  Check
} from 'lucide-vue-next'

type ModalKey = 'history' | 'policy' | 'values' | 'org' | 'careers' | 'pdpa'

interface AboutCard {
  key: ModalKey
  num: string
  icon: typeof Clock
  en: string
  title: string
  desc: string
  foot: string
  href: string
  linkText: string
  lead: string
  items: { title: string; sub: string }[]
}

const activeModal = ref<ModalKey | null>(null)

const credentials = [
  {
    value: '15 มี.ค. 2553',
    label: 'ปีที่เริ่มก่อตั้งบริษัท',
    sub: 'Established'
  },
  {
    value: '100+',
    label: 'องค์กรภาครัฐและเอกชน',
    sub: 'Trusted Clients'
  },
  {
    value: 'ISO/IEC 29110',
    label: 'รับรองโดยสถาบัน TÜV NORD',
    sub: 'Software Engineering Standard'
  },
  {
    value: 'BOI & สบน.',
    label: 'ส่งเสริมการลงทุน & ที่ปรึกษากระทรวงการคลัง',
    sub: 'Certified Thai Software'
  }
]

const cards: AboutCard[] = [
  {
    key: 'history',
    num: '01',
    icon: Clock,
    en: 'Heritage & Journey',
    title: 'ประวัติความเป็นมาและก้าวสู่ปีที่ 9',
    desc: 'จุดเริ่มต้น 15 มี.ค. 2553 ทีมบุคลากร IT ประสบการณ์กว่า 20 ปี ที่ปรึกษาขึ้นทะเบียนกระทรวงการคลัง ดูแลกว่า 100 องค์กร',
    foot: 'Established 15 Mar 2553 · 100+ Clients',
    href: '/about/history',
    linkText: 'อ่านหน้าประวัติบริษัทฉบับเต็ม',
    lead: 'บริษัท ไอเจนโก้ จำกัด ก่อตั้งขึ้นเมื่อวันที่ 15 มีนาคม 2553 โดยทีมบุคลากรด้านไอทีที่มีประสบการณ์กว่า 20 ปี ขึ้นทะเบียนเป็นที่ปรึกษากระทรวงการคลัง (สบน.) และส่งมอบระบบให้องค์กรภาครัฐและเอกชนกว่า 100 แห่ง',
    items: [
      { title: '2553 — ก่อตั้งบริษัท ไอเจนโก้ จำกัด', sub: 'เริ่มต้นพัฒนาซอฟต์แวร์ระดับองค์กรและให้คำปรึกษาด้านเทคโนโลยีสารสนเทศครบวงจร' },
      { title: 'ที่ปรึกษากระทรวงการคลัง & BOI', sub: 'ขึ้นทะเบียนที่ปรึกษา สบน. และได้รับการส่งเสริมการลงทุนจาก BOI ในฐานะซอฟต์แวร์ไทย' },
      { title: 'มาตรฐาน ISO/IEC 29110', sub: 'รับรองกระบวนการวิศวกรรมซอฟต์แวร์ระดับสากลโดยสถาบัน TÜV NORD' }
    ]
  },
  {
    key: 'values',
    num: '02',
    icon: Zap,
    en: 'Core Values & Culture',
    title: 'ค่านิยมและวัฒนธรรมองค์กร (SMART)',
    desc: 'แนวคิด Small & Smart คล่องตัวและพร้อมรับการเปลี่ยนแปลง ขับเคลื่อนด้วยค่านิยม 5 เสาหลัก S - M - A - R - T',
    foot: 'Small & Smart Organization',
    href: '/about/values',
    linkText: 'ดูหน้าค่านิยมองค์กรฉบับเต็ม',
    lead: 'แนวคิดองค์กรแบบ Small & Smart ที่คล่องตัว ตัดสินใจไว และทำงานร่วมกันแบบวิศวกรรมซอฟต์แวร์ยุคใหม่ผ่าน 5 เสาหลัก:',
    items: [
      { title: 'S — Service Mind', sub: 'ใส่ใจผู้ใช้งานจริง ทำงานใกล้ชิดกับลูกค้าในทุกขั้นตอน' },
      { title: 'M — Modern Technology', sub: 'ใช้เทคโนโลยีสมัยใหม่ที่เสถียร ปลอดภัย และต่อยอดได้จริง' },
      { title: 'A — Agility & R — Responsibility', sub: 'คล่องตัว ปรับตัวไว และรับผิดชอบต่อคุณภาพงานและเวลา' },
      { title: 'T — Teamwork', sub: 'ประสานงานกันระหว่าง SA, Full-Stack Dev, QA และ DevOps' }
    ]
  },
  {
    key: 'org',
    num: '03',
    icon: Network,
    en: 'Organization Structure',
    title: 'แผนผังและโครงสร้างการบริหารงาน',
    desc: '5 สายงานหลักที่คล่องตัวและดำเนินงานภายใต้กรอบมาตรฐานสากล ISO/IEC 29110',
    foot: '5 Core Divisions · ISO/IEC 29110',
    href: '/about/organization',
    linkText: 'ดูแผนผังการบริหารฉบับเต็ม',
    lead: 'โครงสร้างองค์กรแบ่งออกเป็นสายงานหลักที่ประสานงานกันอย่างเป็นระบบตามมาตรฐาน ISO/IEC 29110:',
    items: [
      { title: '01. ฝ่ายบริหารและจัดการโครงการ (PM)', sub: 'วางแผน ควบคุม Scope, Timeline และคุณภาพงานส่งมอบ' },
      { title: '02. ฝ่ายวิเคราะห์และออกแบบระบบ (SA)', sub: 'ออกแบบ Database Schema, ER Diagram, API Spec และ UX Flow' },
      { title: '03. ฝ่ายพัฒนาซอฟต์แวร์ (Full-Stack Dev)', sub: 'พัฒนา Web, Mobile App, Backend API และ AI Integration' },
      { title: '04. ฝ่ายประกันคุณภาพ (QA) & 05. ฝ่ายบริการหลังการขาย', sub: 'ทดสอบระบบ วางระบบ Cloud/Docker อบรม และดูแลต่อเนื่อง' }
    ]
  },
  {
    key: 'policy',
    num: '04',
    icon: ShieldCheck,
    en: 'Corporate Policies',
    title: 'นโยบายบริษัทและมาตรฐาน SLA',
    desc: 'นโยบายคุณภาพ ความมั่นคงปลอดภัยสารสนเทศ ข้อตกลงระดับบริการ และหลักธรรมาภิบาล',
    foot: 'ISO/IEC 29110 · SLA & Security',
    href: '/about/policy',
    linkText: 'อ่านนโยบายบริษัทฉบับเต็ม',
    lead: 'เรายึดมั่นในนโยบายคุณภาพและความมั่นคงปลอดภัยสารสนเทศ เพื่อให้ทุกระบบที่ส่งมอบมีความเสถียร ปลอดภัย และตรวจสอบได้:',
    items: [
      { title: 'นโยบายคุณภาพ ISO/IEC 29110', sub: 'ควบคุมคุณภาพตั้งแต่การวิเคราะห์ความต้องการ ออกแบบ พัฒนา ทดสอบ จนถึงส่งมอบ' },
      { title: 'ข้อตกลงระดับบริการ (SLA)', sub: 'มีทีมวิศวกรและซัพพอร์ตคอยดูแลแก้ไขปัญหาและอัปเดตระบบอย่างต่อเนื่อง' },
      { title: 'ความมั่นคงปลอดภัยสารสนเทศ', sub: 'ออกแบบระบบตามหลัก Security by Design และหลักธรรมาภิบาล' }
    ]
  },
  {
    key: 'careers',
    num: '05',
    icon: Briefcase,
    en: 'Careers & Opportunities',
    title: 'ร่วมงานกับเรา (เปิดรับสมัครงาน)',
    desc: 'เปิดรับ Full-Stack Developer, SA, DevOps และ Business Development ร่วมสร้างสรรค์เทคโนโลยี',
    foot: 'Mon–Fri 08:30 – 17:30',
    href: '/careers',
    linkText: 'ไปที่หน้ารับสมัครงาน',
    lead: 'เปิดรับคนรุ่นใหม่ที่รักการพัฒนาซอฟต์แวร์และต้องการเติบโตในสายงาน Full-Stack Engineering:',
    items: [
      { title: 'Full-Stack Developer', sub: 'Nuxt / Vue, TypeScript, Node.js / Go, PostgreSQL / Oracle' },
      { title: 'System Analyst (SA)', sub: 'วิเคราะห์ระบบองค์กร, ER Diagram, API Spec, UX Flow' },
      { title: 'DevOps Engineer', sub: 'Docker, Linux, CI/CD Pipelines, Cloud Infrastructure' },
      { title: 'Business Development', sub: 'นำเสนอโซลูชันซอฟต์แวร์และให้คำปรึกษาลูกค้าองค์กร' }
    ]
  },
  {
    key: 'pdpa',
    num: '06',
    icon: FileText,
    en: 'PDPA Compliance',
    title: 'การคุ้มครองข้อมูลส่วนบุคคล',
    desc: 'ประกาศนโยบายความเป็นส่วนตัวตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 และช่องทางติดต่อ DPO',
    foot: 'PDPA B.E. 2562 Compliant',
    href: '/privacy-policy',
    linkText: 'อ่านประกาศนโยบายความเป็นส่วนตัว',
    lead: 'บริษัท ไอเจนโก้ จำกัด ให้ความสำคัญสูงสุดต่อการคุ้มครองข้อมูลส่วนบุคคลของลูกค้า คู่ค้า และผู้ใช้งานระบบ ตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562:',
    items: [
      { title: 'การจัดเก็บและใช้ข้อมูลเท่าที่จำเป็น', sub: 'เก็บข้อมูลเฉพาะเพื่อการให้บริการ ติดต่อประสานงาน และพัฒนาระบบตามวัตถุประสงค์ที่แจ้งไว้' },
      { title: 'มาตรการรักษาความปลอดภัย', sub: 'เข้ารหัสข้อมูล ควบคุมสิทธิ์การเข้าถึง (Access Control) และตรวจสอบ Log อย่างสม่ำเสมอ' },
      { title: 'สิทธิของเจ้าของข้อมูล & DPO', sub: 'สามารถขอเข้าถึง แก้ไข หรือลบข้อมูลส่วนบุคคลได้ผ่านช่องทางติดต่อเจ้าหน้าที่คุ้มครองข้อมูล (DPO)' }
    ]
  }
]

const featuredCards = computed(() => cards.slice(0, 2))
const secondaryCards = computed(() => cards.slice(2))
const currentCard = computed(() => cards.find(c => c.key === activeModal.value) ?? null)

const openModal = (key: ModalKey) => {
  activeModal.value = key
}

const closeModal = () => {
  activeModal.value = null
}

const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && activeModal.value) {
    closeModal()
  }
}

onMounted(() => {
  if (import.meta.client) {
    window.addEventListener('keydown', onKeydown)
  }
})

onBeforeUnmount(() => {
  if (import.meta.client) {
    window.removeEventListener('keydown', onKeydown)
  }
})
</script>

<template>
  <section
    id="about"
    class="py-16 sm:py-24 bg-[#F7FAF8] dark:bg-[#020806] text-[#0F172A] dark:text-[#F1F5F9] selection:bg-[#00C864] selection:text-[#022C22] scroll-mt-24 transition-colors"
  >
    <div class="max-w-[1200px] mx-auto px-5 sm:px-10 space-y-16 sm:space-y-20">
      <!-- 1. ASYMMETRIC EDITORIAL OVERVIEW + SPECIFICATION LEDGER -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <!-- Left: Company Identity & Narrative -->
        <div class="lg:col-span-7 space-y-6">
          <div class="flex items-center gap-3 text-xs font-medium tracking-wide text-[#007A3D] dark:text-[#00E57A]">
            <span>เกี่ยวกับไอเจนโก้</span>
            <span class="h-px w-8 bg-[#022C22]/20 dark:bg-white/20" aria-hidden="true" />
            <span class="text-[#022C22]/55 dark:text-white/50">About IGENCO Co., Ltd.</span>
          </div>

          <h2 class="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight leading-[1.15] text-[#022C22] dark:text-white">
            บริษัท ไอเจนโก้ จำกัด
          </h2>

          <p class="text-lg sm:text-xl font-medium text-[#022C22]/85 dark:text-white/85 leading-relaxed">
            ผู้ให้บริการด้านการพัฒนาระบบงานคอมพิวเตอร์และเทคโนโลยีสารสนเทศครบวงจร ด้วยประสบการณ์กว่า 8 ปี มุ่งสู่ปีที่ 9 อย่างมั่นคง
          </p>

          <p class="text-sm sm:text-[15px] text-[#022C22]/65 dark:text-white/65 leading-relaxed max-w-2xl">
            เราผสานความเชี่ยวชาญด้านวิศวกรรมซอฟต์แวร์ตามมาตรฐานสากล <strong class="font-semibold text-[#022C22] dark:text-white">ISO/IEC 29110</strong> โดยสถาบัน TÜV NORD พร้อมได้รับการส่งเสริมการลงทุนจาก <strong class="font-semibold text-[#022C22] dark:text-white">BOI</strong> เพื่อส่งมอบโซลูชันระบบงานที่เปี่ยมประสิทธิภาพให้กับหน่วยงานภาครัฐ สถาบันการศึกษา และองค์กรธุรกิจชั้นนำ
          </p>

          <div class="pt-2 flex flex-wrap items-center gap-6 text-sm font-semibold">
            <NuxtLink
              to="/about/history"
              class="inline-flex items-center gap-2 text-[#007A3D] dark:text-[#00E57A] hover:underline underline-offset-4"
            >
              <span>อ่านประวัติและความเป็นมา</span>
              <ArrowRight class="w-4 h-4" />
            </NuxtLink>
            <NuxtLink
              to="/contact"
              class="inline-flex items-center gap-1.5 text-[#022C22]/70 dark:text-white/70 hover:text-[#022C22] dark:hover:text-white transition-colors"
            >
              <span>ติดต่อขอคำปรึกษา</span>
              <ArrowUpRight class="w-4 h-4" />
            </NuxtLink>
          </div>
        </div>

        <!-- Right: Structured 2x2 Credential Ledger (Hairline-divided, zero drop-shadow bloat) -->
        <div class="lg:col-span-5">
          <div class="rounded-xl border border-[#022C22]/12 dark:border-white/12 bg-white dark:bg-[#05140E] overflow-hidden grid grid-cols-2">
            <div
              v-for="(item, idx) in credentials"
              :key="item.value"
              class="p-5 sm:p-6 flex flex-col justify-between gap-3 border-[#022C22]/10 dark:border-white/10"
              :class="[
                idx % 2 === 0 ? 'border-r' : '',
                idx < 2 ? 'border-b' : ''
              ]"
            >
              <div class="text-[11px] font-medium uppercase tracking-wider text-[#022C22]/45 dark:text-white/45">
                {{ item.sub }}
              </div>
              <div>
                <div class="text-xl sm:text-2xl font-bold tracking-tight tabular-nums text-[#022C22] dark:text-white">
                  {{ item.value }}
                </div>
                <div class="text-xs text-[#022C22]/65 dark:text-white/65 mt-1 leading-snug">
                  {{ item.label }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 2. EXPLORE IGENCO: ARCHITECTURAL BENTO DIRECTORY -->
      <div class="space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#022C22]/10 dark:border-white/10">
          <div>
            <div class="text-xs font-medium text-[#007A3D] dark:text-[#00E57A] mb-1">
              สำรวจข้อมูลองค์กร
            </div>
            <h3 class="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#022C22] dark:text-white">
              เลือกดูข้อมูลบริษัทในส่วนที่คุณสนใจ
            </h3>
          </div>
          <p class="text-xs text-[#022C22]/55 dark:text-white/55">
            คลิกที่หัวข้อเพื่อดูสรุปสาระสำคัญ หรือเปิดหน้าฉบับเต็ม
          </p>
        </div>

        <!-- Unified Hairline Grid: 2 Featured Top + 4 Compact Bottom -->
        <div class="rounded-xl border border-[#022C22]/12 dark:border-white/12 bg-white dark:bg-[#05140E] overflow-hidden">
          <!-- Top Row: 2 Featured Pillars -->
          <div class="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#022C22]/10 dark:divide-white/10 border-b border-[#022C22]/10 dark:border-white/10">
            <button
              v-for="card in featuredCards"
              :key="card.key"
              type="button"
              class="group text-left p-6 sm:p-8 hover:bg-[#F2F8F4] dark:hover:bg-white/[0.03] transition-colors flex flex-col justify-between gap-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#00A852]"
              @click="openModal(card.key)"
            >
              <div class="space-y-4">
                <div class="flex items-center justify-between text-xs text-[#022C22]/45 dark:text-white/45">
                  <span class="inline-flex items-center gap-2 font-medium">
                    <component :is="card.icon" class="w-4 h-4 text-[#007A3D] dark:text-[#00E57A]" />
                    <span>{{ card.en }}</span>
                  </span>
                  <span class="tabular-nums font-semibold">{{ card.num }}</span>
                </div>

                <div class="space-y-2">
                  <h4 class="text-lg sm:text-xl font-bold text-[#022C22] dark:text-white group-hover:text-[#007A3D] dark:group-hover:text-[#00E57A] transition-colors">
                    {{ card.title }}
                  </h4>
                  <p class="text-sm text-[#022C22]/65 dark:text-white/65 leading-relaxed">
                    {{ card.desc }}
                  </p>
                </div>
              </div>

              <div class="flex items-center justify-between pt-2 text-xs font-semibold text-[#007A3D] dark:text-[#00E57A]">
                <span>ดูรายละเอียด</span>
                <ArrowUpRight class="w-4 h-4 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>
            </button>
          </div>

          <!-- Bottom Row: 4 Structured Columns -->
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 divide-[#022C22]/10 dark:divide-white/10">
            <button
              v-for="(card, idx) in secondaryCards"
              :key="card.key"
              type="button"
              class="group text-left p-6 hover:bg-[#F2F8F4] dark:hover:bg-white/[0.03] transition-colors flex flex-col justify-between gap-5 border-[#022C22]/10 dark:border-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#00A852]"
              :class="[
                idx % 2 === 0 ? 'sm:border-r' : '',
                idx < 2 ? 'sm:border-b lg:border-b-0' : '',
                idx < 3 ? 'lg:border-r' : ''
              ]"
              @click="openModal(card.key)"
            >
              <div class="space-y-3">
                <div class="flex items-center justify-between text-[11px] text-[#022C22]/45 dark:text-white/45">
                  <span class="inline-flex items-center gap-1.5 font-medium">
                    <component :is="card.icon" class="w-3.5 h-3.5 text-[#007A3D] dark:text-[#00E57A]" />
                    <span>{{ card.en }}</span>
                  </span>
                  <span class="tabular-nums font-semibold">{{ card.num }}</span>
                </div>

                <div class="space-y-1.5">
                  <h4 class="text-base font-bold text-[#022C22] dark:text-white group-hover:text-[#007A3D] dark:group-hover:text-[#00E57A] transition-colors leading-snug">
                    {{ card.title }}
                  </h4>
                  <p class="text-xs text-[#022C22]/65 dark:text-white/65 leading-relaxed">
                    {{ card.desc }}
                  </p>
                </div>
              </div>

              <div class="flex items-center justify-between text-xs font-semibold text-[#022C22]/70 dark:text-white/70 group-hover:text-[#007A3D] dark:group-hover:text-[#00E57A] transition-colors">
                <span>ดูรายละเอียด</span>
                <ArrowRight class="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- INTERACTIVE DETAIL MODAL -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="currentCard"
          class="fixed inset-0 z-50 bg-[#022C22]/45 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          @click="closeModal"
        >
          <div
            class="w-full max-w-2xl rounded-xl border border-[#022C22]/15 dark:border-white/15 bg-white dark:bg-[#05140E] text-[#022C22] dark:text-white shadow-2xl overflow-hidden max-h-[88vh] flex flex-col"
            @click.stop
          >
            <div class="px-6 py-4 border-b border-[#022C22]/10 dark:border-white/10 flex items-center justify-between gap-4">
              <div>
                <div class="text-[11px] font-medium uppercase tracking-wider text-[#007A3D] dark:text-[#00E57A]">
                  {{ currentCard.num }} · {{ currentCard.en }}
                </div>
                <h3 class="text-lg sm:text-xl font-bold mt-0.5">
                  {{ currentCard.title }}
                </h3>
              </div>
              <button
                type="button"
                aria-label="ปิดหน้าต่าง"
                class="w-8 h-8 rounded-lg border border-[#022C22]/12 dark:border-white/12 flex items-center justify-center hover:bg-[#022C22]/5 dark:hover:bg-white/10 transition-colors"
                @click="closeModal"
              >
                <X class="w-4 h-4" />
              </button>
            </div>

            <div class="p-6 overflow-y-auto space-y-5 text-sm leading-relaxed">
              <p class="text-[#022C22]/80 dark:text-white/80">
                {{ currentCard.lead }}
              </p>

              <div class="rounded-lg border border-[#022C22]/10 dark:border-white/10 divide-y divide-[#022C22]/10 dark:divide-white/10">
                <div
                  v-for="item in currentCard.items"
                  :key="item.title"
                  class="p-4 flex items-start gap-3"
                >
                  <Check class="w-4 h-4 text-[#007A3D] dark:text-[#00E57A] shrink-0 mt-0.5" />
                  <div>
                    <div class="text-xs sm:text-sm font-semibold text-[#022C22] dark:text-white">{{ item.title }}</div>
                    <div class="text-xs text-[#022C22]/65 dark:text-white/65 mt-0.5">{{ item.sub }}</div>
                  </div>
                </div>
              </div>
            </div>

            <div class="px-6 py-3.5 border-t border-[#022C22]/10 dark:border-white/10 bg-[#F7FAF8] dark:bg-[#030D09] flex flex-wrap items-center justify-between gap-3">
              <span class="text-xs text-[#022C22]/55 dark:text-white/55">{{ currentCard.foot }}</span>
              <div class="flex items-center gap-2.5">
                <NuxtLink
                  :to="currentCard.href"
                  class="px-4 py-2 rounded-lg text-xs font-semibold border border-[#022C22]/15 dark:border-white/15 hover:border-[#007A3D] dark:hover:border-[#00E57A] transition-colors inline-flex items-center gap-1.5"
                  @click="closeModal"
                >
                  <span>{{ currentCard.linkText }}</span>
                  <ArrowUpRight class="w-3.5 h-3.5" />
                </NuxtLink>
                <button
                  type="button"
                  class="px-4 py-2 rounded-lg text-xs font-semibold bg-[#022C22] dark:bg-[#00E57A] text-white dark:text-[#022C22] hover:opacity-90 transition-opacity"
                  @click="closeModal"
                >
                  ปิดหน้าต่าง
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
@media (prefers-reduced-motion: reduce) {
  * {
    transition: none !important;
    animation: none !important;
  }
}
</style>
