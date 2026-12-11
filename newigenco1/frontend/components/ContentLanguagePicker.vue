<script setup lang="ts">
const language = defineModel<'th' | 'en' | 'zh'>({ required: true })
const languages = ['th', 'en', 'zh'] as const
</script>

<template>
  <div role="group" aria-label="ภาษาเนื้อหา" class="inline-flex rounded-xl bg-current/5 p-1">
    <button
      v-for="option in languages"
      :key="option"
      type="button"
      :aria-pressed="language === option"
      class="rounded-lg px-3 py-1.5 text-xs font-bold"
      :class="language === option ? 'bg-white text-emerald-800 shadow-sm dark:bg-white/15 dark:text-emerald-200' : 'opacity-75 hover:opacity-100'"
      @click="language = option"
    >{{ option.toUpperCase() }}</button>
  </div>
</template>
