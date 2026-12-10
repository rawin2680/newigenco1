<script setup lang="ts">
const { t } = useSiteText()
import AppHeader from '~/components/AppHeader.vue'
import ContactFooter from '~/components/ContactFooter.vue'
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  ShieldCheck,
  Calendar,
  Landmark,
  Quote,
  Briefcase,
  Code2,
  Server,
  Layers,
  Users,
  Sparkles
} from 'lucide-vue-next'
import { mergeHistoryPage } from '~/shared/historyPage'
import { localizedPageContent } from '~/shared/contentTranslations'
import { useLiveRefresh } from '~/composables/useLiveRefresh'

const { data: fetchedHistory, refresh: refreshHistory } = await useAsyncData('history-page-content', () =>
  $fetch<{ data: unknown }>('/api/history-page')
)
const { locale } = useLocale()
const historySource = computed(() => mergeHistoryPage(fetchedHistory.value?.data))
const historyContent = computed(() => localizedPageContent(historySource.value, locale.value))
useLiveRefresh(async () => { await refreshHistory() })

useHead({
  title: 'ประวัติความเป็นมา (Heritage & Journey) - บริษัท ไอเจนโก้ จำกัด (IGENCO)',
  meta: [
    {
      name: 'description',
      content: 'ประวัติการก่อตั้งบริษัท ไอเจนโก้ จำกัด (IGENCO) 15 มีนาคม 2553 บุคลากรผู้เชี่ยวชาญ IT ประสบการณ์กว่า 20 ปี ที่ปรึกษาขึ้นทะเบียนกระทรวงการคลัง มาตรฐาน ISO/IEC 29110 และการส่งเสริมการลงทุนจาก BOI'
    }
  ]
})

const quickStats = [
  {
    icon: Calendar,
    value: '15 มี.ค. 2553',
    label: 'วันจัดตั้งบริษัท IGENCO',
    accent: false
  },
  {
    icon: Users,
    value: '20+ ปี',
    label: 'ประสบการณ์ทีมงานในสายงาน IT',
    accent: true
  },
  {
    icon: Briefcase,
    value: '100+ องค์กร',
    label: 'ภาครัฐ รัฐวิสาหกิจ และเอกชน',
    accent: false
  },
  {
    icon: Landmark,
    value: 'MOF 4232',
    label: 'ที่ปรึกษาระดับ 2 กระทรวงการคลัง',
    accent: true
  }
]

const accreditations = [
  {
    icon: Landmark,
    title: 'ที่ปรึกษาขึ้นทะเบียนกระทรวงการคลัง',
    code: 'ประเภทนิติบุคคล 4232 ระดับ 2',
    sub: 'สาขาเทคโนโลยีสารสนเทศและการสื่อสาร',
    desc: 'ได้รับการขึ้นทะเบียนที่ปรึกษาจากสำนักบริหารหนี้สาธารณะ กระทรวงการคลัง การันตีคุณสมบัติและมาตรฐานการให้บริการระดับชาติ',
    color: '#00C864'
  },
  {
    icon: Award,
    title: 'มาตรฐานสากล ISO/IEC 29110:2011',
    code: 'Management Systems Certification',
    sub: 'Software Project Management & Software Implementation Process',
    desc: 'ผ่านการตรวจรับรองมาตรฐานวิศวกรรมซอฟต์แวร์ระดับสากล เพื่อสร้างความมั่นใจสูงสุดในกระบวนการพัฒนาและส่งมอบงาน',
    color: '#0EA5E9'
  },
  {
    icon: ShieldCheck,
    title: 'การส่งเสริมการลงทุนจาก BOI',
    code: 'สำนักงานคณะกรรมการส่งเสริมการลงทุน',
    sub: 'ธุรกิจพัฒนาระบบเทคโนโลยีสารสนเทศด้านซอฟต์แวร์',
    desc: 'ได้รับการส่งเสริมการลงทุนจาก BOI ยืนยันสถานะความเป็นบริษัทเทคโนโลยีสัญชาติไทยอย่างแท้จริง',
    color: '#8B5CF6'
  }
]

