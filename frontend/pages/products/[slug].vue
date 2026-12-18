<script setup lang="ts">
const { tr } = useSiteText()
import { plainFormattedText } from '~/shared/newsBlocks'
import type { Component } from 'vue'
import { useStablePublishedData } from '~/composables/useStablePublishedData'
import { useStrapiContent } from '~/composables/useStrapiContent'

// หน้าเดิมที่ยังไม่มีข้อมูลในหลังบ้าน (เหลือหน้าเดียว)
const legacyPages: Record<string, () => Promise<{ default: Component }>> = {
  'igenq-portfolio': () => import('~/components/products/legacy/igenq-portfolio.vue')
}

const route = useRoute()
const slug = computed(() => String(route.params.slug || ''))
const { getProducts } = useStrapiContent()
const products = await useStablePublishedData('product-detail-catalog', getProducts)
const product = computed(() => (products.value || []).find(item =>
  item.slug === slug.value || item.detailRoute === '/products/' + slug.value))
const legacyLoader = computed(() => legacyPages[slug.value])
const legacy = computed(() => legacyLoader.value ? defineAsyncComponent(legacyLoader.value) : null)
const useLegacyDetail = computed(() => Boolean(legacyLoader.value) && (
  !product.value && slug.value === 'igenq-portfolio' && products.value?.some(item => item.slug === 'igenq')
))

if (!useLegacyDetail.value && !product.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'ไม่พบสินค้านี้หรือยังไม่เปิดเผยแพร่',
    fatal: true
  })
}


useSeoMeta({
  title: () => product.value ? tr(product.value?.seoTitle || plainFormattedText(product.value!.name) + ' | IGENCO') : undefined,
  description: () => product.value ? tr(product.value.seoDescription || plainFormattedText(product.value.shortDesc)) : undefined
})
</script>

<template>
  <component :is="legacy" v-if="useLegacyDetail" />
  <ProductArticleDetail v-else-if="product" :product="product" :catalog="products || []" />
  <div v-else class="min-h-screen">
    <AppHeader />
    <main class="mx-auto max-w-4xl space-y-4 px-5 pb-20 pt-32 text-center">
      <h1 class="text-3xl font-bold">{{ tr('ไม่พบสินค้านี้') }}</h1>
      <NuxtLink to="/#products" class="font-semibold underline">{{ tr('กลับไปดูผลิตภัณฑ์และโซลูชัน') }}</NuxtLink>
    </main>
    <ContactFooter />
  </div>
</template>
