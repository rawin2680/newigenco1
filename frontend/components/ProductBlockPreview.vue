<script setup lang="ts">
import type { StrapiProductItem } from '~/types/strapi'

// ตัวอย่างหน้ารายละเอียดสินค้าแบบเดียวกับหน้าเว็บจริง (/admin/product-preview)
const props = defineProps<{ product: StrapiProductItem; fit?: boolean; height?: number }>()
const payload = computed(() => ({ product: props.product }))
</script>

<template>
  <AdminSitePreviewFrame src="/admin/product-preview" title="พรีวิวหน้าสินค้า" message-type="igenco-product-preview"
    :payload="payload" :fit="fit" :height="height" />
</template>
