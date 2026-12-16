<script setup lang="ts">
import AppHeader from '~/components/AppHeader.vue'
import ContactFooter from '~/components/ContactFooter.vue'
import {
  History,
  FileText,
  Mail,
  ArrowUpRight,
  Calendar,
  Landmark,
  Quote,
  Briefcase,
  Code2,
  Users
} from 'lucide-vue-next'
import { mergeHistoryPage } from '~/shared/historyPage'
import { localizedPageContent } from '~/shared/contentTranslations'
import { useLiveRefresh } from '~/composables/useLiveRefresh'
import { isPathPublished, mergeNavbarConfig } from '~/shared/navbarConfig'

const { t } = useSiteText()

const { data: fetchedHistory, refresh: refreshHistory } = await useAsyncData('history-page-content', () =>
  $fetch<{ data: unknown }>('/api/history-page')
)
const { locale } = useLocale()
const historySource = computed(() => mergeHistoryPage(fetchedHistory.value?.data))
const historyContent = computed(() => localizedPageContent(historySource.value, locale.value))
const { data: fetchedNavbar, refresh: refreshNavbar } = await useAsyncData('history-page-navbar', () =>
  $fetch<{ data: unknown }>('/api/navbar-config')
)
const navbar = computed(() => mergeNavbarConfig(fetchedNavbar.value?.data))
const sectionLinks = computed(() => [
  { to: '#overview', label: 'ภาพรวม', icon: History },
  ...(isPathPublished(navbar.value.items, '/about/policy') ? [{ to: '/about/policy', label: 'นโยบายและวิสัยทัศน์', icon: FileText }] : []),
  ...(isPathPublished(navbar.value.items, '/contact') ? [{ to: '/contact', label: 'ติดต่อเรา', icon: Mail }] : [])
])
useLiveRefresh(async () => { await Promise.all([refreshHistory(), refreshNavbar()]) })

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
    label: 'วันจัดตั้งบริษัท IGENCO'
  },
  {
    icon: Users,
    value: '20+ ปี',
    label: 'ประสบการณ์ทีมงานในสายงาน IT'
  },
  {
    icon: Briefcase,
    value: '100+ องค์กร',
    label: 'ภาครัฐ รัฐวิสาหกิจ และเอกชน'
  },
  {
    icon: Landmark,
    value: 'MOF 4232',
    label: 'ที่ปรึกษาระดับ 2 กระทรวงการคลัง'
  }
]

</script>

<template>
  <div class="history-page min-h-screen overflow-x-clip text-slate-900 dark:text-slate-100">
    <AppHeader />
    <header class="history-hero">
      <div class="history-shell relative">
        <NuxtLink to="/#about" class="inline-block rounded-full border border-emerald-300/50 px-3 py-1 text-xs font-bold text-emerald-100">เกี่ยวกับเรา</NuxtLink>
        <h1 class="mt-4 max-w-4xl font-display text-[clamp(2rem,5.2vw,4.5rem)] font-black leading-[1.18] tracking-tight">
          {{ t('companyHistory') }}
          <span class="mt-1 block text-[clamp(1.55rem,3.6vw,3.15rem)] text-emerald-300">{{ t('companyName') }} (IGENCO)</span>
        </h1>
        <p class="mt-5 max-w-2xl text-base leading-relaxed text-emerald-50/85 sm:text-lg">
          ผู้ให้บริการที่ปรึกษา ออกแบบและพัฒนาระบบคอมพิวเตอร์ เครือข่ายสารสนเทศ และ Web Application คุณภาพสูง มุ่งมั่นส่งมอบผลงานที่เหนือความประทับใจ
        </p>
        <ul class="mt-9 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <li v-for="stat in quickStats" :key="stat.label" class="history-stat">
            <span class="history-stat-icon"><component :is="stat.icon" class="size-5" aria-hidden="true" /></span>
            <strong class="mt-3 block font-display text-base font-black sm:text-xl">{{ stat.value }}</strong>
            <span class="mt-1 block text-xs leading-snug text-emerald-50/80 sm:text-sm">{{ stat.label }}</span>
          </li>
        </ul>
      </div>
    </header>

    <main class="history-shell pb-14">
      <nav class="history-nav" aria-label="เมนูประวัติความเป็นมา">
        <NuxtLink v-for="link in sectionLinks" :key="link.to" :to="link.to">
          <component :is="link.icon" class="size-4 shrink-0" aria-hidden="true" />{{ link.label }}
        </NuxtLink>
      </nav>

      <section id="overview" class="history-stack scroll-mt-24" aria-label="ภาพรวมประวัติความเป็นมา">
        <AboutChapters :blocks="historyContent.blocks" :label="t('companyHistory')" layout="history" />
      </section>

      <section class="history-panel mt-5">
      <div class="space-y-4">
        <div class="inline-flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#00a854]"><Quote class="size-4" />CORPORATE TRUST · ความไว้วางใจจากลูกค้า</div>
        <blockquote class="text-lg font-medium leading-[1.9] text-slate-900 dark:text-slate-100 sm:text-xl lg:text-2xl">
          "จากการเอาใจใส่ต่อการพัฒนาระบบและบริการของเรา ปัจจุบันบริษัทฯ ได้รับความไว้วางใจจากลูกค้าทั้งองค์กรขนาดใหญ่ในภาครัฐและเอกชน ให้เป็นผู้พัฒนาและติดตั้งระบบงานสารสนเทศภายในองค์กร โดยระบบสามารถตอบสนองความต้องการและลดระยะเวลาในการปฏิบัติงานของผู้ใช้งาน ตลอดจนบูรณาการข้อมูลขององค์กร สามารถนำไปวางแผนทางการบริหารเพื่อพัฒนาองค์กรและศักยภาพของพนักงานให้มีประสิทธิภาพยิ่งขึ้นไป"
        </blockquote>
        <div class="flex items-center gap-2 border-t border-slate-900/10 pt-4 text-xs font-bold text-slate-600 dark:text-slate-300"><span class="size-2 rounded-full bg-[#00a854]" />{{ t('companyName') }} (IGENCO) · ส่งมอบความสำเร็จและบูรณาการข้อมูลเพื่อการบริหาร</div>
      </div>
    </section>

    <div v-if="isPathPublished(navbar.items, '/contact')" class="history-cta">
      <h2 class="text-xl font-black">สนใจข้อมูลเพิ่มเติมหรือต้องการคำปรึกษา?</h2>
      <NuxtLink to="/contact" class="inline-flex items-center gap-2 rounded-xl bg-emerald-300 px-4 py-2 font-bold text-emerald-950">ติดต่อสอบถาม <ArrowUpRight class="size-4" aria-hidden="true" /></NuxtLink>
    </div>
    </main>
    <ContactFooter />
  </div>
