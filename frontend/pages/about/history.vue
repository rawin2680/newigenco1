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
  <AboutLayout
    eyebrow="HERITAGE & JOURNEY · ประวัติความเป็นมา"
    :title="t('companyHistory')"
    :accent="t('companyName') + ' (IGENCO)'"
    lead="ผู้ให้บริการที่ปรึกษา ออกแบบและพัฒนาระบบคอมพิวเตอร์ เครือข่ายสารสนเทศ และ Web Application คุณภาพสูง มุ่งมั่นส่งมอบผลงานที่เหนือความประทับใจ"
    :crumb="t('companyHistory')"
    :stats="quickStats"
    :next="{ to: '/about/policy', label: 'อ่านนโยบายและวิสัยทัศน์องค์กรต่อไป' }"
    :prev="{ to: '/#about', label: 'ภาพรวมเกี่ยวกับเรา' }"
  >
    <AboutChapters :blocks="historyContent.blocks" :label="t('companyHistory')" />

    <section class="border-t border-slate-900/10 py-12 lg:py-16">
      <div class="ab-card space-y-6 !p-8 sm:!p-12">
        <div class="inline-flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#00a854]"><Quote class="size-4" />CORPORATE TRUST · ความไว้วางใจจากลูกค้า</div>
        <blockquote class="text-lg font-medium leading-[1.9] text-[#0b1424] sm:text-xl lg:text-2xl">
          "จากการเอาใจใส่ต่อการพัฒนาระบบและบริการของเรา ปัจจุบันบริษัทฯ ได้รับความไว้วางใจจากลูกค้าทั้งองค์กรขนาดใหญ่ในภาครัฐและเอกชน ให้เป็นผู้พัฒนาและติดตั้งระบบงานสารสนเทศภายในองค์กร โดยระบบสามารถตอบสนองความต้องการและลดระยะเวลาในการปฏิบัติงานของผู้ใช้งาน ตลอดจนบูรณาการข้อมูลขององค์กร สามารถนำไปวางแผนทางการบริหารเพื่อพัฒนาองค์กรและศักยภาพของพนักงานให้มีประสิทธิภาพยิ่งขึ้นไป"
        </blockquote>
        <div class="flex items-center gap-2 border-t border-slate-900/10 pt-4 text-xs font-bold text-slate-600"><span class="size-2 rounded-full bg-[#00a854]" />{{ t('companyName') }} (IGENCO) · ส่งมอบความสำเร็จและบูรณาการข้อมูลเพื่อการบริหาร</div>
      </div>
    </section>

    <section class="space-y-8 border-t border-slate-900/10 py-12 lg:py-16">
      <div class="space-y-2">
        <div class="text-xs font-bold tracking-[0.18em] text-[#00a854]">ACCREDITATIONS · การรับรองและการขึ้นทะเบียนภาครัฐ</div>
        <h2 class="text-[clamp(1.6rem,3vw,2.4rem)] font-black tracking-tight">มาตรฐานวิศวกรรมและการรับรองระดับชาติ</h2>
      </div>
      <div class="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div v-for="acc in accreditations" :key="acc.title" class="ab-card space-y-4">
          <div aria-hidden="true" class="absolute inset-x-0 top-0 h-1" :style="{ backgroundColor: acc.color }" />
          <div class="flex size-11 items-center justify-center rounded-2xl border" :style="{ backgroundColor: `${acc.color}15`, borderColor: `${acc.color}35`, color: acc.color }"><component :is="acc.icon" class="size-5" /></div>
          <div class="space-y-1.5">
            <h3 class="text-base font-bold sm:text-lg">{{ acc.title }}</h3>
            <div class="text-xs font-bold" :style="{ color: acc.color }">{{ acc.code }}</div>
            <div class="text-xs text-slate-500">{{ acc.sub }}</div>
          </div>
          <p class="border-t border-slate-100 pt-3 text-sm leading-relaxed text-slate-600">{{ acc.desc }}</p>
        </div>
      </div>
    </section>

    <section class="space-y-8 border-t border-slate-900/10 py-12 lg:py-16">
      <div class="space-y-2">
        <div class="text-xs font-bold tracking-[0.18em] text-[#00a854]">NATIONAL ALLIANCES · พันธมิตรและองค์กรสนับสนุน</div>
        <h2 class="text-[clamp(1.6rem,3vw,2.4rem)] font-black tracking-tight">ร่วมมือกับหน่วยงานหลักที่สนับสนุนการพัฒนาซอฟต์แวร์ไทย</h2>
      </div>
      <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div v-for="al in alliances" :key="al.name" class="ab-card space-y-3 !p-6">
          <div class="ab-mono inline-flex rounded-lg border border-[#00a854]/30 bg-[#00a854]/10 px-2.5 py-1 text-[11px] font-extrabold text-[#00a854]">{{ al.badge }}</div>
          <div class="space-y-1"><div class="text-base font-bold">{{ al.name }}</div><div class="text-xs font-semibold text-[#00a854]">{{ al.fullName }}</div></div>
          <p class="text-xs leading-relaxed text-slate-600">{{ al.desc }}</p>
        </div>
      </div>
    </section>
  </AboutLayout>
</template>
