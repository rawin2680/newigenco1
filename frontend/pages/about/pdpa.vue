<script setup lang="ts">
const { t, tr } = useSiteText()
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
  title: computed(() => tr('การคุ้มครองข้อมูลส่วนบุคคล (PDPA) - บริษัท ไอเจนโก้ จำกัด (IGENCO)')),
  meta: [
    {
      name: 'description',
      content: computed(() => tr('นโยบายการคุ้มครองข้อมูลส่วนบุคคล (PDPA) พ.ศ. 2562 บริษัท ไอเจนโก้ จำกัด (IGENCO) เอกสารประกาศความเป็นส่วนตัว และสิทธิของเจ้าของข้อมูล'))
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
  <AboutHistoryLayout
    :eyebrow="tr('PDPA & PRIVACY · การคุ้มครองข้อมูลส่วนบุคคล')"
    :title="t('personalData')"
    :accent="t('privacyPolicy') + ' (PDPA)'"
    :lead="tr('บริษัท ไอเจนโก้ จำกัด ให้ความสำคัญอย่างยิ่งต่อการคุ้มครองข้อมูลส่วนบุคคลของท่านตามพระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562')"
    :crumb="t('personalData')"
    :stats="quickHighlights"
    :next="{ to: '/cookie-policy', label: 'อ่านนโยบายการใช้คุกกี้ (Cookie Policy)' }"
    :prev="{ to: '/about/careers', label: 'ย้อนกลับไปสมัครงาน' }"
  >
    <div class="grid grid-cols-1 gap-4 pb-10 sm:grid-cols-2">
      <a v-for="doc in pdpaDocuments" :key="doc.title" :href="doc.href" target="_blank" rel="noopener noreferrer" class="ab-card group flex items-start gap-4 !p-5">
        <span class="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#00a854]/30 bg-[#00a854]/10 text-[#00a854]"><component :is="doc.icon" class="size-5" /></span>
        <div class="min-w-0 flex-1 space-y-1">
          <div class="flex items-start justify-between gap-2">
            <h2 class="text-sm font-bold leading-snug group-hover:text-[#00a854]">{{ tr(doc.title) }}</h2>
            <ArrowUpRight class="size-4 shrink-0 opacity-50 group-hover:opacity-100" />
          </div>
          <div class="ab-mono text-[11px] text-slate-500">{{ tr(doc.en) }} · PDF</div>
        </div>
      </a>
    </div>
    <AboutChapters :blocks="pdpaContent.blocks" :label="t('personalData')" layout="history" />
  </AboutHistoryLayout>
</template>
