<script setup lang="ts">
import type { NewsItem } from '~/composables/useNews'

// ตัวอย่างหน้าข่าวแบบเดียวกับหน้าเว็บจริง (/admin/news-preview)
const props = defineProps<{ article: NewsItem; fit?: boolean; height?: number; focusId?: string }>()
const emit = defineEmits<{ pick: [blockId: string] }>()
const payload = computed(() => ({ article: props.article }))
</script>

<template>
  <AdminSitePreviewFrame src="/admin/news-preview" title="พรีวิวหน้าข่าว" message-type="igenco-news-preview"
    :payload="payload" :focus-id="focusId" @pick="emit('pick', $event)" :fit="fit" :height="height" :initial-viewport="fit ? 1280 : 390" />
</template>
