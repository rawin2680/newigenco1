<script setup lang="ts">
import { homeCopy } from '~/data/corporate'

defineProps<{ home: HomeContent, productCount: number }>()
</script>

<template>
  <section class="ig-grid-bg relative overflow-hidden border-b border-line bg-surface pt-28 pb-16 lg:pt-36 lg:pb-24">
    <div class="ig-container grid items-center gap-12 lg:grid-cols-[1.3fr_1fr]">
      <div>
        <p class="ig-eyebrow">{{ home.heroEyebrow }}</p>
        <h1 class="mt-5 text-[34px] leading-[1.2] font-bold text-fg lg:text-[54px]">
          {{ home.heroTitle }}<br>
          <span class="text-accent-fg">{{ home.heroTitleAccent }}</span>
        </h1>
        <p class="mt-6 max-w-xl text-lg leading-relaxed text-fg-body">{{ home.heroSubtitle }}</p>
        <div class="mt-9 flex flex-wrap gap-3">
          <IgButton v-if="home.primaryCta.url" :to="home.primaryCta.url" size="lg">{{ home.primaryCta.label }}</IgButton>
          <IgButton v-if="home.secondaryCta.url" :to="home.secondaryCta.url" size="lg" variant="secondary">
            {{ home.secondaryCta.label }}
          </IgButton>
        </div>
      </div>
      <!-- ตัวเลขเฉพาะที่ตรวจสอบได้ (CLAUDE.md rule 5) -->
      <dl class="grid grid-cols-3 gap-3 lg:grid-cols-1">
        <div class="ig-card p-5">
          <dt class="text-sm text-fg-muted">{{ homeCopy.stats.years.label }}</dt>
          <dd class="mt-1 text-2xl font-bold text-fg lg:text-3xl">{{ homeCopy.stats.years.value }}</dd>
        </div>
        <div class="ig-card p-5">
          <dt class="text-sm text-fg-muted">{{ homeCopy.stats.products.label }}</dt>
          <dd class="mt-1 text-2xl font-bold text-fg lg:text-3xl">{{ productCount }}</dd>
        </div>
        <div class="ig-card p-5">
          <dt class="text-sm text-fg-muted">{{ homeCopy.stats.iso.label }}</dt>
          <dd class="mt-1 text-2xl font-bold text-fg lg:text-3xl">{{ homeCopy.stats.iso.value }}</dd>
        </div>
      </dl>
    </div>
  </section>
</template>
