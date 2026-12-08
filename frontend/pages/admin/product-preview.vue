<script setup lang="ts">
// Admin is Thai only: no /en or /zh copy of this page
defineI18nRoute(false)
import type { StrapiProductItem } from '~/types/strapi'

// หน้าดูตัวอย่างหน้าสินค้าในหน้าต่างแก้ไข (รับข้อมูลจากหน้าแอดมินผ่าน postMessage เหมือนตัวอย่างข่าว)
definePageMeta({ layout: false })
useSeoMeta({ robots: 'noindex, nofollow' })

const product = ref<StrapiProductItem>()
const { getProducts } = useStrapiContent()
const { data: catalog, execute: loadCatalog } = useAsyncData('product-preview-catalog', async () => (await getProducts()) || [], { immediate: false })
watch(() => Boolean(product.value), active => {
  if (active) void loadCatalog()
})
function receive(event: MessageEvent) {
  if (event.origin !== window.location.origin || event.source !== window.parent || event.data?.type !== 'igenco-product-preview') return
  product.value = event.data.product
  document.documentElement.classList.toggle('dark', Boolean(event.data.theme))
}
onMounted(() => {
  window.addEventListener('message', receive)
  if (window.parent !== window) window.parent.postMessage('igenco-product-preview-ready', window.location.origin)
})
onBeforeUnmount(() => window.removeEventListener('message', receive))
</script>

<template>
  <ProductArticleDetail v-if="product" :product="product" :catalog="catalog || []" preview />
</template>
