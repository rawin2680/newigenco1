<script setup lang="ts">
import { homeCopy } from '~/data/corporate'
import { ui } from '~/data/site'

defineProps<{ posts: PostCard[] }>()
</script>

<template>
  <IgSection>
    <IgSectionHeading :eyebrow="homeCopy.news.eyebrow" :title="homeCopy.news.title" />
    <div class="mt-12 grid gap-5 md:grid-cols-3">
      <CorpPostCard v-for="p in posts" :key="p.slug" :post="p" />
    </div>
    <div class="mt-10 text-center">
      <IgButton to="/news" variant="secondary">{{ ui.viewAll }}</IgButton>
    </div>
  </IgSection>
</template>
