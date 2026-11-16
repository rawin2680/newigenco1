<script setup lang="ts">
/**
 * ไดอะแกรมประกอบ section Solution — วาดเองด้วย SVG
 * (เว็บอ้างอิงใช้ภาพ 3D isometric ซึ่งเป็นไฟล์มีลิขสิทธิ์ของเขา จึงไม่นำมาใช้)
 */
const nodes = [
  { x: 18, y: 30, icon: 'document' as const, label: 'เอกสารสแกน' },
  { x: 18, y: 118, icon: 'stamp' as const, label: 'ฟอร์มสารบรรณ' },
  { x: 18, y: 206, icon: 'lock' as const, label: 'ชั้นความลับ' },
  { x: 300, y: 46, icon: 'search' as const, label: 'ค้นหา' },
  { x: 300, y: 134, icon: 'chat' as const, label: 'ถาม-ตอบ' },
  { x: 300, y: 222, icon: 'chart' as const, label: 'รายงาน' },
]
</script>

<template>
  <div class="relative rounded-[1.75rem] border border-line bg-surface-soft p-6 lg:p-8">
    <div class="relative h-[280px]">
      <svg class="absolute inset-0 h-full w-full" viewBox="0 0 420 280" fill="none" aria-hidden="true">
        <g stroke="var(--color-lime-600)" stroke-width="1.5" stroke-dasharray="4 5" opacity="0.55">
          <path d="M118 54 C 175 54, 175 128, 205 138" />
          <path d="M118 142 H 205" />
          <path d="M118 230 C 175 230, 175 152, 205 142" />
          <path d="M255 138 C 285 128, 285 70, 300 70" />
          <path d="M255 140 H 300" />
          <path d="M255 142 C 285 152, 285 246, 300 246" />
        </g>
      </svg>

      <!-- แกนกลาง -->
      <div
        class="absolute top-1/2 left-1/2 flex size-[86px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-2xl bg-accent-solid text-accent-on shadow-[0_10px_30px_rgb(182_255_0/0.4)]"
      >
        <IgIcon name="layers" :size="26" />
        <span class="mt-1 text-[11px] font-bold">Knowledge</span>
      </div>

      <div
        v-for="n in nodes"
        :key="n.label"
        class="absolute flex w-[110px] flex-col items-center gap-1.5 rounded-xl border border-line bg-surface px-2 py-2.5 shadow-sm"
        :style="{ left: `${(n.x / 420) * 100}%`, top: `${(n.y / 280) * 100}%` }"
      >
        <IgIcon :name="n.icon" :size="18" class="text-accent-fg" />
        <span class="text-[11px] text-fg-subtle">{{ n.label }}</span>
      </div>
    </div>
  </div>
</template>
