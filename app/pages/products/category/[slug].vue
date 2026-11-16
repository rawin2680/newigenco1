<script setup lang="ts">
import { productCopy as t } from '~/data/corporate'

const route = useRoute()
const slug = String(route.params.slug)
const { public: pub } = useRuntimeConfig()
const cats = await useContent<Category[]>('categories', '/api/content/categories')
const category = cats.value.find(c => c.slug === slug)
if (!category) throw createError({ statusCode: 404, statusMessage: 'Not Found', fatal: true })
const list = await useContent<ProductList>(`products:${slug}`, '/api/content/products', { query: { category: slug } })

useSeoMeta({ title: category.name, description: category.description ?? t.listLead, ogUrl: `${pub.siteUrl}/products/category/${slug}` })
</script>

<template>
  <div>
    <CorpPageHeader
      :title="category!.name"
      :lead="category!.description"
      :crumbs="[{ label: t.breadcrumbHome, to: '/' }, { label: t.breadcrumbProducts, to: '/products' }, { label: category!.name }]"
    />
    <IgSection>
      <p v-if="!list.products.length" class="text-fg-muted">{{ t.emptyCategory }}</p>
      <div v-else class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <CorpProductCard v-for="p in list.products" :key="p.slug" :product="p" />
      </div>
    </IgSection>
  </div>
</template>
