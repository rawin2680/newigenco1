<script setup lang="ts">
import { solution } from '~/data/home'
</script>

<template>
  <IgSection id="solution" tone="base" class="pt-32 lg:pt-40">
    <IgSectionHeading :eyebrow="solution.eyebrow" :title="solution.title" :lead="solution.lead" />

    <!-- ซ้าย = ไดอะแกรมประกอบ · ขวา = การ์ด 4 ใบเรียง 2×2 -->
    <div class="mt-14 grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
      <IgFlowDiagram class="reveal" />

      <ul class="grid gap-4 sm:grid-cols-2">
        <li
          v-for="(card, i) in solution.cards"
          :key="card.title"
          class="ig-card reveal p-6"
          :style="{ transitionDelay: `${i * 60}ms` }"
        >
          <span class="inline-flex size-11 items-center justify-center rounded-xl bg-lime-500/15 text-accent-fg">
            <IgIcon :name="card.icon" :size="21" />
          </span>
          <div class="mt-4 flex items-start justify-between gap-2">
            <h3 class="text-[15px] font-bold text-fg">
              {{ card.title }}
            </h3>
            <IgHorizonBadge v-if="card.horizon" :horizon="card.horizon" />
          </div>
          <p class="mt-2 text-[13px] leading-relaxed text-fg-subtle">
            {{ card.description }}
          </p>
        </li>
      </ul>
    </div>
  </IgSection>
</template>
