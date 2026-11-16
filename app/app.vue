<script setup lang="ts">
import { site } from '~/data/site'

const { public: pub } = useRuntimeConfig()

useSeoMeta({
  titleTemplate: title => (title ? `${title} · ${site.name}` : `${site.name} — ${site.corporateTagline}`),
  ogSiteName: site.name,
  ogLocale: site.locale,
  ogType: 'website',
  twitterCard: 'summary_large_image',
})

useHead({
  link: [{ rel: 'canonical', href: pub.siteUrl }],
})
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