</template>

<style scoped>
.history-page { background: radial-gradient(ellipse at 12% 30%, #e4f5ee, transparent 36%), #f6f8fb; }
.history-shell { width: 100%; max-width: 1440px; margin-inline: auto; padding-inline: clamp(1.25rem, 4.5vw, 4rem); }
.history-hero {
  padding: clamp(6rem, 11vw, 9rem) 0 4.5rem;
  color: white;
  background: linear-gradient(90deg, #022015e0, #033222a6 52%, #02201566), url('/images/hero-datacenter-bg.jpg') center / cover no-repeat, #03261a;
}
.history-stat { position: relative; min-width: 0; padding: clamp(.85rem, 2vw, 1.3rem); overflow-wrap: anywhere; border: 1px solid #a3f4d039; border-radius: 1.25rem; background: linear-gradient(160deg, #063d29d2, #021810cf); box-shadow: 0 20px 36px -24px #0009; }
.history-stat::before { position: absolute; inset: 0 1rem auto; height: 1px; content: ''; background: linear-gradient(90deg, transparent, #00e985, transparent); }
.history-stat-icon { display: grid; width: 2.4rem; height: 2.4rem; place-items: center; border: 1px solid #00ff884d; border-radius: .85rem; color: #6effb6; background: #00ff881f; }
.history-nav { position: relative; display: flex; gap: .4rem; overflow-x: auto; margin: -1.65rem 0 1.5rem; padding: .5rem; border: 1px solid white; border-radius: 1rem; background: #f5fbff; box-shadow: 0 12px 28px #1746631e; }
.history-nav a { display: inline-flex; flex: 1 0 auto; justify-content: center; align-items: center; gap: .45rem; padding: .7rem .85rem; border-radius: .7rem; font-size: .875rem; font-weight: 700; }
.history-nav a:first-child, .history-nav a:hover { background: #c6f3e3; color: #064b38; }
.history-panel { padding: clamp(1.1rem, 3vw, 2rem); border-radius: 1.25rem; border: 1px solid #fff; background: #f7fbff; box-shadow: 0 12px 30px #1438500e; }
.history-cta { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem; margin-top: 1.25rem; padding: clamp(1.25rem, 4vw, 2.5rem); border-radius: 1.15rem; color: white; background: linear-gradient(125deg, #091f2c, #105448); }
:global(.dark) .history-page { background: #0b1d27; }
:global(.dark) .history-panel, :global(.dark) .history-nav { border-color: #345261; background: #142b37; }
@media (max-width: 640px) {
  .history-hero { background-image: linear-gradient(90deg, #022015f4, #033222b5), url('/images/hero-datacenter-bg.jpg'); }
}
</style>
