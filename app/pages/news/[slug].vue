<script setup lang="ts">
import { newsCopy as t, productCopy, thaiDate } from '~/data/corporate'

const slug = String(useRoute().params.slug)
const { public: pub } = useRuntimeConfig()
const post = await useContent<Post>(`post:${slug}`, `/api/content/posts/${slug}`)

useSeoMeta({
  title: () => post.value.seo.metaTitle ?? post.value.title,
  description: () => post.value.seo.metaDescription ?? post.value.excerpt,
  ogUrl: `${pub.siteUrl}/news/${slug}`,
  ogType: 'article',
  robots: () => (post.value.seo.noindex ? 'noindex, follow' : undefined),
})
</script>

<template>
  <div>
    <CorpPageHeader :title="post.title" :crumbs="[{ label: productCopy.breadcrumbHome, to: '/' }, { label: t.title, to: '/news' }, { label: post.title }]">
      <time :datetime="post.publishedDate" class="mt-4 block text-sm text-fg-muted">{{ thaiDate(post.publishedDate) }}</time>
    </CorpPageHeader>
    <IgSection>
      <img v-if="post.cover" :src="post.cover.url" :alt="post.cover.alt || post.title" class="mb-10 w-full max-w-3xl rounded-2xl border border-line">
      <CorpRichText :html="post.body" />
      <NuxtLink to="/news" class="mt-12 inline-block text-sm font-semibold text-accent-fg hover:underline">← {{ t.back }}</NuxtLink>
    </IgSection>
  </div>
</template>
