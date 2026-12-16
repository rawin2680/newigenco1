<script setup lang="ts">
import type { NewsBlock } from '~/shared/newsBlocks'

// หน้าดูตัวอย่างเนื้อหาหน้า "เกี่ยวกับเรา" (ประวัติ ค่านิยม นโยบาย PDPA) ในหน้าต่างแก้ไข
// รับบล็อกที่กำลังแก้จากหลังบ้านผ่าน postMessage แล้ววาดด้วย AboutChapters ตัวเดียวกับหน้าเว็บจริง
definePageMeta({ layout: false })
usePreviewLink()
useSeoMeta({ robots: 'noindex, nofollow' })

const blocks = ref<NewsBlock[]>()
const label = ref('')
function receive(event: MessageEvent) {
  if (event.origin !== window.location.origin || event.source !== window.parent || event.data?.type !== 'igenco-about-preview') return
  blocks.value = event.data.blocks
  label.value = event.data.label || ''
}
onMounted(() => {
  window.addEventListener('message', receive)
  if (window.parent !== window) window.parent.postMessage('igenco-about-preview-ready', window.location.origin)
})
onBeforeUnmount(() => window.removeEventListener('message', receive))
</script>

<template>
  <div class="min-h-screen bg-white px-5 py-12 text-[#0b1424] sm:px-10">
    <div class="mx-auto max-w-[1180px]">
      <AboutChapters v-if="blocks" :blocks="blocks" :label="label" :layout="useRoute().query.layout === 'default' ? undefined : 'history'" />
    </div>
  </div>
</template>
