<script setup lang="ts">
import { plainFormattedText } from '~/shared/newsBlocks'
import { mergePublishedNews, newsPath, useNews } from '~/composables/useNews'
import { useStablePublishedData } from '~/composables/useStablePublishedData'
import { useStrapiContent } from '~/composables/useStrapiContent'

const route = useRoute()
const { t } = useSiteText()
const { newsText } = useNewsText()
const { newsList } = useNews()
const { getNewsArticles } = useStrapiContent()
const published = await useStablePublishedData('published-news-detail', getNewsArticles)
const strapiUrl = useRuntimeConfig().public.strapiUrl as string
const catalog = computed(() => mergePublishedNews(published.value || [], newsList, strapiUrl, true))
const article = computed(() => {
  const key = String(route.params.id)
  const byAddress = catalog.value.find(item => item.slug === key || (item.documentId && 'doc-' + item.documentId === key))
  if (byAddress || !/^\d+$/.test(key)) return byAddress
  return catalog.value.find(item => item.id === Number(key))
})
if (import.meta.server && !article.value) {
  const event = useRequestEvent()
  if (event) setResponseStatus(event, 404)
}
const index = computed(() => catalog.value.findIndex(item => item === article.value))
const previous = computed(() => index.value > 0 ? catalog.value[index.value - 1] : undefined)
const next = computed(() => index.value >= 0 ? catalog.value[index.value + 1] : undefined)
const localizedArticle = computed(() => article.value ? newsText(article.value) : undefined)

useSeoMeta({
  title: () => localizedArticle.value?.title === article.value?.title && article.value?.seoTitle
    ? article.value.seoTitle
    : plainFormattedText(localizedArticle.value?.title || t('news')) + ' | IGENCO',
  description: () => localizedArticle.value?.summary === article.value?.summary && article.value?.seoDescription
    ? article.value.seoDescription
    : plainFormattedText(localizedArticle.value?.summary || t('newsIntro'))
})
</script>

<template>
  <NewsArticleShowcase
    v-if="article && localizedArticle"
    :article="localizedArticle"
    :catalog="catalog"
  >
    <template v-if="previous || next" #navigation>
      <NuxtLink v-if="previous" :to="newsPath(previous)">← <FormattedText :text="newsText(previous).title" /></NuxtLink>
      <NuxtLink v-if="next" :to="newsPath(next)" class="ml-auto"><FormattedText :text="newsText(next).title" /> →</NuxtLink>
    </template>
  </NewsArticleShowcase>
  <div v-else class="min-h-screen">
    <AppHeader />
    <main class="mx-auto max-w-4xl space-y-4 px-5 pb-20 pt-32 text-center">
      <h1 class="text-3xl font-bold">{{ t('newsNotFound') }}</h1>
      <NuxtLink to="/#news" class="font-semibold underline">{{ t('backToNews') }}</NuxtLink>
    </main>
  </div>
</template>
