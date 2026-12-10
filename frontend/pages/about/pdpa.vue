<script setup lang="ts">
const { t } = useSiteText()
import AppHeader from '~/components/AppHeader.vue'
import ContactFooter from '~/components/ContactFooter.vue'
import {
  ShieldCheck,
  ArrowLeft,
  ArrowUpRight,
  Lock,
  FileText,
  Scale,
  ClipboardList,
  Camera,
  Users
} from 'lucide-vue-next'
import { mergePdpaPage } from '~/shared/pdpaPage'
import { localizedPageContent } from '~/shared/contentTranslations'
import { useLiveRefresh } from '~/composables/useLiveRefresh'

const { data: fetchedPdpa, refresh: refreshPdpa } = await useAsyncData('pdpa-page-content', () =>
  $fetch<{ data: unknown }>('/api/pdpa-page')
)
const { locale } = useLocale()
const pdpaSource = computed(() => mergePdpaPage(fetchedPdpa.value?.data))
const pdpaContent = computed(() => localizedPageContent(pdpaSource.value, locale.value))
useLiveRefresh(async () => { await refreshPdpa() })

useHead({
  title: 'การคุ้มครองข้อมูลส่วนบุคคล (PDPA) - บริษัท ไอเจนโก้ จำกัด (IGENCO)',
  meta: [
    {
      name: 'description',
      content: 'นโยบายการคุ้มครองข้อมูลส่วนบุคคล (PDPA) พ.ศ. 2562 บริษัท ไอเจนโก้ จำกัด (IGENCO) เอกสารประกาศความเป็นส่วนตัว และสิทธิของเจ้าของข้อมูล'
    }
  ]
})

const quickHighlights = [
  {
    icon: ShieldCheck,
    value: 'PDPA 2562',
    label: 'คุ้มครองข้อมูลตามกฎหมายไทย',
    accent: false
  },
  {
    icon: Lock,
    value: 'SECURE',
    label: 'มาตรฐานความปลอดภัยข้อมูลองค์กร',
    accent: true
  },
  {
    icon: FileText,
    value: '4 เอกสาร',
    label: 'ประกาศและแบบคำร้องขอใช้สิทธิ',
    accent: false
  },
  {
    icon: Scale,
    value: 'โปร่งใส',
    label: 'เคารพสิทธิเจ้าของข้อมูลทุกขั้นตอน',
    accent: true
  }
]

