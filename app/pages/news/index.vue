<script setup lang="ts">
import { newsCopy as t } from '~/data/corporate'

const route = useRoute()
const { public: pub } = useRuntimeConfig()
const page = computed(() => Math.max(1, Number.parseInt(String(route.query.page ?? '1'), 10) || 1))
const list = await useContent<PostList>(`news:${page.value}`, '/api/content/posts', { query: { page: page.value, pageSize: 12 } })
if (page.value > 1 && !list.value.posts.length) throw createError({ statusCode: 404, statusMessage: 'Not Found', fatal: true })

useSeoMeta({ title: t.title, description: t.lead, ogUrl: `${pub.siteUrl}/news` })
</script>

<template>
  <div>
    <CorpPageHeader :title="t.title" :lead="t.lead" />
    <IgSection>
      <p v-if="!list.posts.length" class="text-fg-muted">{{ t.empty }}</p>
      <div v-else class="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        <CorpPostCard v-for="p in list.posts" :key="p.slug" :post="p" />
      </div>
      <nav v-if="list.pageCount > 1" :aria-label="t.pageLabel" class="mt-12 flex items-center justify-center gap-4 text-sm">
        <NuxtLink v-if="list.page > 1" :to="{ query: { page: list.page - 1 } }" class="rounded-full border border-control px-4 py-2 text-fg">{{ t.prev }}</NuxtLink>
        <span class="text-fg-muted">{{ t.pageLabel }} {{ list.page }} / {{ list.pageCount }}</span>
        <NuxtLink v-if="list.page < list.pageCount" :to="{ query: { page: list.page + 1 } }" class="rounded-full border border-control px-4 py-2 text-fg">{{ t.next }}</NuxtLink>
      </nav>
    </IgSection>
  </div>
</template>
