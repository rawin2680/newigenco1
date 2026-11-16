<script setup lang="ts">
import { site } from '~/data/site'
import { igenCard } from '~/data/igen-card'

const { public: pub } = useRuntimeConfig()

useSeoMeta({
  title: '',
  description: site.description,
  ogTitle: `${igenCard.name} — ${site.tagline}`,
  ogDescription: site.description,
  ogUrl: `${pub.siteUrl}/igen-platform-ai`,
  ogImage: `${pub.siteUrl}/og-image.png`,
  twitterTitle: `${igenCard.name} — ${site.tagline}`,
  twitterDescription: site.description,
  twitterImage: `${pub.siteUrl}/og-image.png`,
})

useReveal()
</script>

<template>
  <div>
    <IgSubNav />
    <HomeHero />
    <HomeSolution />
    <HomeFeatures />
    <HomeDepartments />
    <HomeModes />
    <IgCtaBand />
  </div>
</template>
