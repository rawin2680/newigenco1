<script setup lang="ts">
import { productCopy as t } from '~/data/corporate'

const { public: pub } = useRuntimeConfig()
const list = await useContent<ProductList>('products', '/api/content/products')
const { categories } = useSiteData()
const byCat = computed(() => {
  const out: Record<string, ProductCard[]> = {}
  for (const p of list.value.products) (out[p.categorySlug] ??= []).push(p)
  return out
})

useSeoMeta({ title: t.listTitle, description: t.listLead, ogUrl: `${pub.siteUrl}/products` })
</script>

<template>
  <div>
    <CorpPageHeader :title="t.listTitle" :lead="t.listLead" :crumbs="[{ label: t.breadcrumbHome, to: '/' }, { label: t.breadcrumbProducts }]" />
    <IgSection>
      <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <CorpProductCard :product="list.igen" />
      </div>
      <div v-for="cat in categories" :key="cat.slug" class="mt-16">
        <h2 class="text-2xl font-bold text-fg">
          <NuxtLink :to="`/products/category/${cat.slug}`" class="hover:text-accent-fg">{{ cat.name }}</NuxtLink>
        </h2>
        <div class="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <CorpProductCard v-for="p in byCat[cat.slug] ?? []" :key="p.slug" :product="p" />
        </div>
      </div>
    </IgSection>
  </div>
</template>
