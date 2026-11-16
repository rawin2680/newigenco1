<script setup lang="ts">
import { coreFeatures } from '~/data/home'
</script>

<template>
  <IgSection id="features" tone="soft">
    <IgSectionHeading :title="coreFeatures.title" :lead="coreFeatures.lead" />

    <!-- การ์ด 2 คอลัมน์: ซ้ายเป็นแผงไอคอน ขวาเป็นข้อความ -->
    <ul class="mt-14 grid gap-4 lg:grid-cols-2">
      <li
        v-for="(f, i) in coreFeatures.items"
        :key="f.title"
        class="ig-card reveal grid grid-cols-[104px_1fr] overflow-hidden sm:grid-cols-[160px_1fr]"
        :style="{ transitionDelay: `${(i % 2) * 60}ms` }"
      >
        <div class="flex items-center justify-center bg-lime-500/10 p-5">
          <IgIcon :name="f.icon" :size="38" class="text-accent-fg" />
        </div>
        <div class="p-5 lg:p-6">
          <div class="flex items-start justify-between gap-2">
            <h3 class="text-[15px] font-bold text-fg">
              {{ f.title }}
            </h3>
            <IgHorizonBadge v-if="f.horizon" :horizon="f.horizon" />
          </div>
          <p class="mt-2 text-[13px] leading-relaxed text-fg-subtle">
            {{ f.description }}
          </p>
        </div>
      </li>
    </ul>
  </IgSection>
</template>
