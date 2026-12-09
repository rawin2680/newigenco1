<script setup lang="ts">
const props = defineProps<{ message: string }>()
const visible = ref(false)

watch(() => Boolean(props.message), (busy, _, onCleanup) => {
  if (!busy) {
    visible.value = false
    return
  }
  const timer = setTimeout(() => { visible.value = true }, 180)
  onCleanup(() => clearTimeout(timer))
}, { immediate: true })
</script>

<template>
  <div v-if="visible && message" class="absolute inset-0 z-30 rounded-[inherit] bg-white/65 p-3 dark:bg-[#03150e]/70">
    <div role="status" class="sticky top-3 mx-auto flex w-fit max-w-full items-center gap-2.5 rounded-xl border border-emerald-600/20 bg-white px-4 py-2.5 text-sm font-bold text-emerald-900 shadow-sm dark:bg-[#112b20] dark:text-emerald-100">
      <span aria-hidden="true" class="size-4 shrink-0 rounded-full border-2 border-current/25 border-t-current motion-safe:animate-spin" />
      {{ message }}
    </div>
  </div>
</template>
