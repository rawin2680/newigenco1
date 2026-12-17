<script setup lang="ts">
const { tr } = useSiteText()
import { mergeCustomPage, normalizeCustomPageSlug } from '~/shared/customPage'
import { localizedPageContent } from '~/shared/contentTranslations'
import { mergeNavbarConfig } from '~/shared/navbarConfig'
import { useLiveRefresh } from '~/composables/useLiveRefresh'

const route = useRoute()
const slug = computed(() => normalizeCustomPageSlug(String(route.params.slug || '')))

const [{ data: fetchedPage, error, refresh }, { navbarConfig: navbar }] = await Promise.all([
  useAsyncData(
    () => `custom-page-${slug.value}`,
    () => $fetch<{ data: unknown }>(`/api/custom-pages/${encodeURIComponent(slug.value)}`),
    { watch: [slug] }
  ),
  useSharedNavbar()
])

if (error.value) {
  throw createError({ statusCode: 404, statusMessage: 'ไม่พบหน้าที่ต้องการ' })
}

const { locale } = useLocale()
const pageData = computed(() => localizedPageContent(mergeCustomPage(fetchedPage.value?.data, slug.value), locale.value))
const isAboutPage = computed(() => {
  const aboutNode = navbar.value.items.find(
    item => item.id === 'nav-about' || item.sectionId === 'about' || item.labelKey === 'about'
  )
  const targetPath = `/pages/${slug.value}`
  return Boolean(aboutNode?.children?.some(child => child.href?.replace(/\/+$/, '') === targetPath))
})
useLiveRefresh(async () => { await refresh() })

useSeoMeta({
  title: () => `${pageData.value.seoTitle || pageData.value.title} - IGENCO`,
  description: () => pageData.value.seoDescription || pageData.value.subtitle || undefined
})
</script>

<template>
  <AboutHistoryLayout
    v-if="isAboutPage"
    :eyebrow="tr('เกี่ยวกับเรา')"
    :title="tr(pageData.title)"
    :lead="tr(pageData.subtitle)"
  >
    <AboutChapters :blocks="pageData.blocks" :label="tr(pageData.title)" layout="history" />
  </AboutHistoryLayout>
  <NewsArticleShowcase v-else :custom-page="pageData" />
</template>
