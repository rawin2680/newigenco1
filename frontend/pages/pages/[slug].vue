<script setup lang="ts">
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
  <NewsArticleShowcase :custom-page="pageData" />
</template>
