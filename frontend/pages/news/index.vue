<script setup lang="ts">
import { ArrowLeft, Newspaper } from 'lucide-vue-next'
import { mergePublishedNews, newsPath, useNews } from '~/composables/useNews'
import { useStablePublishedData } from '~/composables/useStablePublishedData'
import { useStrapiContent } from '~/composables/useStrapiContent'

const { getNewsArticles } = useStrapiContent()
const { newsList } = useNews()
const published = await useStablePublishedData('published-news-index', getNewsArticles)
const strapiUrl = useRuntimeConfig().public.strapiUrl as string
const articles = computed(() => mergePublishedNews(published.value || [], newsList, strapiUrl, true))

const { t, categoryText } = useSiteText()
const { newsText } = useNewsText()
const route = useRoute()
const category = computed(() => typeof route.query.cat === 'string' ? route.query.cat : '')
const visibleArticles = computed(() => category.value
  ? articles.value.filter(article => article.category === category.value)
  : articles.value)

useHead(() => ({
  title: t('allNews') + ' | IGENCO',
  meta: [
    { name: 'description', content: t('allNews') + ' | IGENCO' }
  ]
}))
</script>

<template>
  <div class="min-h-screen flex flex-col bg-white text-[#022C22] dark:bg-[#020c08] dark:text-white transition-colors duration-300">
    <AppHeader />

    <main class="flex-1 pt-28 pb-20 px-5 sm:px-10 lg:px-16 max-w-[1440px] w-full mx-auto">
      <!-- Top Breadcrumb & Back Link -->
      <div class="mb-8 flex items-center justify-between gap-4">
        <NuxtLink
          to="/#news"
          class="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-[#00C864] dark:text-emerald-200/80 dark:hover:text-[#00FF88] transition-colors"
        >
          <ArrowLeft class="w-4 h-4" />
          <span>{{ t('home') }}</span>
        </NuxtLink>
      </div>

      <!-- Page Header -->
      <div class="space-y-3 mb-12">
        <div class="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-[#00C864] dark:text-[#00FF88]">
          <Newspaper class="w-4 h-4" />
          <span>{{ t('news') }}</span>
        </div>
        <h1 class="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-[#022C22] dark:text-white">
          {{ t('allNews') }}
        </h1>
      </div>

      <div v-if="category" class="mb-6 flex flex-wrap items-center gap-3">
        <span class="rounded-full bg-emerald-500/10 px-3 py-1 text-sm font-bold">{{ categoryText(category) }}</span>
        <NuxtLink to="/news" class="text-sm font-semibold underline">{{ t('allNews') }}</NuxtLink>
      </div>

      <ul v-if="visibleArticles.length" class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="article in visibleArticles" :key="newsPath(article)" class="rounded-2xl border border-current/10 overflow-hidden">
          <NuxtLink :to="newsPath(article)" class="block h-full hover:bg-emerald-500/5">
            <img v-if="article.image" :src="article.image" alt="" loading="lazy" class="w-full aspect-video object-cover">
            <div class="space-y-2 p-5">
              <p class="text-xs opacity-70">{{ newsText(article).date }}</p>
              <h2 class="font-bold">{{ newsText(article).title }}</h2>
              <p v-if="article.summary" class="text-sm opacity-75 line-clamp-2">{{ newsText(article).summary }}</p>
            </div>
          </NuxtLink>
        </li>
      </ul>
      <p v-else class="text-sm opacity-75">{{ t(category ? 'noNewsInCategory' : 'noNews') }}</p>
    </main>

    <ContactFooter />
  </div>
</template>
