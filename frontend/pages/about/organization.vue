<script setup lang="ts">
const { tr } = useSiteText()
import { Building2, Network, Users, ShieldCheck } from 'lucide-vue-next'
import { mergeOrganizationPage } from '~/shared/organizationPage'
import { localizedPageContent } from '~/shared/contentTranslations'
import { useLiveRefresh } from '~/composables/useLiveRefresh'

const { data: fetchedOrg, refresh: refreshOrg } = await useAsyncData('organization-page-content', () =>
  $fetch<{ data: unknown }>('/api/organization-page')
)
const { locale } = useLocale()
const orgSource = computed(() => mergeOrganizationPage(fetchedOrg.value?.data))
const orgContent = computed(() => localizedPageContent(orgSource.value, locale.value))
useLiveRefresh(async () => {
  await refreshOrg()
})

const totalDepartments = computed(() =>
  orgContent.value.divisions.reduce((sum, div) => sum + div.departments.length, 0)
)

const quickHighlights = computed(() => [
  {
    icon: Building2,
    value: '1 CEO',
    label: orgContent.value.ceo.title || tr('ผู้บริหารสูงสุดและกำหนดยุทธศาสตร์'),
    accent: false
  },
  {
    icon: Network,
    value: `${orgContent.value.divisions.length} ${tr('สายงาน')}`,
    label: orgContent.value.divisions.map(d => d.shortTitle || d.title).filter(Boolean).join(' · ') || tr('สายงานหลักขององค์กร'),
    accent: true
  },
  {
    icon: Users,
    value: `${totalDepartments.value} ${tr('ฝ่าย')}`,
    label: tr('ทีมผู้เชี่ยวชาญเฉพาะด้านครบวงจร'),
    accent: false
  },
  {
    icon: ShieldCheck,
    value: 'ISO 29110',
    label: tr('มาตรฐานวิศวกรรมซอฟต์แวร์สากล'),
    accent: true
  }
])

useHead(() => ({
  title: `${orgContent.value.heroTitle} - ${tr('บริษัท ไอเจนโก้ จำกัด')} (IGENCO)`,
  meta: [
    {
      name: 'description',
      content: orgContent.value.heroLead
    }
  ]
}))
</script>

<template>
  <AboutHistoryLayout
    :eyebrow="tr('เกี่ยวกับเรา')"
    :title="orgContent.heroTitle"
    :accent="orgContent.heroAccent"
    :lead="orgContent.heroLead"
    crumb="แผนผังการบริหาร"
    :stats="quickHighlights"
    :prev="{ to: '/about/values', label: 'ค่านิยมและวัฒนธรรมองค์กร' }"
    :next="{ to: '/about/careers', label: 'สมัครงาน' }"
  >
    <OrgChartView :content="orgContent" />
  </AboutHistoryLayout>
</template>