const pdpaDocuments = [
  { title: 'นโยบายการคุ้มครองข้อมูลส่วนบุคคล', en: 'Privacy Policy', icon: ShieldCheck, href: 'https://igenco.co.th/attactment/pdpa/02-privacyPolicy.pdf' },
  { title: 'แบบคำร้องขอใช้สิทธิของเจ้าของข้อมูล', en: 'Data Subject Request', icon: ClipboardList, href: 'https://igenco.co.th/attactment/pdpa/09-privacyPolicy.pdf' },
  { title: 'คำประกาศความเป็นส่วนตัวกล้องวงจรปิด', en: 'CCTV Privacy Notice', icon: Camera, href: 'https://igenco.co.th/attactment/pdpa/12-privacyPolicy.pdf' },
  { title: 'ประกาศความเป็นส่วนตัวผู้สมัครงาน', en: 'Applicant Privacy Notice', icon: Users, href: 'https://igenco.co.th/attactment/pdpa/15-privacyPolicy.pdf' }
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
            <span class="text-[#00FF88] font-bold">{{ t('personalData') }}</span>
          </div>

          <div class="hidden sm:flex items-center gap-3 text-[11px]">
            <NuxtLink to="/about/history" class="hover:text-[#00FF88] transition-colors">ประวัติความเป็นมา</NuxtLink>
            <span>•</span>
            <NuxtLink to="/about/policy" class="hover:text-[#00FF88] transition-colors">นโยบายบริษัท</NuxtLink>
            <span>•</span>
            <NuxtLink to="/cookie-policy" class="hover:text-[#00FF88] transition-colors">นโยบายคุกกี้</NuxtLink>
          </div>
        </div>

        <div class="max-w-4xl space-y-4 pt-2">
          <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#00FF88]/15 border border-[#00FF88]/30 text-xs font-mono font-bold tracking-[0.18em] uppercase text-[#00FF88]">
            <BrandIcon name="shield" class="w-3.5 h-3.5" />
            <span>PDPA &amp; PRIVACY // การคุ้มครองข้อมูลส่วนบุคคล</span>
          </div>
          <h1 class="text-3xl sm:text-5xl lg:text-[3.25rem] font-display font-black tracking-tight text-white leading-[1.15]">
            {{ t('personalData') }}<br class="hidden sm:block">
            {{ t('privacyPolicy') }} <span class="text-[#00FF88]">(PDPA)</span>
          </h1>
          <p class="text-base sm:text-lg text-emerald-100/80 leading-relaxed max-w-3xl">
            บริษัท ไอเจนโก้ จำกัด ให้ความสำคัญอย่างยิ่งต่อการคุ้มครองข้อมูลส่วนบุคคลของท่านตามพระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562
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
        <!-- Left Column: Official PDPA Documents + Dynamic Block Content -->
        <div class="lg:col-span-7 space-y-8">
          <!-- Official PDPA PDFs -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <a
              v-for="doc in pdpaDocuments"
              :key="doc.title"
              :href="doc.href"
              target="_blank"
              rel="noopener noreferrer"
              class="group p-5 rounded-2xl bg-white dark:bg-[#071c14] border border-slate-200/90 dark:border-white/10 hover:border-[#00C864]/60 shadow-sm hover:shadow-md transition-all flex items-start gap-3.5"
            >
              <span class="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-[#00FF88]/15 border border-emerald-200 dark:border-[#00FF88]/30 text-[#00A854] dark:text-[#00FF88] flex items-center justify-center shrink-0 mt-0.5">
                <component :is="doc.icon" class="w-4 h-4" />
              </span>
              <div class="min-w-0 flex-1 space-y-1">
                <div class="flex items-start justify-between gap-2">
                  <h2 class="text-xs sm:text-sm font-bold text-[#022C22] dark:text-white group-hover:text-[#00A854] dark:group-hover:text-[#00FF88] leading-snug transition-colors">
                    {{ doc.title }}
                  </h2>
                  <ArrowUpRight class="w-3.5 h-3.5 shrink-0 opacity-45 group-hover:opacity-100 transition-opacity" />
                </div>
                <div class="text-[11px] font-mono opacity-55">{{ doc.en }} · PDF</div>
              </div>
            </a>
          </div>

          <!-- Dynamic Block Content (Editable from /admin) -->
          <div class="rounded-3xl bg-white dark:bg-[#071c14] border border-slate-200/90 dark:border-white/10 p-6 sm:p-8 shadow-sm">
            <NewsBlockArticle :blocks="pdpaContent.blocks" />
          </div>
        </div>

        <!-- Right Column: Sticky About Us Navigation -->
        <div class="lg:col-span-5 lg:sticky lg:top-32">
          <AboutSideNav />
        </div>
      </div>

      <!-- Navigation Footer -->
      <div class="pt-10 flex flex-wrap items-center justify-between gap-4">
        <NuxtLink
          to="/cookie-policy"
          class="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#00C864] text-[#022C22] dark:bg-[#00FF88] dark:text-[#020806] font-bold text-sm hover:opacity-90 transition-all shadow-md"
        >
          <span>อ่านนโยบายการใช้คุกกี้ (Cookie Policy)</span>
          <ArrowUpRight class="w-4 h-4" />
        </NuxtLink>
        <NuxtLink
          to="/about/careers"
          class="px-4 py-2.5 rounded-full border border-slate-300 dark:border-white/15 text-xs font-mono font-semibold hover:border-[#00C864] transition-colors"
        >
          ย้อนกลับไปสมัครงาน
        </NuxtLink>
      </div>
    </main>

    <ContactFooter />
  </div>
</template>
