<script setup lang="ts">
import type { Horizon } from '~/types/content'

/**
 * บังคับกฎ "naming ≠ building" ในระดับ UI:
 * ความสามารถที่ยังไม่ ship ต้องมี badge เสมอ และห้ามมี CTA ทดลองใช้
 */
const props = defineProps<{ horizon: Horizon }>()

const meta: Record<Horizon, { text: string, hint: string, cls: string }> = {
  live: { text: 'ใช้งานจริง', hint: 'มีผู้ใช้งานบนระบบจริงแล้ว', cls: 'bg-lime-500/20 text-accent-fg' },
  v1: { text: 'v1', hint: 'อยู่ในรอบพัฒนาปัจจุบัน', cls: 'bg-surface-muted text-fg-muted' },
  v2: { text: 'v2', hint: 'ยังไม่เปิดให้ใช้งาน', cls: 'bg-surface-muted text-fg-faint' },
  v3: { text: 'v3', hint: 'ยังไม่เปิดให้ใช้งาน', cls: 'bg-surface-muted text-fg-faint' },
}

const m = computed(() => meta[props.horizon])
</script>

<template>
  <span
    class="inline-flex shrink-0 items-center rounded-full px-2 py-0.5 font-mono text-[10px] font-medium"
    :class="m.cls"
    :title="m.hint"
  >{{ m.text }}</span>
</template>
