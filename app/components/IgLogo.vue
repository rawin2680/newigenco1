<script setup lang="ts">
import { site } from '~/data/site'

withDefaults(defineProps<{ height?: number, invert?: boolean }>(), { height: 30, invert: false })
// CMS logo (site-setting.logo, served via /media) when an editor uploads one; wordmark otherwise.
const { settings } = useSiteData()
</script>

<template>
  <span class="inline-flex items-center gap-2.5">
    <img
      v-if="settings?.logo"
      :src="settings.logo.url"
      :alt="settings.logo.alt || site.name"
      :height="height"
      class="w-auto"
      :style="{ height: `${height}px` }"
    >
    <span
      v-else
      class="text-[19px] font-extrabold tracking-tight"
      :class="invert ? 'text-on-inverse' : 'text-fg'"
    >
      {{ site.name }}
    </span>
  </span>
</template>
