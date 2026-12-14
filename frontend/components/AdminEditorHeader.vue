<script setup lang="ts">
import { ArrowLeft, FilePenLine } from 'lucide-vue-next'
import { inject } from 'vue'

defineProps<{
  section: string
  title: string
  description?: string
  backLabel?: string
  notifications?: boolean
  splitScroll?: boolean
  hideBack?: boolean
}>()

defineEmits<{ back: [] }>()
const openInquiry = inject<((item: Record<string, unknown>) => void) | null>('admin:open-inquiry', null)
</script>

<template>
  <header class="z-20 shrink-0 border-b border-emerald-950/10 bg-white px-5 py-4 shadow-sm dark:border-white/10 dark:bg-[#061811] sm:px-8 lg:px-10" :class="{ 'top-0 [@media(min-height:600px)]:sticky': !splitScroll }">
    <div class="mx-auto max-w-7xl space-y-3.5">
      <div class="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div class="flex min-w-0 items-start gap-3 lg:shrink-0">
          <div class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#00C864] text-[#022C22] shadow-sm shadow-[#00C864]/20" aria-hidden="true">
            <slot name="icon"><FilePenLine class="size-5" /></slot>
          </div>
          <div class="min-w-0">
            <p class="text-[11px] font-medium opacity-70">{{ section }}</p>
            <h1 class="break-words text-lg font-extrabold leading-tight sm:text-xl lg:whitespace-nowrap">{{ title }}</h1>
            <p v-if="description" class="mt-1 text-xs leading-relaxed opacity-75">{{ description }}</p>
          </div>
        </div>
        <div class="flex min-w-0 flex-wrap items-center gap-2 lg:justify-end">
          <button v-if="!hideBack" type="button" class="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-current/15 px-3 py-2 text-xs font-bold hover:bg-current/5" @click="$emit('back')">
            <ArrowLeft class="size-3.5" aria-hidden="true" />{{ backLabel ?? 'กลับ' }}
          </button>
          <slot name="actions" />
          <div class="relative ml-auto flex shrink-0 items-center gap-2 sm:border-l sm:border-current/10 sm:pl-2">
            <slot name="notifications">
              <AdminNotificationBell v-if="notifications && openInquiry" class="!static sm:!relative" @open-inquiry="openInquiry" />
            </slot>
            <AdminAccountMenu />
          </div>
        </div>
      </div>
      <slot />
    </div>
  </header>
</template>
