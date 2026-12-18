<script setup lang="ts">
const { t, tr } = useSiteText()
import {
  ShieldCheck,
  Lock,
  FileText,
  Scale
} from 'lucide-vue-next'
import { mergePdpaPage } from '~/shared/pdpaPage'
import { mergeHeroStatsWithIcons } from '~/shared/aboutHero'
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
</script>

<template>
  <AboutHistoryLayout
    eyebrow="PDPA & PRIVACY · การคุ้มครองข้อมูลส่วนบุคคล"
    :title="pdpaContent.heroTitle"
    :accent="pdpaContent.heroAccent"
    :lead="pdpaContent.heroLead"
    :crumb="t('personalData')"
    :stats="mergeHeroStatsWithIcons(pdpaContent.heroStats, quickHighlights)"
    :next="{ to: '/cookie-policy', label: 'อ่านนโยบายการใช้คุกกี้ (Cookie Policy)' }"
    :prev="{ to: '/about/careers', label: 'ย้อนกลับไปสมัครงาน' }"
  >
    <AboutChapters :blocks="pdpaContent.blocks" :label="t('personalData')" layout="history" />
  </AboutHistoryLayout>
</template>