const alliances = [
  {
    badge: 'DEPA',
    name: 'depa',
    fullName: 'สำนักงานส่งเสริมเศรษฐกิจดิจิทัล',
    desc: 'ร่วมส่งเสริมศักยภาพและขับเคลื่อนอุตสาหกรรมดิจิทัลของประเทศ'
  },
  {
    badge: 'SWP',
    name: 'Software Park Thailand',
    fullName: 'เขตอุตสาหกรรมซอฟต์แวร์แห่งประเทศไทย',
    desc: 'ร่วมกิจกรรมส่งเสริมศักยภาพและมาตรฐานผู้ประกอบการซอฟต์แวร์ไทย'
  },
  {
    badge: 'ATSI',
    name: 'ATSI',
    fullName: 'สมาคมอุตสาหกรรมซอฟแวร์ไทย',
    desc: 'พันธมิตรความร่วมมือด้านมาตรฐานและเครือข่ายธุรกิจซอฟต์แวร์ไทย'
  },
  {
    badge: 'MOF',
    name: 'MOF Registry',
    fullName: 'สำนักบริหารหนี้สาธารณะ กระทรวงการคลัง',
    desc: 'ขึ้นทะเบียนที่ปรึกษาประเภทนิติบุคคล 4232 ระดับ 2'
  }
]

