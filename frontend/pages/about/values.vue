<script setup lang="ts">
const { t } = useSiteText()
import AppHeader from '~/components/AppHeader.vue'
import ContactFooter from '~/components/ContactFooter.vue'
import {
  Sparkles,
  ArrowLeft,
  ArrowUpRight,
  RefreshCw,
  Home,
  Zap,
  Users2
} from 'lucide-vue-next'
import { mergeValuesPage } from '~/shared/valuesPage'
import { localizedPageContent } from '~/shared/contentTranslations'
import { useLiveRefresh } from '~/composables/useLiveRefresh'

const { data: fetchedValues, refresh: refreshValues } = await useAsyncData('values-page-content', () =>
  $fetch<{ data: unknown }>('/api/values-page')
)
const { locale } = useLocale()
const valuesSource = computed(() => mergeValuesPage(fetchedValues.value?.data))
const valuesContent = computed(() => localizedPageContent(valuesSource.value, locale.value))
useLiveRefresh(async () => { await refreshValues() })

useHead({
  title: 'ค่านิยมและวัฒนธรรมองค์กร (Small & Smart) - บริษัท ไอเจนโก้ จำกัด (IGENCO)',
  meta: [
    {
      name: 'description',
      content: 'ค่านิยมและวัฒนธรรมองค์กร บริษัท ไอเจนโก้ จำกัด ยึดถือแนวคิด Small & Smart บนหลักการรองรับการเปลี่ยนแปลง และค่านิยมหลัก SMART: Synergy, Morality, Accountability, Responsibility, Transparency'
    }
  ]
})

const quickHighlights = [
  {
    icon: RefreshCw,
    value: 'AGILE',
    label: 'รองรับการเปลี่ยนแปลงทางเทคโนโลยี',
    accent: false
  },
  {
    icon: Home,
    value: 'SMALL',
    label: 'บ้านหลังที่สอง & ความคล่องตัว',
    accent: true
  },
  {
    icon: Zap,
    value: 'SMART',
    label: 'ค่านิยมหลัก 5 เสาหลักขององค์กร',
    accent: false
  },
  {
    icon: Users2,
    value: '100% TEAM',
    label: 'พลังร่วม คุณธรรม และความโปร่งใส',
    accent: true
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
            <span class="text-[#00FF88] font-bold">{{ t('companyCulture') }}</span>
          </div>

          <div class="hidden sm:flex items-center gap-3 text-[11px]">
            <NuxtLink to="/about/history" class="hover:text-[#00FF88] transition-colors">ประวัติความเป็นมา</NuxtLink>
            <span>•</span>
            <NuxtLink to="/about/policy" class="hover:text-[#00FF88] transition-colors">นโยบายบริษัท</NuxtLink>
            <span>•</span>
            <NuxtLink to="/about/organization" class="hover:text-[#00FF88] transition-colors">โครงสร้างองค์กร</NuxtLink>
          </div>
        </div>

        <div class="max-w-4xl space-y-4 pt-2">
          <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#00FF88]/15 border border-[#00FF88]/30 text-xs font-mono font-bold tracking-[0.18em] uppercase text-[#00FF88]">
            <Sparkles class="w-3.5 h-3.5" />
            <span>CULTURE &amp; CORE VALUES // ค่านิยมและวัฒนธรรมองค์กร</span>
          </div>
          <h1 class="text-3xl sm:text-5xl lg:text-[3.25rem] font-display font-black tracking-tight text-white leading-[1.15]">
            {{ t('companyCulture') }}<br class="hidden sm:block">
            แนวคิด Small &amp; <span class="text-[#00FF88]">SMART</span>
          </h1>
          <p class="text-base sm:text-lg text-emerald-100/80 leading-relaxed max-w-3xl">
            หล่อหลอมด้วยวิถีคิดแบบ "Technical Guys" บนหลักการรองรับการเปลี่ยนแปลง และค่านิยมหลัก SMART เพื่อการเติบโตอย่างมั่นคง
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

      <!-- Main Dynamic Content + Sticky About Us Navigation -->
      <div class="pb-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start border-b border-slate-200/80 dark:border-white/10">
        <!-- Left Column: Dynamic Block Content (Editable from /admin) -->
        <div class="lg:col-span-7 rounded-3xl bg-white dark:bg-[#071c14] border border-slate-200/90 dark:border-white/10 p-6 sm:p-8 shadow-sm">
          <NewsBlockArticle :blocks="valuesContent.blocks" />
        </div>

        <!-- Right Column: Sticky About Us Navigation -->
        <div class="lg:col-span-5 lg:sticky lg:top-32">
          <AboutSideNav />
        </div>
      </div>

      <!-- Navigation Footer -->
      <div class="pt-10 flex flex-wrap items-center justify-between gap-4">
        <NuxtLink
          to="/about/organization"
          class="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#00C864] text-[#022C22] dark:bg-[#00FF88] dark:text-[#020806] font-bold text-sm hover:opacity-90 transition-all shadow-md"
        >
          <span>ดูแผนผังและโครงสร้างการบริหารงานต่อไป</span>
          <ArrowUpRight class="w-4 h-4" />
        </NuxtLink>
        <NuxtLink
          to="/about/policy"
          class="px-4 py-2.5 rounded-full border border-slate-300 dark:border-white/15 text-xs font-mono font-semibold hover:border-[#00C864] transition-colors"
        >
          ย้อนกลับไปนโยบายบริษัท
        </NuxtLink>
      </div>
    </main>

    <ContactFooter />
  </div>
</template>
