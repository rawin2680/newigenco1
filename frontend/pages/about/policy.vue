<script setup lang="ts">
const { t } = useSiteText()
import AppHeader from '~/components/AppHeader.vue'
import ContactFooter from '~/components/ContactFooter.vue'
import {
  FileText,
  ArrowLeft,
  ArrowUpRight,
  Target,
  Eye,
  ShieldCheck,
  HeartHandshake,
  Award,
  Sparkles
} from 'lucide-vue-next'
import { mergePolicyPage } from '~/shared/policyPage'
import { localizedPageContent } from '~/shared/contentTranslations'
import { useLiveRefresh } from '~/composables/useLiveRefresh'

const { data: fetchedPolicy, refresh: refreshPolicy } = await useAsyncData('policy-page-content', () =>
  $fetch<{ data: unknown }>('/api/policy-page')
)
const { locale } = useLocale()
const policySource = computed(() => mergePolicyPage(fetchedPolicy.value?.data))
const policyContent = computed(() => localizedPageContent(policySource.value, locale.value))
useLiveRefresh(async () => { await refreshPolicy() })

useHead({
  title: 'นโยบายบริษัท วิสัยทัศน์และพันธกิจ - บริษัท ไอเจนโก้ จำกัด (IGENCO)',
  meta: [
    {
      name: 'description',
      content: 'นโยบายบริษัท วิสัยทัศน์ และพันธกิจ บริษัท ไอเจนโก้ จำกัด มุ่งสู่การเป็นผู้นำด้านการพัฒนาและให้บริการระบบเทคโนโลยีสารสนเทศตามมาตรฐานสากล ภายใต้บรรษัทภิบาล'
    }
  ]
})

const quickHighlights = [
  {
    icon: Eye,
    value: 'VISION',
    label: 'ผู้นำด้านระบบเทคโนโลยีสารสนเทศ',
    accent: false
  },
  {
    icon: Target,
    value: '4 พันธกิจ',
    label: 'ส่งมอบคุณค่าและโซลูชันทันสมัย',
    accent: true
  },
  {
    icon: Award,
    value: 'ISO 29110',
    label: 'ควบคุมคุณภาพตามมาตรฐานสากล',
    accent: false
  },
  {
    icon: ShieldCheck,
    value: 'ธรรมาภิบาล',
    label: 'ซื่อสัตย์ โปร่งใส ตรวจสอบได้',
    accent: true
  }
]

const policyPillars = [
  {
    icon: HeartHandshake,
    title: 'Close Client Collaboration',
    th: 'การทำงานอย่างใกล้ชิดกับลูกค้า',
    desc: 'ใส่ใจในทุกขั้นตอนและแนวทางการพัฒนาระบบ เพื่อให้ตอบสนองเป้าหมายของลูกค้าอย่างแท้จริง'
  },
  {
    icon: Target,
    title: 'Proprietary Innovation',
    th: 'ผลิตภัณฑ์คุณภาพแบรนด์ IGENCO',
    desc: 'วิจัยและพัฒนาผลิตภัณฑ์ Web Application ที่ได้มาตรฐานและมีประสิทธิภาพสูง'
  },
  {
    icon: ShieldCheck,
    title: 'Sustainability & Governance',
    th: 'ความต่อเนื่องและยั่งยืนตามมาตรฐานสากล',
    desc: 'ควบคุมคุณภาพตามมาตรฐาน ISO/IEC 29110 พร้อมดำเนินงานด้วยความซื่อสัตย์และโปร่งใส'
  }
]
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
            <span class="text-[#00FF88] font-bold">{{ t('companyPolicy') }}</span>
          </div>

          <div class="hidden sm:flex items-center gap-3 text-[11px]">
            <NuxtLink to="/about/history" class="hover:text-[#00FF88] transition-colors">ประวัติความเป็นมา</NuxtLink>
            <span>•</span>
            <NuxtLink to="/about/values" class="hover:text-[#00FF88] transition-colors">ค่านิยม SMART</NuxtLink>
            <span>•</span>
            <NuxtLink to="/about/organization" class="hover:text-[#00FF88] transition-colors">โครงสร้างองค์กร</NuxtLink>
          </div>
        </div>

        <div class="max-w-4xl space-y-4 pt-2">
          <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#00FF88]/15 border border-[#00FF88]/30 text-xs font-mono font-bold tracking-[0.18em] uppercase text-[#00FF88]">
            <FileText class="w-3.5 h-3.5" />
            <span>CORPORATE POLICY // นโยบายและเจตนารมณ์องค์กร</span>
          </div>
          <h1 class="text-3xl sm:text-5xl lg:text-[3.25rem] font-display font-black tracking-tight text-white leading-[1.15]">
            {{ t('companyPolicy') }}<br class="hidden sm:block">
            {{ t('visionAndMission') }} <span class="text-[#00FF88]">(IGENCO)</span>
          </h1>
          <p class="text-base sm:text-lg text-emerald-100/80 leading-relaxed max-w-3xl">
            เจตนารมณ์ วิสัยทัศน์ และพันธกิจในการขับเคลื่อนวิศวกรรมซอฟต์แวร์ไทยสู่ความเป็นเลิศตามมาตรฐานสากล ภายใต้หลักบรรษัทภิบาล
          </p>
        </div>
      </div>
    </section>

    <main class="flex-1 max-w-[1440px] w-full mx-auto px-5 sm:px-10 lg:px-16 pb-20">
      <!-- Floating Glass Highlights Bar -->
      <div class="relative z-20 -mt-10 sm:-mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-14 sm:mb-16">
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

      <!-- Main Dynamic Content + Sticky Policy Pillars -->
      <div class="pb-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start border-b border-slate-200/80 dark:border-white/10">
        <!-- Left Column: Dynamic Block Content (Editable from /admin) -->
        <div class="lg:col-span-7 rounded-3xl bg-white dark:bg-[#071c14] border border-slate-200/90 dark:border-white/10 p-6 sm:p-8 shadow-sm">
          <NewsBlockArticle :blocks="policyContent.blocks" />
        </div>

        <!-- Right Column: Sticky About Us Navigation -->
        <div class="lg:col-span-5 lg:sticky lg:top-32">
          <AboutSideNav />
        </div>
      </div>

      <!-- Navigation Footer -->
      <div class="pt-10 flex flex-wrap items-center justify-between gap-4">
        <NuxtLink
          to="/about/values"
          class="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#00C864] text-[#022C22] dark:bg-[#00FF88] dark:text-[#020806] font-bold text-sm hover:opacity-90 transition-all shadow-md"
        >
          <span>อ่านค่านิยมและวัฒนธรรมองค์กร (SMART) ต่อไป</span>
          <ArrowUpRight class="w-4 h-4" />
        </NuxtLink>
        <NuxtLink
          to="/about/history"
          class="px-4 py-2.5 rounded-full border border-slate-300 dark:border-white/15 text-xs font-mono font-semibold hover:border-[#00C864] transition-colors"
        >
          ย้อนกลับไปประวัติความเป็นมา
        </NuxtLink>
      </div>
    </main>

    <ContactFooter />
  </div>
</template>
