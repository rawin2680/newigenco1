<script setup lang="ts">
import { productCopy } from '~/data/corporate'

/** Company pages (about/*, careers, privacy) — one CMS `page` rendered as rich text. */
const props = defineProps<{ slug: string, path: string }>()
const { public: pub } = useRuntimeConfig()
const page = await useContent<CmsPage>(`page:${props.slug}`, `/api/content/pages/${props.slug}`)

useSeoMeta({
  title: () => page.value.seo.metaTitle ?? page.value.title,
  description: () => page.value.seo.metaDescription,
  ogUrl: `${pub.siteUrl}${props.path}`,
  robots: () => (page.value.seo.noindex ? 'noindex, follow' : undefined),
})
</script>

<template>
  <div>
    <CorpPageHeader :title="page.title" :crumbs="[{ label: productCopy.breadcrumbHome, to: '/' }, { label: page.title }]" />
    <IgSection>
      <CorpRichText :html="page.body" />
    </IgSection>
  </div>
</template>
