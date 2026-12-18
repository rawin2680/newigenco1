<script setup lang="ts">
const { t, tr } = useSiteText()
import { Briefcase, Award, Mail, Sparkles } from 'lucide-vue-next'
import { mergeCareersPage } from '~/shared/careersPage'
import { mergeHeroStatsWithIcons } from '~/shared/aboutHero'
import { localizedPageContent } from '~/shared/contentTranslations'
import { useLiveRefresh } from '~/composables/useLiveRefresh'

const { data: fetchedCareers, refresh: refreshCareers } = await useAsyncData('careers-page-content', () =>
  $fetch<{ data: unknown }>('/api/careers-page')
)
const { locale } = useLocale()
const careersSource = computed(() => mergeCareersPage(fetchedCareers.value?.data))
const careersContent = computed(() => localizedPageContent(careersSource.value, locale.value))
useLiveRefresh(async () => { await refreshCareers() })

useHead({
  title: computed(() => tr('ร่วมงานกับเรา (Careers) - บริษัท ไอเจนโก้ จำกัด (IGENCO)')),
  meta: [
    {
      name: 'description',
      content: 'ร่วมงานกับบริษัท ไอเจนโก้ จำกัด (IGENCO) ตำแหน่ง Project Manager, System Analyst, Programmer, Implementer พร้อมสวัสดิการครบครัน ส่ง Resume ทาง siraprapa@igenco.co.th'
    }
  ]
})

const quickHighlights = [
  { icon: Briefcase, value: '4 ตำแหน่ง', label: 'PM · SA/SE · Programmer · Implementer', accent: false },
  { icon: Award, value: '8 สวัสดิการ', label: 'ประกัน กองทุนสำรองฯ ทุนศึกษา โบนัส', accent: true },
  { icon: Mail, value: 'ออนไลน์ 100%', label: 'ส่ง Resume ทาง E-mail ไม่ต้องเดินทาง', accent: false },
  { icon: Sparkles, value: 'บรรทัดฐานมืออาชีพ', label: 'ทำงานตรงสาย พัฒนาทักษะจริง', accent: true }
]
</script>

<template>
  <AboutHistoryLayout
    :eyebrow="tr('CAREERS · ร่วมงานกับเรา')"
    :title="careersContent.heroTitle"
    :accent="careersContent.heroAccent"
    :lead="careersContent.heroLead"
    :crumb="t('careersAndBenefits')"
    :stats="mergeHeroStatsWithIcons(careersContent.heroStats, quickHighlights)"
    :prev="{ to: '/about/values', label: 'ย้อนกลับไปค่านิยมและวัฒนธรรมองค์กร' }"
    :next="{ to: '/about/pdpa', label: 'อ่านนโยบายคุ้มครองข้อมูลส่วนบุคคล (PDPA) ต่อไป' }"
  >
    <AboutChapters :blocks="careersContent.blocks" :label="t('careersAndBenefits')" layout="history" />
  </AboutHistoryLayout>
</template>
