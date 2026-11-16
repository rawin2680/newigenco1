<script setup lang="ts">
withDefaults(
  defineProps<{
    id?: string
    /** base = ขาว · soft = เทาอ่อน (สลับ section) · muted = เทาเข้มกว่าเล็กน้อย */
    tone?: 'base' | 'soft' | 'muted'
    grid?: boolean
    /** ระยะห่างแนวตั้ง */
    space?: 'md' | 'lg'
  }>(),
  { tone: 'base', grid: false, space: 'lg' },
)

const toneClass = { base: 'bg-surface', soft: 'bg-surface-soft', muted: 'bg-surface-muted' }
const spaceClass = { md: 'py-14 lg:py-20', lg: 'py-20 lg:py-28' }
</script>

<template>
  <section
    :id="id"
    class="relative overflow-hidden transition-colors duration-200"
    :class="[toneClass[tone], spaceClass[space]]"
  >
    <div v-if="grid" class="ig-grid-bg pointer-events-none absolute inset-0" aria-hidden="true" />
    <div class="ig-container relative">
      <slot />
    </div>
  </section>
</template>
