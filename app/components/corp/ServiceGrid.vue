<script setup lang="ts">
import type { IconName } from '~/types/content'
import { homeCopy, serviceIcons } from '~/data/corporate'

defineProps<{ services: HomeContent['services'] }>()
const iconOf = (icon: string | undefined, i: number) => (icon as IconName | undefined) ?? serviceIcons[i % serviceIcons.length]!
</script>

<template>
  <IgSection tone="soft">
    <IgSectionHeading :eyebrow="homeCopy.services.eyebrow" :title="homeCopy.services.title" />
    <ul class="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      <li v-for="(s, i) in services" :key="s.title" class="ig-card p-6">
        <IgIcon :name="iconOf(s.icon, i)" :size="28" class="text-accent-fg" />
        <h3 class="mt-4 text-lg font-bold text-fg">{{ s.title }}</h3>
        <p v-if="s.description" class="mt-2 text-sm leading-relaxed text-fg-body">{{ s.description }}</p>
      </li>
    </ul>
  </IgSection>
</template>
