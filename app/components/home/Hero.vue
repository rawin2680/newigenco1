<script setup lang="ts">
import { hero } from '~/data/home'
</script>

<template>
  <!-- โครง: badge → H1 3 บรรทัด (2 บรรทัดล่างเป็นสีเน้น) → lead → CTA → trust chips → การ์ดจำลองผลิตภัณฑ์ -->
  <section class="relative overflow-hidden bg-surface-soft pt-16 pb-0 lg:pt-24">
    <div class="ig-grid-bg pointer-events-none absolute inset-0" aria-hidden="true" />
    <div
      class="pointer-events-none absolute -top-32 left-1/2 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-lime-500/12 blur-3xl"
      aria-hidden="true"
    />

    <div class="ig-container relative text-center">
      <p
        class="inline-flex items-center gap-2 rounded-full border border-lime-500/45 bg-lime-500/12 px-4 py-2 text-[13px] text-fg-body"
      >
        <IgIcon name="sparkle" :size="15" class="text-accent-fg" />
        {{ hero.badge }}
      </p>

      <h1 class="mx-auto mt-7 max-w-4xl text-[30px] leading-[1.25] sm:text-[42px] lg:text-[52px]">
        {{ hero.titleLine1 }}<br >
        <span class="ig-text-gradient">{{ hero.titleLine2 }}</span><br >
        <span class="ig-text-gradient">{{ hero.titleLine3 }}</span>
      </h1>

      <p class="mx-auto mt-7 max-w-3xl text-[15px] leading-relaxed text-fg-muted lg:text-base">
        {{ hero.lead }}
      </p>

      <div class="mt-9 flex justify-center">
        <IgButton :to="hero.cta.to" size="lg">
          {{ hero.cta.label }}
        </IgButton>
      </div>

      <ul class="mt-9 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
        <li v-for="chip in hero.chips" :key="chip.label" class="flex items-center gap-2 text-[13px] text-fg-subtle">
          <IgIcon :name="chip.icon" :size="16" class="text-fg-faint" />
          {{ chip.label }}
        </li>
      </ul>

      <!-- การ์ดจำลองหน้าจอผลิตภัณฑ์ ยื่นลงไปทับ section ถัดไป -->
      <div class="relative mx-auto mt-14 max-w-4xl translate-y-12 lg:mt-16">
        <div class="ig-float rounded-t-[2rem] border border-line bg-surface p-6 text-left shadow-[0_-8px_40px_rgb(15_23_43/0.08)] lg:p-10">
          <div class="flex items-center gap-4">
            <span
              class="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-accent-solid text-accent-on"
            >
              <IgIcon name="sparkle" :size="24" />
            </span>
            <div>
              <p class="text-xl font-bold text-fg lg:text-2xl">
                {{ hero.preview.title }}
              </p>
              <p class="text-sm text-fg-faint">
                {{ hero.preview.subtitle }}
              </p>
            </div>
          </div>

          <div
            class="mt-7 flex items-center gap-3 rounded-full border border-line bg-surface-soft px-5 py-4 shadow-sm"
          >
            <IgIcon name="search" :size="20" class="shrink-0 text-fg-faint" />
            <span class="grow truncate text-sm text-fg-faint lg:text-base">{{ hero.preview.placeholder }}</span>
            <span class="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-inverse text-on-inverse">
              <IgIcon name="arrow-right" :size="16" />
            </span>
          </div>

          <p class="mt-7 flex items-center gap-2 text-sm font-medium text-fg-subtle">
            <IgIcon name="sparkle" :size="15" class="text-accent-fg" />
            {{ hero.preview.suggestedLabel }}
          </p>
          <ul class="mt-3 space-y-3">
            <li v-for="s in hero.preview.suggestions" :key="s.title">
              <p class="text-base text-fg-body lg:text-lg">
                {{ s.title }}
              </p>
              <p class="text-sm text-fg-faint">
                {{ s.detail }}
              </p>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>
