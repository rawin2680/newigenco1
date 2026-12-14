<script setup lang="ts">
import type { StrapiProductItem } from '~/types/strapi'

// ตัวอย่างหน้ารายละเอียดสินค้าแบบเดียวกับหน้าเว็บจริง (/admin/product-preview)
const props = defineProps<{ product: StrapiProductItem; fit?: boolean; height?: number; focusId?: string }>()
const emit = defineEmits<{ pick: [blockId: string] }>()
const payload = computed(() => ({ product: props.product }))
</script>

<template>
  <AdminSitePreviewFrame src="/admin/product-preview" title="พรีวิวหน้าสินค้า" message-type="igenco-product-preview"
    :payload="payload" :focus-id="focusId" @pick="emit('pick', $event)" :fit="fit" :height="height" />
</template>
