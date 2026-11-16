<script setup lang="ts">
import { productCopy as t } from '~/data/corporate'
import { ui } from '~/data/site'

const route = useRoute()
const slug = String(route.params.slug)
const { public: pub } = useRuntimeConfig()
const product = await useContent<Product>(`product:${slug}`, `/api/content/products/${slug}`)
const { categories, productsByCategory } = useSiteData()
const category = computed(() => categories.value.find(c => c.slug === product.value.categorySlug))
const related = computed(() => (productsByCategory.value[product.value.categorySlug] ?? []).filter(p => p.slug !== slug).slice(0, 3))
const initials = computed(() => product.value.name.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase())

useSeoMeta({
  title: () => product.value.seo.metaTitle ?? product.value.name,
  description: () => product.value.seo.metaDescription ?? product.value.summary ?? product.value.tagline,
  ogUrl: `${pub.siteUrl}/products/${slug}`,
  robots: () => (product.value.seo.noindex ? 'noindex, follow' : undefined),
})
</script>

<template>
  <div>
    <CorpPageHeader
      :title="product.name"
      :crumbs="[
        { label: t.breadcrumbHome, to: '/' },
        { label: t.breadcrumbProducts, to: '/products' },
        ...(category ? [{ label: category.name, to: `/products/category/${category.slug}` }] : []),
        { label: product.name },
      ]"
    >
      <div class="mt-5 flex flex-wrap items-center gap-3">
        <span class="flex size-16 items-center justify-center overflow-hidden rounded-2xl border border-line bg-white">
          <img v-if="product.logo || product.cover" :src="(product.logo ?? product.cover)!.url" :alt="product.name" class="max-h-14 max-w-14 object-contain">
          <span v-else class="font-bold text-on-tile" aria-hidden="true">{{ initials }}</span>
        </span>
        <span v-if="product.altName" class="rounded-full border border-line px-3 py-1 text-sm text-fg-body">{{ ui.or }} {{ product.altName }}</span>
        <span v-if="product.award" class="rounded-full bg-accent-solid px-3 py-1 text-sm font-semibold text-accent-on">{{ t.award }}: {{ product.award }}</span>
      </div>
      <p v-if="product.tagline" class="mt-5 text-xl text-fg">{{ product.tagline }}</p>
      <p v-if="product.summary && product.summary !== product.tagline" class="mt-3 max-w-2xl text-fg-body">{{ product.summary }}</p>
    </CorpPageHeader>

    <IgSection>
      <div class="grid gap-12 lg:grid-cols-[1fr_320px]">
        <div>
          <template v-if="product.features.length">
            <h2 class="text-2xl font-bold text-fg">{{ t.features }}</h2>
            <ul class="mt-6 grid gap-4 sm:grid-cols-2">
              <li v-for="f in product.features" :key="f.title" class="ig-card p-5">
                <h3 class="font-bold text-fg">{{ f.title }}</h3>
                <p v-if="f.description" class="mt-2 text-sm text-fg-body">{{ f.description }}</p>
              </li>
            </ul>
          </template>
          <CorpRichText v-if="product.body" :html="product.body" class="mt-10" />
          <template v-if="product.gallery.length">
            <h2 class="mt-12 text-2xl font-bold text-fg">{{ t.gallery }}</h2>
            <div class="mt-6 grid gap-4 sm:grid-cols-2">
              <img v-for="g in product.gallery" :key="g.url" :src="g.url" :alt="g.alt" class="rounded-xl border border-line" loading="lazy">
            </div>
          </template>
          <template v-if="product.clients.length">
            <h2 class="mt-12 text-2xl font-bold text-fg">{{ t.clients }}</h2>
            <div class="mt-6"><CorpClientLogos :clients="product.clients" /></div>
          </template>
        </div>
        <aside>
          <div class="ig-card sticky top-24 p-6">
            <h2 class="text-lg font-bold text-fg">{{ t.ctaTitle }}</h2>
            <p class="mt-2 text-sm text-fg-body">{{ t.ctaBody }}</p>
            <IgButton :to="`/contact?product=${product.slug}`" class="mt-5 w-full">{{ t.ctaLabel }}</IgButton>
          </div>
        </aside>
      </div>
    </IgSection>

    <IgSection v-if="related.length" tone="soft">
      <h2 class="text-2xl font-bold text-fg">{{ ui.relatedProducts }}</h2>
      <div class="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <CorpProductCard v-for="p in related" :key="p.slug" :product="p" />
      </div>
    </IgSection>
  </div>
</template>
