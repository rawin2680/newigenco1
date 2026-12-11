<script setup lang="ts">
import { Eye, Pencil, FileText } from 'lucide-vue-next'
import type { Component } from 'vue'

// หน้ารายการหน้าย่อยของเมนูกลุ่ม (ติดต่อเรา / เกี่ยวกับเรา) หน้าตาแบบเดียวกับรายการสินค้า:
// เลขลำดับ 1, 2, 3 … ไอคอน ชื่อหน้า สถานะบนเว็บ คำอธิบายว่าแก้อะไรได้ และปุ่มดู/แก้ไข
export type HubPage = {
  key: string
  title: string
  path: string
  desc: string
  icon?: Component
  published: boolean
  onEdit: () => void
}
defineProps<{ pages: HubPage[] }>()
</script>

<template>
  <div class="space-y-3">
    <div v-for="(page, i) in pages" :key="page.key"
      class="group flex items-center gap-3 sm:gap-4 rounded-2xl border border-current/10 bg-white dark:bg-[#061811] p-3 sm:p-4 shadow-sm hover:border-[#00C864]/50 transition-colors cursor-pointer"
      @click="page.onEdit()">
      <span class="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-base font-extrabold text-[#00A854] dark:text-[#00FF88] tabular-nums">{{ i + 1 }}</span>
      <span class="hidden sm:inline-flex size-16 shrink-0 items-center justify-center rounded-xl border border-current/10 bg-emerald-500/[0.06] text-[#00A854] dark:text-[#00FF88]">
        <component :is="page.icon || FileText" class="size-7" />
      </span>
      <div class="min-w-0 flex-1">
        <h3 class="truncate text-base font-extrabold leading-snug">{{ page.title }}</h3>
        <p class="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs">
          <span :class="page.published ? 'opacity-70' : 'font-bold text-amber-600 dark:text-amber-400'">{{ page.published ? 'แสดงบนเว็บ' : 'ซ่อนอยู่ (เปิดได้ที่เมนู Navbar)' }}</span>
          <span class="font-mono font-bold text-[#00A854] dark:text-[#00FF88]">{{ page.path }}</span>
        </p>
        <p class="mt-1 line-clamp-1 text-xs opacity-70">{{ page.desc }}</p>
      </div>
      <div class="flex shrink-0 items-center gap-1.5" @click.stop>
        <a :href="page.path" target="_blank" rel="noopener" :aria-label="'ดูหน้าเว็บ ' + page.title" title="ดูหน้าเว็บจริง"
          class="inline-flex size-9 items-center justify-center rounded-xl text-[#00A854] hover:bg-emerald-500/10"><Eye class="size-4" /></a>
        <button type="button" :aria-label="'แก้ไข ' + page.title" title="แก้ไขหน้านี้"
          class="inline-flex size-9 items-center justify-center rounded-xl bg-emerald-500/15 text-[#00A854] hover:bg-emerald-500/25 cursor-pointer"
          @click="page.onEdit()"><Pencil class="size-4" /></button>
      </div>
    </div>
  </div>
</template>
