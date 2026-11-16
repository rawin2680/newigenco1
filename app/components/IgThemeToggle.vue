<script setup lang="ts">
import type { ThemeMode } from '~/composables/useTheme'

const { mode, cycle } = useTheme()

const meta: Record<ThemeMode, { label: string, next: string }> = {
  system: { label: 'ตามระบบ', next: 'สลับเป็นโหมดสว่าง' },
  light: { label: 'โหมดสว่าง', next: 'สลับเป็นโหมดมืด' },
  dark: { label: 'โหมดมืด', next: 'สลับเป็นตามระบบ' },
}

const current = computed(() => meta[mode.value])
</script>

<template>
  <!-- ClientOnly: ค่า mode อ่านได้หลัง hydrate เท่านั้น — fallback ขนาดเท่ากันจึงไม่เกิด layout shift -->
  <ClientOnly>
    <button
      type="button"
      class="flex size-10 items-center justify-center rounded-full border border-control text-fg-muted transition-colors hover:bg-surface-muted hover:text-fg"
      :title="current.label"
      :aria-label="`ธีมปัจจุบัน: ${current.label} — ${current.next}`"
      @click="cycle"
    >
      <svg
        v-if="mode === 'system'" width="18" height="18" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"
      >
        <rect x="3" y="4" width="18" height="12" rx="2" /><path d="M9 20h6M12 16v4" />
      </svg>
      <svg
        v-else-if="mode === 'light'" width="18" height="18" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2 12h2M20 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" />
      </svg>
      <svg
        v-else width="18" height="18" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"
      >
        <path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z" />
      </svg>
    </button>

    <template #fallback>
      <div class="size-10 rounded-full border border-control" aria-hidden="true" />
    </template>
  </ClientOnly>
</template>
