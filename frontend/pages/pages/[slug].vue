<script setup lang="ts">
import AppHeader from '~/components/AppHeader.vue'
import ContactFooter from '~/components/ContactFooter.vue'
import { ArrowLeft } from 'lucide-vue-next'
import { mergeCustomPage, normalizeCustomPageSlug } from '~/shared/customPage'
import { localizedPageContent } from '~/shared/contentTranslations'
import { useLiveRefresh } from '~/composables/useLiveRefresh'

const route = useRoute()
const slug = computed(() => normalizeCustomPageSlug(String(route.params.slug || '')))

const { data: fetchedPage, error, refresh } = await useAsyncData(
  () => `custom-page-${slug.value}`,
  () => $fetch<{ data: unknown }>(`/api/custom-pages/${encodeURIComponent(slug.value)}`),
  { watch: [slug] }
)

if (error.value) {
  throw createError({ statusCode: 404, statusMessage: 'ไม่พบหน้าที่ต้องการ' })
}

const { locale } = useLocale()
const pageData = computed(() => localizedPageContent(mergeCustomPage(fetchedPage.value?.data, slug.value), locale.value))
useLiveRefresh(async () => { await refresh() })

useSeoMeta({
  title: () => `${pageData.value.seoTitle || pageData.value.title} - IGENCO`,
  description: () => pageData.value.seoDescription || pageData.value.subtitle || undefined
})
</script>

<template>
  <div class="relative min-h-screen overflow-x-clip transition-colors duration-500">
    <AppHeader />

    <main class="relative z-10 mx-auto max-w-5xl px-4 pb-24 pt-28 sm:px-6 sm:pt-32">
      <div class="mb-6 flex flex-wrap items-center gap-3 text-xs font-bold opacity-75">
        <NuxtLink to="/" class="inline-flex items-center gap-1.5 hover:text-[#00A854] dark:hover:text-[#00FF88] transition-colors">
          <ArrowLeft class="h-3.5 w-3.5" />
          กลับหน้าแรก
        </NuxtLink>
        <span>/</span>
        <span class="text-[#008A45] dark:text-[#00FF88]"><FormattedText :text="pageData.title" /></span>
      </div>

      <header class="mb-10 space-y-3 border-b border-current/10 pb-6">
        <h1 class="text-2xl font-extrabold leading-tight sm:text-4xl font-display text-[#022C22] dark:text-white">
          <FormattedText :text="pageData.title" />
        </h1>
        <p v-if="pageData.subtitle" class="text-sm sm:text-base opacity-75 leading-relaxed">
          <FormattedText :text="pageData.subtitle" links />
        </p>
      </header>

      <article class="rounded-3xl border border-current/10 bg-white/85 dark:bg-[#061811]/90 p-6 sm:p-10 shadow-sm">
        <NewsBlockArticle :blocks="pageData.blocks" />
      </article>
    </main>

    <ContactFooter />
  </div>
</template>
