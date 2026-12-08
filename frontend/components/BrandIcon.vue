<script setup lang="ts">
defineProps<{
  name: 'mail' | 'phone' | 'product' | 'news' | 'eye' | 'eye-off' | 'edit' | 'trash'
    | 'calendar' | 'projects' | 'certificate' | 'office'
}>()
</script>

<template>
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
    <template v-if="name === 'mail'">
      <path d="M3 8.5 10.8 14a2 2 0 0 0 2.4 0L21 8.5V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
      <path opacity=".5" d="M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2l-9 6.4Z" />
    </template>
    <template v-else-if="name === 'phone'">
      <path d="M5 3h3l2 5-2.5 2a13 13 0 0 0 6.5 6.5l2-2.5 5 2v3a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2Z" />
      <path opacity=".5" d="M13 3a8 8 0 0 1 8 8h-2a6 6 0 0 0-6-6Zm0 4a4 4 0 0 1 4 4h-2a2 2 0 0 0-2-2Z" />
    </template>
    <template v-else-if="name === 'product'">
      <path opacity=".5" d="m12 2 9 5-9 5-9-5Z" />
      <path d="m3 9 8 4.4V22l-7-3.9a2 2 0 0 1-1-1.7Zm18 0v7.4a2 2 0 0 1-1 1.7L13 22v-8.6Z" />
    </template>
    <template v-else-if="name === 'news'">
      <path fill-rule="evenodd" d="M4 3h13a2 2 0 0 1 2 2v13a3 3 0 0 0 .8 2H6a2 2 0 0 1-2-2Zm3 4v4h9V7Zm0 6v1.5h9V13Zm0 3v1.5h6V16Z" />
      <path opacity=".5" d="M20 8h2v10a1 1 0 0 1-2 0Z" />
    </template>
    <template v-else-if="name === 'eye' || name === 'eye-off'">
      <path v-if="name === 'eye'" fill-rule="evenodd" d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Zm10-4a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z" />
      <path v-else d="M3 4.4 4.4 3 21 19.6 19.6 21l-3-3A10.5 10.5 0 0 1 12 19C5.6 19 2 12 2 12a18 18 0 0 1 3.4-4.2L3 5.4Zm5.8 3 2 2A4 4 0 0 1 16 14.6l2.2 2.2A17 17 0 0 0 22 12s-3.6-7-10-7a10 10 0 0 0-4 .8Z" />
    </template>
    <template v-else-if="name === 'calendar'">
      <path opacity=".35" d="M3 9h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
      <path d="M5 4h2V2h2v2h6V2h2v2h2a2 2 0 0 1 2 2v3H3V6a2 2 0 0 1 2-2Zm2 8h4v2H7Zm6 0h4v2h-4Zm-6 4h4v2H7Z" />
    </template>
    <template v-else-if="name === 'projects'">
      <path opacity=".35" d="M2 7a2 2 0 0 1 2-2h5l2 2h9a2 2 0 0 1 2 2v1H2Z" />
      <path fill-rule="evenodd" d="M2 10h20l-1.2 8.3a2 2 0 0 1-2 1.7H5.2a2 2 0 0 1-2-1.7Zm8.6 5.7-1.8-1.8-1.4 1.4 3.2 3.2 5.7-5.7-1.4-1.4Z" />
    </template>
    <template v-else-if="name === 'certificate'">
      <path opacity=".4" d="m7 12-2 9 4-1.6 2 1.6 3-9Zm4 0 2 9 2-1.6 4 1.6-2-9Z" />
      <path fill-rule="evenodd" d="M12 2a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm-1 8-1.7-1.7L8 9.6l3 3 5-5-1.3-1.3Z" />
    </template>
    <template v-else-if="name === 'office'">
      <path opacity=".4" d="M2 11h5v9H2Zm15-2h5v11h-5Z" />
      <path fill-rule="evenodd" d="M7 3h10a1 1 0 0 1 1 1v16H6V4a1 1 0 0 1 1-1Zm2 3v2h2V6Zm4 0v2h2V6Zm-4 4v2h2v-2Zm4 0v2h2v-2Zm-2 5v5h2v-5Z" />
    </template>
    <path v-else-if="name === 'edit'" d="m14 5 5 5L9 20l-6 1 1-6Zm1.4-1.4 1.3-1.3a2 2 0 0 1 2.8 0l2.2 2.2a2 2 0 0 1 0 2.8l-1.3 1.3Z" />
    <path v-else-if="name === 'trash'" fill-rule="evenodd" d="M9 3h6l1 2h4v2H4V5h4Zm-3 6h12l-.8 10a2 2 0 0 1-2 2H8.8a2 2 0 0 1-2-2Zm3 2 .4 7h1.5l-.4-7Zm4.5 0-.4 7h1.5l.4-7Z" />
  </svg>
</template>
