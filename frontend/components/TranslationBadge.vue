<script setup lang="ts">
const props = defineProps<{ kind: 'news' | 'product' | 'page'; id: string }>()
const { items, loaded } = useTranslationStatus()
const item = computed(() => items.value.find(entry => entry.kind === props.kind && entry.id === props.id))
const label = computed(() => {
  if (!loaded.value || !item.value) return ''
  const { missingEn, missingZh } = item.value
  if (!missingEn && !missingZh) return 'แปลครบ'
  if (missingEn && missingZh) return 'ยังไม่แปล EN และ ZH'
  return missingEn ? 'ยังไม่แปล EN' : 'ยังไม่แปล ZH'
})
const done = computed(() => label.value === 'แปลครบ')
</script>

<template>
  <span v-if="label" class="rounded-full px-2 py-0.5 text-[11px] font-bold"
    :class="done ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-amber-500/20 text-amber-700 dark:text-amber-300'">
    {{ done ? '✓ ' : '⚠ ' }}{{ label }}
  </span>
</template>
