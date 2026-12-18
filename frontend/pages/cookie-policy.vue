<script setup lang="ts">
import { Cookie, ShieldCheck, BarChart3, SlidersHorizontal } from 'lucide-vue-next'
import { mergeCookiePolicyPage } from '~/shared/cookiePolicyPage'
import { mergeHeroStatsWithIcons } from '~/shared/aboutHero'
import { localizedPageContent } from '~/shared/contentTranslations'
import { useLiveRefresh } from '~/composables/useLiveRefresh'

const { t, tr } = useSiteText()
const { data: fetchedCookie, refresh: refreshCookie } = await useAsyncData('cookie-policy-page-content', () =>
  $fetch<{ data: unknown }>('/api/cookie-policy-page')
)
const { locale } = useLocale()
const cookieSource = computed(() => mergeCookiePolicyPage(fetchedCookie.value?.data))
const cookieContent = computed(() => localizedPageContent(cookieSource.value, locale.value))
useLiveRefresh(async () => { await refreshCookie() })

useHead({
  title: computed(() => tr('นโยบายการใช้คุกกี้ (Cookie Policy) - บริษัท ไอเจนโก้ จำกัด (IGENCO)')),
  meta: [
    {
      name: 'description',
      content: 'นโยบายการใช้คุกกี้ (Cookie Policy) บริษัท ไอเจนโก้ จำกัด รายละเอียดประเภทคุกกี้และการตั้งค่าการใช้งาน'
    }
  ]
})

const quickHighlights = [
  { icon: Cookie, value: 'Cookies', label: 'จดจำการตั้งค่าและภาษาที่เลือก', accent: false },
  { icon: ShieldCheck, value: 'Necessary', label: 'รองรับการทำงานพื้นฐานและความปลอดภัย', accent: true },
  { icon: BarChart3, value: 'Analytics', label: 'วิเคราะห์ประสิทธิภาพเพื่อปรับปรุงเว็บ', accent: false },
  { icon: SlidersHorizontal, value: 'Control', label: 'จัดการเปิด-ปิดคุกกี้ได้ผ่านเบราว์เซอร์', accent: true }
]
</script>

<template>
  <AboutHistoryLayout
    :eyebrow="tr('COOKIE POLICY · นโยบายการใช้คุกกี้')"
    :title="cookieContent.heroTitle"
    :accent="cookieContent.heroAccent"
    :lead="cookieContent.heroLead"
    :crumb="t('cookiePolicy')"
    :stats="mergeHeroStatsWithIcons(cookieContent.heroStats, quickHighlights)"
    :prev="{ to: '/about/pdpa', label: 'ย้อนกลับไปนโยบายความเป็นส่วนตัว (PDPA)' }"
    :next="{ to: '/contact', label: 'ติดต่อสอบถามหรือขอคำปรึกษา' }"
  >
    <AboutChapters :blocks="cookieContent.blocks" :label="t('cookiePolicy')" layout="history" />
  </AboutHistoryLayout>
</template>
