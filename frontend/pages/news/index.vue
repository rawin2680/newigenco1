<script setup lang="ts">
const { t } = useI18n()
import { ArrowLeft, Newspaper } from 'lucide-vue-next'
import { mergePublishedNews, newsPath, useNews } from '~/composables/useNews'
import { useStablePublishedData } from '~/composables/useStablePublishedData'
import { useStrapiContent } from '~/composables/useStrapiContent'

const { getNewsArticles } = useStrapiContent()
const { newsList } = useNews()
const { dateLabel } = useContentLabels()
const published = await useStablePublishedData('published-news-index', getNewsArticles)
const strapiUrl = useRuntimeConfig().public.strapiUrl as string
const articles = computed(() => mergePublishedNews(published.value || [], newsList, strapiUrl, true))

useHead({
  title: t('newsPage.metaTitle'),
  meta: [
    { name: 'description', content: t('newsPage.metaDesc') }
  ]
})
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
          <span>{{ $t('nav.backHome') }}</span>
        </NuxtLink>
      </div>

      <!-- Page Header -->
      <div class="space-y-3 mb-12">
        <div class="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-[#00C864] dark:text-[#00FF88]">
          <Newspaper class="w-4 h-4" />
          <span>NEWS &amp; ACTIVITIES</span>
        </div>
        <h1 class="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-[#022C22] dark:text-white">
          {{ $t('newsPage.title') }}
        </h1>
      </div>

      <ul v-if="articles.length" class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="article in articles" :key="newsPath(article)" class="rounded-2xl border border-current/10 overflow-hidden">
          <NuxtLink :to="newsPath(article)" class="block h-full hover:bg-emerald-500/5">
            <img v-if="article.image" :src="article.image" alt="" loading="lazy" class="w-full aspect-video object-cover">
            <div class="space-y-2 p-5">
              <p class="text-xs opacity-70">{{ dateLabel(article.date) }}</p>
              <h2 class="font-bold">{{ article.title }}</h2>
              <p v-if="article.summary" class="text-sm opacity-75 line-clamp-2">{{ article.summary }}</p>
            </div>
          </NuxtLink>
        </li>
      </ul>
      <p v-else class="text-sm opacity-75">{{ $t('newsPage.empty') }}</p>
    </main>

    <ContactFooter />
  </div>
</template>
