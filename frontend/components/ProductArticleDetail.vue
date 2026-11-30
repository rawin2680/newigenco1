<script setup lang="ts">
import type { StrapiProductItem } from '~/types/strapi'
import { mergeStrapiNews } from '~/composables/useNews'
import { normalizeProductSections, productDetailHeading } from '~/shared/productBlocks'
import type { NewsBlock } from '~/shared/newsBlocks'

const props = defineProps<{ product: StrapiProductItem; catalog?: StrapiProductItem[]; preview?: boolean }>()

function productArticle(product: StrapiProductItem, blocks: NewsBlock[] = []) {
  return mergeStrapiNews({
    id: product.id,
    documentId: product.documentId,
    slug: product.slug || product.detailRoute?.match(/^\/products\/([^/]+)$/)?.[1],
    title: product.name,
    category: product.category,
    image: product.image,
    blocks
  }, undefined, product.id, undefined, true)
}

const sections = computed(() => normalizeProductSections(props.product.blocks))
const detailHeading = computed(() => productDetailHeading(sections.value))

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
const theme = computed(() => {
  const heroAccent = sections.value.find(section => section.type === 'hero' && section.visible)?.data.accent
  const slug = productArticle(props.product).slug || ''
  const accent = heroAccent && /^#[0-9a-f]{6}$/i.test(heroAccent) ? heroAccent : accents[slug]
  if (!accent) return
  return {
    '--detail-accent': accent,
    '--detail-accent-dark': `color-mix(in srgb, ${accent} 42%, white)`,
    '--detail-line': accent,
    '--detail-soft': accent + '26',
    '--detail-badge-text': '#fff'
  }
})

const article = computed(() => {
  const blocks = sections.value.flatMap((section): NewsBlock[] => {
    if (section.type !== 'heading' && section.type !== 'paragraph' && section.type !== 'gallery') return []
    const { title, text, media } = section.data
    return [{
      id: section.id, visible: section.visible, type: section.type,
      data: { title, text, media, level: 'h2', url: '', columns: [], rows: [] }
    }]
  })
  return productArticle(props.product, blocks)
})
const related = computed(() => (props.catalog || []).map(item => productArticle(item)).filter(item => item.slug))
</script>

<template>
  <NewsDetailTemplate :style="theme" :article="article" :heading="detailHeading" :catalog="related" :preview="preview" product />
</template>
