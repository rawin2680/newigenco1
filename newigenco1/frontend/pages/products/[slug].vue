<script setup lang="ts">
import { plainFormattedText } from '~/shared/newsBlocks'
import type { Component } from 'vue'
import { useStablePublishedData } from '~/composables/useStablePublishedData'
import { useStrapiContent } from '~/composables/useStrapiContent'
import { productDetailBlocks } from '~/shared/productDetailDefaults'

// หน้าสินค้าที่ทำมือไว้เดิม ใช้เป็นค่าสำรองเมื่อสินค้ายังไม่มีเนื้อหาหน้ารายละเอียดใน Strapi
const legacyPages: Record<string, () => Promise<{ default: Component }>> = {
  'bio-grid-solar': () => import('~/components/products/legacy/bio-grid-solar.vue'),
  'hr-ai': () => import('~/components/products/legacy/hr-ai.vue'),
  'i-finsoft': () => import('~/components/products/legacy/i-finsoft.vue'),
  'i-realestate': () => import('~/components/products/legacy/i-realestate.vue'),
  'i-smartflow': () => import('~/components/products/legacy/i-smartflow.vue'),
  'i-smartsoft': () => import('~/components/products/legacy/i-smartsoft.vue'),
  'igenq-portfolio': () => import('~/components/products/legacy/igenq-portfolio.vue'),
  'igenq': () => import('~/components/products/legacy/igenq.vue'),
  'imme-application': () => import('~/components/products/legacy/imme-application.vue'),
  'ipos': () => import('~/components/products/legacy/ipos.vue'),
  'outsource-service': () => import('~/components/products/legacy/outsource-service.vue'),
  'smart-edge-iot': () => import('~/components/products/legacy/smart-edge-iot.vue'),
  'software-ondemand': () => import('~/components/products/legacy/software-ondemand.vue')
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
  product.value
    ? productDetailBlocks(product.value) == null && !product.value.fullDetails?.trim()
    : slug.value === 'igenq-portfolio' && products.value?.some(item => item.slug === 'igenq')
))

if (!useLegacyDetail.value && !product.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'ไม่พบสินค้านี้หรือยังไม่เปิดเผยแพร่',
    fatal: true
  })
}


useSeoMeta({
  title: () => product.value ? (product.value?.seoTitle || product.value!.name + ' | IGENCO') : undefined,
  description: () => product.value ? (product.value.seoDescription || plainFormattedText(product.value.shortDesc)) : undefined
})
</script>

<template>
  <component :is="legacy" v-if="useLegacyDetail" />
  <ProductArticleDetail v-else-if="product" :product="product" :catalog="products || []" />
  <div v-else class="min-h-screen">
    <AppHeader />
    <main class="mx-auto max-w-4xl space-y-4 px-5 pb-20 pt-32 text-center">
      <h1 class="text-3xl font-bold">ไม่พบสินค้านี้</h1>
      <NuxtLink to="/#products" class="font-semibold underline">กลับไปดูผลิตภัณฑ์และโซลูชัน</NuxtLink>
    </main>
    <ContactFooter />
  </div>
</template>
