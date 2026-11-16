<script setup lang="ts">
import { igenCard } from '~/data/igen-card'
import { homeCopy } from '~/data/corporate'
</script>

<template>
  <section class="bg-surface-inverse py-16 lg:py-20">
    <div class="ig-container flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
      <div class="max-w-2xl">
        <p class="text-sm font-semibold tracking-wider text-on-inverse-muted uppercase">{{ homeCopy.igen.eyebrow }}</p>
        <h2 class="mt-3 text-3xl font-bold text-on-inverse lg:text-4xl">{{ igenCard.name }}</h2>
        <p class="mt-2 text-lg text-on-inverse">{{ igenCard.tagline }}</p>
        <p class="mt-4 leading-relaxed text-on-inverse-muted">{{ igenCard.summary }}</p>
      </div>
      <IgButton :to="igenCard.externalPath!" size="lg">{{ homeCopy.igen.cta }}</IgButton>
    </div>
  </section>
</template>
