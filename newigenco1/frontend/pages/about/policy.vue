<script setup lang="ts">
const { t } = useSiteText()
import AppHeader from '~/components/AppHeader.vue'
import ContactFooter from '~/components/ContactFooter.vue'
import {
  FileText,
  ArrowLeft,
  ArrowUpRight,
  Target,
  Eye,
  ShieldCheck,
  HeartHandshake,
  Award,
  Sparkles
} from 'lucide-vue-next'
import { mergePolicyPage } from '~/shared/policyPage'
import { localizedPageContent } from '~/shared/contentTranslations'
import { useLiveRefresh } from '~/composables/useLiveRefresh'

const { data: fetchedPolicy, refresh: refreshPolicy } = await useAsyncData('policy-page-content', () =>
  $fetch<{ data: unknown }>('/api/policy-page')
)
const { locale } = useLocale()
const policySource = computed(() => mergePolicyPage(fetchedPolicy.value?.data))
const policyContent = computed(() => localizedPageContent(policySource.value, locale.value))
useLiveRefresh(async () => { await refreshPolicy() })

useHead({
  title: 'นโยบายบริษัท วิสัยทัศน์และพันธกิจ - บริษัท ไอเจนโก้ จำกัด (IGENCO)',
  meta: [
    {
      name: 'description',
      content: 'นโยบายบริษัท วิสัยทัศน์ และพันธกิจ บริษัท ไอเจนโก้ จำกัด มุ่งสู่การเป็นผู้นำด้านการพัฒนาและให้บริการระบบเทคโนโลยีสารสนเทศตามมาตรฐานสากล ภายใต้บรรษัทภิบาล'
    }
  ]
})

const quickHighlights = [
  {
    icon: Eye,
    value: 'VISION',
    label: 'ผู้นำด้านระบบเทคโนโลยีสารสนเทศ',
    accent: false
  },
  {
    icon: Target,
    value: '4 พันธกิจ',
    label: 'ส่งมอบคุณค่าและโซลูชันทันสมัย',
    accent: true
  },
  {
    icon: Award,
    value: 'ISO 29110',
    label: 'ควบคุมคุณภาพตามมาตรฐานสากล',
    accent: false
  },
  {
    icon: ShieldCheck,
    value: 'ธรรมาภิบาล',
    label: 'ซื่อสัตย์ โปร่งใส ตรวจสอบได้',
    accent: true
  }
]

const policyPillars = [
  {
    icon: HeartHandshake,
    title: 'Close Client Collaboration',
    th: 'การทำงานอย่างใกล้ชิดกับลูกค้า',
    desc: 'ใส่ใจในทุกขั้นตอนและแนวทางการพัฒนาระบบ เพื่อให้ตอบสนองเป้าหมายของลูกค้าอย่างแท้จริง'
  },
  {
    icon: Target,
    title: 'Proprietary Innovation',
    th: 'ผลิตภัณฑ์คุณภาพแบรนด์ IGENCO',
    desc: 'วิจัยและพัฒนาผลิตภัณฑ์ Web Application ที่ได้มาตรฐานและมีประสิทธิภาพสูง'
  },
  {
    icon: ShieldCheck,
    title: 'Sustainability & Governance',
    th: 'ความต่อเนื่องและยั่งยืนตามมาตรฐานสากล',
    desc: 'ควบคุมคุณภาพตามมาตรฐาน ISO/IEC 29110 พร้อมดำเนินงานด้วยความซื่อสัตย์และโปร่งใส'
  }
]
</script>

<template>
  <AboutLayout
    eyebrow="CORPORATE POLICY · นโยบายและเจตนารมณ์องค์กร"
    :title="t('companyPolicy')"
    :accent="t('visionAndMission') + ' (IGENCO)'"
    lead="เจตนารมณ์ วิสัยทัศน์ และพันธกิจในการขับเคลื่อนวิศวกรรมซอฟต์แวร์ไทยสู่ความเป็นเลิศตามมาตรฐานสากล ภายใต้หลักบรรษัทภิบาล"
    :crumb="t('companyPolicy')"
    :stats="quickHighlights"
    :next="{ to: '/about/values', label: 'อ่านค่านิยมและวัฒนธรรมองค์กร (SMART) ต่อไป' }"
    :prev="{ to: '/about/history', label: 'ย้อนกลับไปประวัติความเป็นมา' }"
  >
    <section class="pb-6">
      <p class="mb-2 text-center text-xs font-bold tracking-[0.18em] text-[#00a854]">หลักการสำคัญของนโยบาย · เลื่อนดู</p>
      <CardStrip :items="policyPillars.map(x => ({ key: x.title, title: x.th, icon: x.icon, tag: 'POLICY', desc: x.desc }))" label="หลักการสำคัญของนโยบาย" :height="320" />
    </section>
    <AboutChapters :blocks="policyContent.blocks" :label="t('companyPolicy')" />
  </AboutLayout>
</template>
