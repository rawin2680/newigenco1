<script setup lang="ts">
import { mergeCustomPage, normalizeCustomPageSlug } from '~/shared/customPage'
import { localizedPageContent } from '~/shared/contentTranslations'
import { mergeNavbarConfig } from '~/shared/navbarConfig'
import { useLiveRefresh } from '~/composables/useLiveRefresh'

const route = useRoute()
const slug = computed(() => normalizeCustomPageSlug(String(route.params.slug || '')))

const [{ data: fetchedPage, error, refresh }, { data: fetchedNavbar, refresh: refreshNavbar }] = await Promise.all([
  useAsyncData(
    () => `custom-page-${slug.value}`,
    () => $fetch<{ data: unknown }>(`/api/custom-pages/${encodeURIComponent(slug.value)}`),
    { watch: [slug] }
  ),
  useAsyncData('custom-page-navbar', () => $fetch<{ data: unknown }>('/api/navbar-config'))
])

if (error.value) {
  throw createError({ statusCode: 404, statusMessage: 'ไม่พบหน้าที่ต้องการ' })
}

const { locale } = useLocale()
const pageData = computed(() => localizedPageContent(mergeCustomPage(fetchedPage.value?.data, slug.value), locale.value))
const navbar = computed(() => mergeNavbarConfig(fetchedNavbar.value?.data))
const isAboutPage = computed(() => {
  const aboutNode = navbar.value.items.find(
    item => item.id === 'nav-about' || item.sectionId === 'about' || item.labelKey === 'about'
  )
  const targetPath = `/pages/${slug.value}`
  return Boolean(aboutNode?.children?.some(child => child.href?.replace(/\/+$/, '') === targetPath))
})
useLiveRefresh(async () => { await Promise.all([refresh(), refreshNavbar()]) })

useSeoMeta({
  title: () => `${pageData.value.seoTitle || pageData.value.title} - IGENCO`,
  description: () => pageData.value.seoDescription || pageData.value.subtitle || undefined
})
</script>

<template>
  <AboutHistoryLayout
    v-if="isAboutPage"
    eyebrow="เกี่ยวกับเรา"
    :title="pageData.title"
    :lead="pageData.subtitle"
  >
    <AboutChapters :blocks="pageData.blocks" :label="pageData.title" layout="history" />
  </AboutHistoryLayout>
  <NewsArticleShowcase v-else :custom-page="pageData" />
</template>
