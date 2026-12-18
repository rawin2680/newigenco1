<script setup lang="ts">
const { tr } = useSiteText()
/**
 * Router กลางสำหรับหน้าเว็บที่สร้างจากหลังบ้าน (/pages/<slug>):
 * 1. หน้าในกลุ่ม "เกี่ยวกับเรา" -> AboutHistoryLayout + AboutChapters
 * 2. หัวข้อหลัก (Topic Root) -> TopicCardDeckShowcase (การ์ด 3 มิติ + แถบเลื่อน/รวมทั้งหมด)
 * 3. รายการย่อยภายใต้หัวข้อ -> AboutHistoryLayout + AboutChapters (โครงสร้างเดียวกับหน้าประวัติ)
 * 4. หน้ากำหนดเองทั่วไป -> NewsArticleShowcase
 */
import { mergeCustomPage, normalizeCustomPageSlug } from '~/shared/customPage'
import { localizedPageContent } from '~/shared/contentTranslations'
import { useLiveRefresh } from '~/composables/useLiveRefresh'
import type { TopicShowcaseItem } from '~/components/TopicCardDeckShowcase.vue'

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

const targetPath = computed(() => `/pages/${slug.value}`)

const isAboutPage = computed(() => {
  const aboutNode = navbar.value.items.find(
    item => item.id === 'nav-about' || item.sectionId === 'about' || item.labelKey === 'about'
  )
  return Boolean(aboutNode?.children?.some(child => child.href?.replace(/\/+$/, '') === targetPath.value))
})

const isTopicRoot = computed(() =>
  navbar.value.items.some(item => item.href?.replace(/\/+$/, '') === targetPath.value)
)

const parentTopic = computed(() => {
  for (const item of navbar.value.items) {
    if (item.href?.startsWith('/pages/') && item.children?.some(child => child.href?.replace(/\/+$/, '') === targetPath.value)) {
      return item
    }
  }
  return null
})

const { data: topicShowcase, refresh: refreshShowcase } = await useAsyncData(
  () => `topic-showcase-${slug.value}`,
  () => isTopicRoot.value
    ? $fetch<{ topicTitle: string; items: TopicShowcaseItem[] }>(`/api/topic-showcase/${encodeURIComponent(slug.value)}`)
    : Promise.resolve({ topicTitle: '', items: [] }),
  { watch: [slug, isTopicRoot] }
)

useLiveRefresh(async () => {
  await Promise.all([refresh(), refreshShowcase()])
})

useSeoMeta({
  title: () => `${pageData.value.seoTitle || pageData.value.title} - IGENCO`,
  description: () => pageData.value.seoDescription || pageData.value.subtitle || undefined
})
const nonEmptyStats = computed(() =>
  (pageData.value.heroStats || []).filter(s => s.value.trim() || s.label.trim())
)
</script>

<template>
  <AboutHistoryLayout
    v-if="isAboutPage"
    :eyebrow="tr('เกี่ยวกับเรา')"
    :title="pageData.title"
    :accent="pageData.heroAccent"
    :lead="pageData.subtitle"
    :stats="nonEmptyStats"
  >
    <AboutChapters :blocks="pageData.blocks" :label="pageData.title" layout="history" />
  </AboutHistoryLayout>

  <TopicCardDeckShowcase
    v-else-if="isTopicRoot"
    :eyebrow="pageData.title"
    :title="pageData.title"
    :subtitle="pageData.subtitle"
    :items="topicShowcase?.items || []"
    :blocks="pageData.blocks"
  />

  <AboutHistoryLayout
    v-else-if="parentTopic"
    :eyebrow="parentTopic.label"
    :title="pageData.title"
    :accent="pageData.heroAccent"
    :lead="pageData.subtitle"
    :stats="nonEmptyStats"
    :custom-parent-href="parentTopic.href"
  >
    <AboutChapters :blocks="pageData.blocks" :label="tr(pageData.title)" layout="history" />
  </AboutHistoryLayout>

  <NewsArticleShowcase v-else :custom-page="pageData" />
</template>
