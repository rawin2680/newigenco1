<script setup lang="ts">
defineProps<{ title: string, lead?: string, crumbs?: { label: string, to?: string }[] }>()
</script>

<template>
  <header class="border-b border-line bg-surface-soft pt-28 pb-12 lg:pt-36 lg:pb-16">
    <div class="ig-container">
      <nav v-if="crumbs?.length" aria-label="breadcrumb" class="mb-5 text-sm text-fg-muted">
        <ol class="flex flex-wrap items-center gap-2">
          <li v-for="(c, i) in crumbs" :key="i" class="flex items-center gap-2">
            <NuxtLink v-if="c.to" :to="c.to" class="hover:text-fg">{{ c.label }}</NuxtLink>
            <span v-else aria-current="page" class="text-fg-body">{{ c.label }}</span>
            <span v-if="i < crumbs.length - 1" aria-hidden="true">/</span>
          </li>
        </ol>
      </nav>
      <h1 class="text-3xl leading-tight font-bold text-fg lg:text-5xl">{{ title }}</h1>
      <p v-if="lead" class="mt-4 max-w-2xl text-lg text-fg-body">{{ lead }}</p>
      <slot />
    </div>
  </header>
</template>
