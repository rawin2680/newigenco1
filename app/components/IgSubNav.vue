<script setup lang="ts">
import { igenCard, igenSubNav, igenSubNavLabel } from '~/data/igen-card'

const route = useRoute()
const isActive = (to: string) => !to.includes('#') && route.path === to
</script>

<template>
  <nav :aria-label="igenSubNavLabel" class="border-b border-line bg-surface-raised">
    <div class="ig-container flex items-center gap-6 overflow-x-auto py-3 text-sm">
      <NuxtLink to="/igen-platform-ai" class="shrink-0 font-semibold text-fg">
        {{ igenCard.name }}
      </NuxtLink>
      <ul class="flex shrink-0 items-center gap-5">
        <li v-for="item in igenSubNav.slice(1)" :key="item.to">
          <NuxtLink
            :to="item.to"
            class="whitespace-nowrap text-fg-muted transition-colors hover:text-fg focus-visible:text-fg"
            :class="isActive(item.to) ? 'font-semibold text-fg' : ''"
            :aria-current="isActive(item.to) ? 'page' : undefined"
          >
            {{ item.label }}
          </NuxtLink>
        </li>
      </ul>
    </div>
  </nav>
</template>
