<script setup lang="ts">
import { Calendar, Landmark, Briefcase, Users } from 'lucide-vue-next'
import { mergeHistoryPage } from '~/shared/historyPage'
import { localizedPageContent } from '~/shared/contentTranslations'
import { useLiveRefresh } from '~/composables/useLiveRefresh'

const { t, tr } = useSiteText()

const { data: fetchedHistory, refresh: refreshHistory } = await useAsyncData('history-page-content', () =>
  $fetch<{ data: unknown }>('/api/history-page')
)
const { locale } = useLocale()
const historySource = computed(() => mergeHistoryPage(fetchedHistory.value?.data))
const historyContent = computed(() => localizedPageContent(historySource.value, locale.value))
useLiveRefresh(async () => { await refreshHistory() })

useHead({
  title: computed(() => tr('ประวัติความเป็นมา (Heritage & Journey) - บริษัท ไอเจนโก้ จำกัด (IGENCO)')),
  meta: [
    {
      name: 'description',
      content: computed(() => tr('ประวัติการก่อตั้งบริษัท ไอเจนโก้ จำกัด (IGENCO) 15 มีนาคม 2553 บุคลากรผู้เชี่ยวชาญ IT ประสบการณ์กว่า 20 ปี ที่ปรึกษาขึ้นทะเบียนกระทรวงการคลัง มาตรฐาน ISO/IEC 29110 และการส่งเสริมการลงทุนจาก BOI'))
    }
  ]
})

const quickStats = [
  { icon: Calendar, value: '15 มี.ค. 2553', label: 'วันจัดตั้งบริษัท IGENCO' },
  { icon: Users, value: '20+ ปี', label: 'ประสบการณ์ทีมงานในสายงาน IT' },
  { icon: Briefcase, value: '100+ องค์กร', label: 'ภาครัฐ รัฐวิสาหกิจ และเอกชน' },
  { icon: Landmark, value: 'MOF 4232', label: 'ที่ปรึกษาระดับ 2 กระทรวงการคลัง' }
]
</script>

<template>
  <AboutHistoryLayout
    :eyebrow="tr('เกี่ยวกับเรา')"
    :title="t('companyHistory')"
    :accent="`${t('companyName')} (IGENCO)`"
    :lead="tr('ผู้ให้บริการที่ปรึกษา ออกแบบและพัฒนาระบบคอมพิวเตอร์ เครือข่ายสารสนเทศ และ Web Application คุณภาพสูง มุ่งมั่นส่งมอบผลงานที่เหนือความประทับใจ')"
    :stats="quickStats"
    quote='"ด้วยความใส่ใจในทุกขั้นตอนของการพัฒนาและบริการ IGENCO จึงได้รับความไว้วางใจจากองค์กรขนาดใหญ่ทั้งภาครัฐและเอกชน ให้พัฒนาระบบสารสนเทศที่ช่วยลดขั้นตอนการทำงาน บูรณาการข้อมูล และยกระดับประสิทธิภาพการบริหารองค์กรอย่างยั่งยืน"'
    :quote-footer="`${t('companyName')} (IGENCO) · ${tr('ส่งมอบความสำเร็จและบูรณาการข้อมูลเพื่อการบริหาร')}`"
  >
    <AboutChapters :blocks="historyContent.blocks" :label="t('companyHistory')" layout="history" />
  </AboutHistoryLayout>
</template>
