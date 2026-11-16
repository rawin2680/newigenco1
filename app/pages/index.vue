<script setup lang="ts">
import { site } from '~/data/site'
import { errorCopy, homeCopy } from '~/data/corporate'

const { public: pub } = useRuntimeConfig()
const { categories, productList, productsByCategory } = useSiteData()

const { data: home, error } = await useAsyncData('home', () => $fetch<HomeContent>('/api/content/home'))
const { data: clients } = await useAsyncData('home:clients', () => $fetch<ClientLogo[]>('/api/content/clients'), { default: () => [] })
const { data: news } = await useAsyncData('home:news', () => $fetch<PostList>('/api/content/posts', { query: { pageSize: 3 } }))

// CMS down with nothing cached → real 503 (not a blank page, not 500)
if (error.value && !home.value) {
  throw createError({ statusCode: 503, statusMessage: errorCopy.unavailableTitle, fatal: true })
}

// product count includes IGEN Platform AI
const productCount = computed(() => (productList.value?.products.length ?? 0) + 1)
const homeClients = computed(() => clients.value.filter(c => c.showOnHome))

useSeoMeta({
  title: '',
  description: () => home.value?.heroSubtitle ?? site.corporateTagline,
  ogTitle: `${site.name} — ${site.corporateTagline}`,
  ogDescription: () => home.value?.heroSubtitle ?? site.corporateTagline,
  ogUrl: pub.siteUrl,
})
</script>

<template>
  <div>
    <template v-if="home">
      <CorpHomeHero :home="home" :product-count="productCount" />
      <CorpServiceGrid v-if="home.services.length" :services="home.services" />
    </template>
    <CorpProductTabs v-if="categories.length" :categories="categories" :products-by-category="productsByCategory" />
    <CorpIgenFeature />
    <IgSection v-if="homeClients.length" tone="soft">
      <IgSectionHeading :eyebrow="homeCopy.clients.eyebrow" :title="homeCopy.clients.title" />
      <div class="mt-12">
        <CorpClientLogos :clients="homeClients" :limit="12" />
      </div>
    </IgSection>
    <CorpNewsGrid v-if="news?.posts.length" :posts="news.posts" />
    <IgCtaBand :lines="[...homeCopy.cta.lines]" :trust-line="homeCopy.cta.trustLine" :cta-label="homeCopy.cta.label" :cta-to="homeCopy.cta.to" />
  </div>
</template>
