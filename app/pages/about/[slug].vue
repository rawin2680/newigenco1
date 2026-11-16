<script setup lang="ts">
// /about/<x> → CMS page `about-<x>`; anything else is a real 404
const ABOUT = ['history', 'policy', 'values', 'organization']
const slug = String(useRoute().params.slug)
if (!ABOUT.includes(slug)) throw createError({ statusCode: 404, statusMessage: 'Not Found', fatal: true })
</script>

<template>
  <div>
    <CorpCmsPageView :slug="`about-${slug}`" :path="`/about/${slug}`" />
  </div>
</template>
