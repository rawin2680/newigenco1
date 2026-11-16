<script setup lang="ts">
/** Renders CMS HTML that the server already sanitized (server/utils/html.ts). */
defineProps<{ html: string }>()
</script>

<template>
  <!-- eslint-disable-next-line vue/no-v-html -->
  <div
    class="max-w-3xl leading-relaxed text-fg-body
      [&_a]:text-accent-fg [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-line [&_blockquote]:pl-4
      [&_figcaption]:mt-2 [&_figcaption]:text-sm [&_figcaption]:text-fg-muted
      [&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-fg
      [&_h3]:mt-8 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-fg [&_h4]:mt-6 [&_h4]:font-bold [&_h4]:text-fg
      [&_img]:my-6 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-xl
      [&_li]:mt-1 [&_ol]:mt-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mt-4 [&_strong]:text-fg
      [&_table]:mt-6 [&_table]:w-full [&_td]:border [&_td]:border-line [&_td]:p-2 [&_th]:border [&_th]:border-line [&_th]:p-2
      [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-6"
    v-html="html"
  />
</template>
