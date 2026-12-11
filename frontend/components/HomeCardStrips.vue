<script setup lang="ts">
import { ArrowRight, Cpu } from 'lucide-vue-next'
import { parseNewsTimestamp } from '~/shared/newsDate'
import { mergePublishedNews, newsPath, useNews } from '~/composables/useNews'
import { useStablePublishedData } from '~/composables/useStablePublishedData'
import { useStrapiContent } from '~/composables/useStrapiContent'
import { productPath } from '~/shared/productBlocks'
import { isPathPublished, mergeNavbarConfig } from '~/shared/navbarConfig'
import type { StripItem } from '~/components/CardStrip.vue'

// หน้าแรก: แถบการ์ด 3D เลื่อนได้ สำหรับผลิตภัณฑ์และข่าวสาร (ใช้ข้อมูลชุดเดียวกับหน้ารวมผลิตภัณฑ์/ข่าว)
const { t, categoryText } = useSiteText()
const productText = useProductText()
const { newsText } = useNewsText()
const { getProducts, getNewsArticles } = useStrapiContent()
const { newsList: staticNews } = useNews()
const strapiUrl = useRuntimeConfig().public.strapiUrl as string

const publishedProducts = await useStablePublishedData('home-strip-products', getProducts)
const publishedNews = await useStablePublishedData('home-strip-news', getNewsArticles)
const requestFetch = useRequestFetch()
const { data: fetchedNavbar } = await useAsyncData('home-strip-navbar', () => requestFetch<{ data: unknown }>('/api/navbar-config'))
const navbarConfig = computed(() => mergeNavbarConfig(fetchedNavbar.value?.data))

const accents: Record<string, string> = {
  'regist-ai': '#6d28d9', 'hr-ai': '#15803d', igenq: '#2563eb', 'i-finsoft': '#b91c1c', 'i-smartsoft': '#854d0e',
  'i-smartflow': '#4b5563', 'software-ondemand': '#0e7490', 'outsource-service': '#4338ca',
  'imme-application': '#c2410c', 'i-realestate': '#0f766e', ipos: '#be185d'
}
const productItems = computed<StripItem[]>(() => (publishedProducts.value || [])
  .filter(sp => { const p = productPath(sp); return !p || isPathPublished(navbarConfig.value.items, p) })
  .map((sp, i) => {
    const link = productPath(sp) || ''
    const text = productText({ title: sp.name, translations: sp.translations, desc: sp.shortDesc || '' } as any)
    return { key: 'p' + (sp.id || i), title: text.title, to: link || undefined, tag: categoryText(sp.category || 'Enterprise Software'), image: sp.image, fit: 'contain' as const, icon: Cpu, desc: text.desc, accent: accents[link.split('/').pop() || ''] || '#00a854' }
  }))

const newsItems = computed<StripItem[]>(() => [...mergePublishedNews(publishedNews.value || [], staticNews, strapiUrl, true)]
  .sort((a, b) => parseNewsTimestamp(b) - parseNewsTimestamp(a))
  .map((a, i) => {
    const text = newsText(a)
    return { key: 'n' + i + newsPath(a), title: text.title, to: newsPath(a), tag: text.date, image: a.image, desc: text.summary }
  }))
</script>

<template>
  <div class="hcs relative z-10 bg-[#f6f8fb] text-[#0b1424]">
    <section v-if="productItems.length" id="products" class="mx-auto max-w-[1280px] px-5 pb-16 pt-20 sm:px-10">
      <div class="mx-auto mb-10 max-w-3xl text-center">
        <span class="hcs-pill">{{ productItems.length }} {{ t('products') }}</span>
        <h2 class="no-heading-bar mt-4 text-[clamp(2rem,4.6vw,3.6rem)] font-black leading-[1.05] tracking-tighter">{{ t('products') }}</h2>
      </div>
      <CardStrip :items="productItems" :label="t('allProducts')" :height="320" :cta="t('details')" />
      <div class="mt-8 text-center"><NuxtLink to="/products" class="hcs-all">{{ t('allProducts') }}<ArrowRight class="size-4" /></NuxtLink></div>
    </section>

    <section v-if="newsItems.length" id="news" class="mx-auto max-w-[1280px] px-5 pb-20 pt-10 sm:px-10">
      <div class="mx-auto mb-10 max-w-3xl text-center">
        <span class="hcs-pill">{{ newsItems.length }} {{ t('news') }}</span>
        <h2 class="no-heading-bar mt-4 text-[clamp(2rem,4.6vw,3.6rem)] font-black leading-[1.05] tracking-tighter">{{ t('news') }}</h2>
      </div>
      <CardStrip :items="newsItems" :label="t('allNews')" :height="340" :cta="t('details')" />
      <div class="mt-8 text-center"><NuxtLink to="/news" class="hcs-all">{{ t('allNews') }}<ArrowRight class="size-4" /></NuxtLink></div>
    </section>
  </div>
</template>

<style>
.hcs-pill { display: inline-block; border-radius: 9999px; border: 1px solid rgb(15 23 42 / .08); background: color-mix(in srgb, #00c864 14%, white); padding: .4rem 1rem; font-size: .8rem; font-weight: 700; color: #05663f; }
.hcs-all { display: inline-flex; align-items: center; gap: .5rem; border-radius: 9999px; border: 1px solid rgb(15 23 42 / .12); background: #fff; padding: .7rem 1.4rem; font-size: .9rem; font-weight: 800; transition: border-color .2s, color .2s, transform .2s; }
.hcs-all:hover { border-color: #00a854; color: #00a854; transform: translateY(-2px); }
</style>
