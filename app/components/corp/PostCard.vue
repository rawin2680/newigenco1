<script setup lang="ts">
import { ui } from '~/data/site'
import { thaiDate } from '~/data/corporate'

defineProps<{ post: PostCard }>()
</script>

<template>
  <NuxtLink :to="`/news/${post.slug}`" class="ig-card group flex h-full flex-col overflow-hidden">
    <span class="block aspect-[16/9] overflow-hidden bg-surface-muted">
      <img
        v-if="post.cover"
        :src="post.cover.url"
        :alt="post.cover.alt || post.title"
        class="size-full object-cover"
        loading="lazy"
      >
    </span>
    <span class="flex flex-1 flex-col p-6">
      <time :datetime="post.publishedDate" class="text-xs text-fg-muted">{{ thaiDate(post.publishedDate) }}</time>
      <span class="mt-2 font-bold leading-snug text-fg">{{ post.title }}</span>
      <span v-if="post.excerpt" class="mt-2 line-clamp-3 text-sm text-fg-body">{{ post.excerpt }}</span>
      <span class="mt-auto pt-4 text-sm font-semibold text-accent-fg">{{ ui.readMore }} →</span>
    </span>
  </NuxtLink>
</template>
