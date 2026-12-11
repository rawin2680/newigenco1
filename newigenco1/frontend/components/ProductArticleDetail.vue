<script setup lang="ts">
import { translatedContent } from '~/shared/contentTranslations'
import type { StrapiProductItem } from '~/types/strapi'
import { normalizeProductSections } from '~/shared/productBlocks'
import { productDetailBlocks } from '~/shared/productDetailDefaults'

const props = defineProps<{ product: StrapiProductItem; catalog?: StrapiProductItem[]; preview?: boolean }>()

const { locale } = useLocale()
const displayProduct = computed(() => props.preview ? props.product : translatedContent(props.product, props.product.translations, locale.value))

const detailBlocks = computed(() => productDetailBlocks(displayProduct.value))
const sections = computed(() => normalizeProductSections(detailBlocks.value))

// ชื่อที่แสดง: ใช้ชื่อในส่วนหัวสินค้าถ้าตั้งไว้ต่างจากชื่อการ์ด และแปลตามภาษาที่เลือก
const productText = useProductText()
const title = computed(() => {
  const heroTitle = sections.value.find(section => section.type === 'hero' && section.visible)?.data.title?.trim()
  if (heroTitle && heroTitle !== props.product.name.trim()) return heroTitle
  if (props.preview || displayProduct.value.name !== props.product.name) return displayProduct.value.name
  return productText({ title: props.product.name, desc: props.product.shortDesc || '', link: '/products/' + (props.product.slug || ''), translations: props.product.translations }).title
})

// สีประจำสินค้า (ตั้งได้ในส่วนหัวสินค้าของหลังบ้าน ถ้าไม่ตั้งจะใช้ค่าตามนี้)
const accents: Record<string, string> = {
  'regist-ai': '#6d28d9',
  'hr-ai': '#15803d',
  igenq: '#2563eb',
  'i-finsoft': '#b91c1c',
  'i-smartsoft': '#854d0e',
  'i-smartflow': '#4b5563',
  'software-ondemand': '#0e7490',
  'outsource-service': '#4338ca',
  'imme-application': '#c2410c',
  'i-realestate': '#0f766e',
  ipos: '#be185d'
}
const accent = computed(() => {
  const heroAccent = sections.value.find(section => section.type === 'hero' && section.visible)?.data.accent
  const slug = props.product.slug || props.product.detailRoute?.match(/^\/products\/([^/]+)$/)?.[1] || ''
  return heroAccent && /^#[0-9a-f]{6}$/i.test(heroAccent) ? heroAccent : accents[slug]
})
</script>

<template>
  <ProductDetailShowcase
    :product="displayProduct"
    :title="title"
    :sections="detailBlocks == null ? null : sections"
    :catalog="catalog || []"
    :accent="accent"
    :preview="preview"
  />
</template>
