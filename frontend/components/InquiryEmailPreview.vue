<script setup lang="ts">
defineProps<{ html: string; label: string }>()

function preventPreviewNavigation(event: MouseEvent) {
  if (event.target instanceof Element && event.target.closest('a')) event.preventDefault()
}
</script>

<template>
  <!-- The shared renderer escapes text and validates link and style values. -->
  <div
    role="region"
    :aria-label="label"
    class="overflow-hidden rounded-xl border border-current/10 bg-white [&_a]:underline [&_ul]:list-disc [&_ul]:pl-5"
    @click="preventPreviewNavigation"
    v-html="html"
  />
</template>
