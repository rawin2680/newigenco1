<script setup lang="ts">
const { tr } = useSiteText()
import type { TopicShowcaseItem } from '~/components/TopicCardDeckShowcase.vue'
import { useLiveRefresh } from '~/composables/useLiveRefresh'

const { data, refresh } = await useAsyncData('about-showcase-page', () =>
  $fetch<{ items: TopicShowcaseItem[] }>('/api/about-showcase')
)

useLiveRefresh(async () => { await refresh() })

const items = computed(() => data.value?.items || [])

useHead({
  title: computed(() => tr('เกี่ยวกับเราทั้งหมด - บริษัท ไอเจนโก้ จำกัด (IGENCO)')),
  meta: [
    {
      name: 'description',
      content: computed(() => tr('รวมข้อมูลเกี่ยวกับบริษัท ไอเจนโก้ จำกัด ประวัติความเป็นมา นโยบาย ค่านิยม แผนผังการบริหาร สมัครงาน และนโยบายคุ้มครองข้อมูล'))
    }
  ]
})
</script>

<template>
  <div class="relative min-h-screen overflow-x-clip text-[#022C22] dark:text-[#F4FBF7] transition-colors selection:bg-[#00C864] selection:text-[#022C22]">
    <ProductParticleField accent="#00a854" />
    <AppHeader />

    <TopicCardDeckShowcase
      :eyebrow="tr('เกี่ยวกับเรา')"
      :title="tr('เกี่ยวกับเราทั้งหมด')"
      :subtitle="tr('ทำความรู้จักประวัติความเป็นมา นโยบาย ค่านิยม โครงสร้างองค์กร การร่วมงานกับเรา และนโยบายคุ้มครองข้อมูลของบริษัท ไอเจนโก้ จำกัด')"
      :items="items"
    />

    <ContactFooter />
  </div>
</template>
