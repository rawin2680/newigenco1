<script setup lang="ts">
const { t, tr } = useSiteText()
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
import { mergeHeroStatsWithIcons } from '~/shared/aboutHero'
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
  title: computed(() => tr('ค่านิยมและวัฒนธรรมองค์กร (Small & Smart) - บริษัท ไอเจนโก้ จำกัด (IGENCO)')),
  meta: [
    {
      name: 'description',
      content: computed(() => tr('ค่านิยมและวัฒนธรรมองค์กร บริษัท ไอเจนโก้ จำกัด ยึดถือแนวคิด Small & Smart บนหลักการรองรับการเปลี่ยนแปลง และค่านิยมหลัก SMART: Synergy, Morality, Accountability, Responsibility, Transparency'))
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
  <AboutHistoryLayout
    :eyebrow="tr('CULTURE & CORE VALUES · ค่านิยมและวัฒนธรรมองค์กร')"
    :title="valuesContent.heroTitle"
    :accent="valuesContent.heroAccent"
    :lead="valuesContent.heroLead"
    :crumb="t('companyCulture')"
    :stats="mergeHeroStatsWithIcons(valuesContent.heroStats, quickHighlights)"
    :next="{ to: '/about/organization', label: 'ดูแผนผังและโครงสร้างการบริหารงานต่อไป' }"
    :prev="{ to: '/about/policy', label: 'ย้อนกลับไปนโยบายบริษัท' }"
  >
    <AboutChapters :blocks="valuesContent.blocks" :label="t('companyCulture')" layout="history" />
  </AboutHistoryLayout>
</template>
