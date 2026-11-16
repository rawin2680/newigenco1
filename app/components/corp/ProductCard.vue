<script setup lang="ts">
import { ui } from '~/data/site'

const props = defineProps<{ product: ProductCard }>()
const href = computed(() => props.product.externalPath ?? `/products/${props.product.slug}`)
const initials = computed(() => props.product.name.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase())
</script>

<template>
  <NuxtLink :to="href" class="ig-card group flex h-full flex-col p-6 focus-visible:outline-2">
    <span class="flex size-14 items-center justify-center overflow-hidden rounded-xl border border-line bg-white">
      <img
        v-if="product.logo || product.cover"
        :src="(product.logo ?? product.cover)!.url"
        :alt="(product.logo ?? product.cover)!.alt || product.name"
        class="max-h-12 max-w-12 object-contain"
        loading="lazy"
      >
      <span v-else class="font-bold text-on-tile" aria-hidden="true">{{ initials }}</span>
    </span>
    <span class="mt-5 text-lg font-bold text-fg">{{ product.name }}</span>
    <span v-if="product.altName" class="text-sm text-fg-muted">{{ ui.or }} {{ product.altName }}</span>
    <span v-if="product.tagline" class="mt-3 flex-1 text-sm leading-relaxed text-fg-body">{{ product.tagline }}</span>
    <span class="mt-5 text-sm font-semibold text-accent-fg">{{ ui.viewDetails }} →</span>
  </NuxtLink>
</template>
