<script setup lang="ts">
import { Eye } from 'lucide-vue-next'

defineProps<{ loading: boolean; previewLabel: string }>()

const showPreview = ref(true)
</script>

<template>
  <fieldset :disabled="loading" class="grid min-w-0 items-start gap-5"
    :class="showPreview ? 'lg:grid-cols-[minmax(0,1fr)_minmax(20rem,26rem)]' : 'grid-cols-1'">
    <div class="min-w-0 space-y-4">
      <slot :wide="!showPreview" />
    </div>

    <section v-show="showPreview" class="min-w-0 space-y-4 rounded-2xl border border-emerald-950/10 bg-emerald-50 p-5 shadow-sm dark:border-white/10 dark:bg-[#09271c] lg:sticky lg:top-0 lg:max-h-[calc(100dvh-8rem)] lg:overflow-y-auto [scrollbar-gutter:stable]">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-current/10 pb-3">
        <h3 class="text-xs font-bold text-[#008A45] dark:text-[#00FF88]">ตัวอย่างที่ผู้ชมจะเห็น</h3>
        <div class="flex items-center gap-2">
          <span class="font-mono text-[10px] opacity-55">{{ previewLabel }}</span>
          <button type="button" class="rounded-lg border border-current/15 bg-white px-2.5 py-1 text-xs font-bold dark:bg-white/10" @click="showPreview = false">ซ่อน</button>
        </div>
      </div>
      <slot name="preview" />
    </section>

    <button v-if="!showPreview" type="button" class="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full bg-[#00C864] px-5 py-3 text-sm font-bold text-[#022C22] shadow-lg hover:bg-[#00b359]" @click="showPreview = true">
      <Eye class="size-4" aria-hidden="true" />ดูตัวอย่างหน้าจริง
    </button>
  </fieldset>
</template>