const servicePillars = [
  {
    icon: Briefcase,
    title: 'IT Consultant',
    th: 'การให้คำปรึกษาด้านไอที',
    desc: 'ให้คำปรึกษา วางแผน และวิเคราะห์ระบบสารสนเทศระดับองค์กร'
  },
  {
    icon: Code2,
    title: 'Software Development',
    th: 'การพัฒนาระบบโปรแกรม',
    desc: 'วิเคราะห์ ออกแบบ และพัฒนา Web Application คุณภาพสูง'
  },
  {
    icon: Server,
    title: 'IT Infrastructure',
    th: 'การวางระบบคอมพิวเตอร์และเครือข่าย',
    desc: 'วางระบบแม่ข่าย เครือข่ายความปลอดภัย และศูนย์ข้อมูลสารสนเทศ'
  },
  {
    icon: Layers,
    title: 'Business Application',
    th: 'แอพพลิเคชั่นทางธุรกิจ (IGENCO)',
    desc: 'โซลูชันระบบงานคอมพิวเตอร์สำเร็จรูปที่ปรับแต่งเฉพาะหน่วยงาน'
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
            <span class="text-[#00FF88] font-bold">{{ t('companyHistory') }}</span>
          </div>

          <div class="hidden sm:flex items-center gap-3 text-[11px]">
            <NuxtLink to="/about/policy" class="hover:text-[#00FF88] transition-colors">นโยบายบริษัท</NuxtLink>
            <span>•</span>
            <NuxtLink to="/about/values" class="hover:text-[#00FF88] transition-colors">ค่านิยม SMART</NuxtLink>
            <span>•</span>
            <NuxtLink to="/about/organization" class="hover:text-[#00FF88] transition-colors">โครงสร้างองค์กร</NuxtLink>
          </div>
        </div>

        <div class="max-w-4xl space-y-4 pt-2">
          <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#00FF88]/15 border border-[#00FF88]/30 text-xs font-mono font-bold tracking-[0.18em] uppercase text-[#00FF88]">
            <Calendar class="w-3.5 h-3.5" />
            <span>HERITAGE &amp; JOURNEY // ประวัติความเป็นมา</span>
          </div>
          <h1 class="text-3xl sm:text-5xl lg:text-[3.25rem] font-display font-black tracking-tight text-white leading-[1.15]">
            {{ t('companyHistory') }}<br class="hidden sm:block">
            {{ t('companyName') }} <span class="text-[#00FF88]">(IGENCO)</span>
          </h1>
          <p class="text-base sm:text-lg text-emerald-100/80 leading-relaxed max-w-3xl">
            ผู้ให้บริการที่ปรึกษา ออกแบบและพัฒนาระบบคอมพิวเตอร์ เครือข่ายสารสนเทศ และ Web Application คุณภาพสูง มุ่งมั่นส่งมอบผลงานที่เหนือความประทับใจ
          </p>
        </div>
      </div>
    </section>

    <main class="flex-1 max-w-[1440px] w-full mx-auto px-5 sm:px-10 lg:px-16 pb-20">
      <!-- Floating Glass Stats Bar -->
      <div class="relative z-20 -mt-10 sm:-mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-14 sm:mb-16">
        <div
          v-for="stat in quickStats"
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

      <!-- Main Narrative Content + Visual Showcase -->
      <div class="pb-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start border-b border-slate-200/80 dark:border-white/10">
        <!-- Left Column: Dynamic Block Content (Editable from /admin) -->
        <div class="lg:col-span-7 rounded-3xl bg-white dark:bg-[#071c14] border border-slate-200/90 dark:border-white/10 p-6 sm:p-8 shadow-sm">
          <NewsBlockArticle :blocks="historyContent.blocks" />
        </div>

        <!-- Right Column: Sticky About Us Navigation -->
        <div class="lg:col-span-5 lg:sticky lg:top-32">
          <AboutSideNav />
        </div>
      </div>

      <!-- Corporate Trust Statement Quote -->
      <div class="py-14 sm:py-16 border-b border-slate-200/80 dark:border-white/10">
        <div class="relative p-8 sm:p-12 lg:p-14 rounded-3xl bg-gradient-to-br from-emerald-50/90 via-white to-emerald-50/50 dark:from-[#062419] dark:via-[#071c14] dark:to-[#04140e] border border-[#00C864]/30 shadow-sm space-y-6 overflow-hidden">
          <div aria-hidden="true" class="pointer-events-none absolute -top-16 -right-16 w-64 h-64 rounded-full bg-[#00C864]/10 blur-3xl" />

          <div class="relative z-10 flex items-center justify-between">
            <div class="inline-flex items-center gap-2 text-xs font-mono font-bold tracking-[0.2em] uppercase text-[#00A854] dark:text-[#00FF88]">
              <Quote class="w-4 h-4" />
              <span>CORPORATE TRUST &amp; IMPACT // ความไว้วางใจจากลูกค้า</span>
            </div>
            <div class="text-xs font-mono opacity-50 hidden sm:block">
              IGENCO COMMITMENT
            </div>
          </div>

          <blockquote class="relative z-10 text-base sm:text-xl lg:text-2xl font-display font-medium text-[#022C22] dark:text-[#F8FAFC] leading-[1.85]">
            "จากการเอาใจใส่ต่อการพัฒนาระบบและบริการของเรา ปัจจุบันบริษัทฯ ได้รับความไว้วางใจจากลูกค้าทั้งองค์กรขนาดใหญ่ในภาครัฐและเอกชน ให้เป็นผู้พัฒนาและติดตั้งระบบงานสารสนเทศภายในองค์กร โดยระบบสามารถตอบสนองความต้องการและลดระยะเวลาในการปฏิบัติงานของผู้ใช้งาน ตลอดจนบูรณาการข้อมูลขององค์กร สามารถนำไปวางแผนทางการบริหารเพื่อพัฒนาองค์กรและศักยภาพของพนักงานให้มีประสิทธิภาพยิ่งขึ้นไป"
          </blockquote>

          <div class="relative z-10 pt-4 flex flex-wrap items-center justify-between gap-4 border-t border-emerald-900/10 dark:border-white/10 text-xs font-mono opacity-75">
            <div class="flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-[#00C864] dark:bg-[#00FF88]" />
              <span class="font-bold">{{ t('companyName') }} (IGENCO)</span>
            </div>
            <span>ส่งมอบความสำเร็จและบูรณาการข้อมูลเพื่อการบริหาร</span>
          </div>
        </div>
      </div>

      <!-- Accreditations & Certifications Cards -->
      <div class="py-14 sm:py-16 space-y-8 border-b border-slate-200/80 dark:border-white/10">
        <div class="space-y-2">
          <div class="text-xs font-mono font-bold tracking-[0.2em] uppercase text-[#00A854] dark:text-[#00FF88]">
            ACCREDITATIONS &amp; RECOGNITIONS // การรับรองและการขึ้นทะเบียนภาครัฐ
          </div>
          <h2 class="text-2xl sm:text-3xl lg:text-4xl font-display font-extrabold text-[#022C22] dark:text-white">
            มาตรฐานวิศวกรรมและการรับรองระดับชาติ
          </h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            v-for="acc in accreditations"
            :key="acc.title"
            class="relative overflow-hidden p-7 rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#071c14] shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all space-y-4"
          >
            <div aria-hidden="true" class="absolute inset-x-0 top-0 h-1" :style="{ backgroundColor: acc.color }" />
            <div
              class="w-11 h-11 rounded-2xl flex items-center justify-center border"
              :style="{ backgroundColor: `${acc.color}15`, borderColor: `${acc.color}35`, color: acc.color }"
            >
              <component :is="acc.icon" class="w-5 h-5" />
            </div>
            <div class="space-y-1.5">
              <h3 class="text-base sm:text-lg font-bold text-[#022C22] dark:text-white">{{ acc.title }}</h3>
              <div class="text-xs font-mono font-bold" :style="{ color: acc.color }">{{ acc.code }}</div>
              <div class="text-xs font-mono text-slate-500 dark:text-slate-400">{{ acc.sub }}</div>
            </div>
            <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-3 border-t border-slate-100 dark:border-white/10">
              {{ acc.desc }}
            </p>
          </div>
        </div>
      </div>

      <!-- National Alliances Grid -->
      <div class="py-14 sm:py-16 space-y-8 border-b border-slate-200/80 dark:border-white/10">
        <div class="space-y-2">
          <div class="text-xs font-mono font-bold tracking-[0.2em] uppercase text-[#00A854] dark:text-[#00FF88]">
            NATIONAL ALLIANCES // พันธมิตรและองค์กรสนับสนุน
          </div>
          <h2 class="text-2xl sm:text-3xl font-display font-extrabold text-[#022C22] dark:text-white">
            ร่วมมือกับหน่วยงานหลักที่สนับสนุนการพัฒนาซอฟต์แวร์ไทย
          </h2>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div
            v-for="al in alliances"
            :key="al.name"
            class="p-6 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#071c14] hover:border-[#00C864]/50 shadow-sm transition-all space-y-3"
          >
            <div class="inline-flex px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-[#00FF88]/15 border border-emerald-200 dark:border-[#00FF88]/30 text-[11px] font-mono font-extrabold text-[#00A854] dark:text-[#00FF88]">
              {{ al.badge }}
            </div>
            <div class="space-y-1">
              <div class="text-base font-bold text-[#022C22] dark:text-white">{{ al.name }}</div>
              <div class="text-xs font-semibold text-[#00A854] dark:text-[#00FF88]">{{ al.fullName }}</div>
            </div>
            <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{{ al.desc }}</p>
          </div>
        </div>
      </div>

      <!-- Navigation Footer -->
      <div class="pt-10 flex flex-wrap items-center justify-between gap-4">
        <NuxtLink
          to="/about/policy"
          class="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#00C864] text-[#022C22] dark:bg-[#00FF88] dark:text-[#020806] font-bold text-sm hover:opacity-90 transition-all shadow-md"
        >
          <span>อ่านนโยบายและวิสัยทัศน์องค์กรต่อไป</span>
          <ArrowUpRight class="w-4 h-4" />
        </NuxtLink>
        <NuxtLink
          to="/#about"
          class="px-4 py-2.5 rounded-full border border-slate-300 dark:border-white/15 text-xs font-mono font-semibold hover:border-[#00C864] transition-colors"
        >
          กลับสู่ภาพรวมเกี่ยวกับเรา
        </NuxtLink>
      </div>
    </main>

    <ContactFooter />
  </div>
</template>
