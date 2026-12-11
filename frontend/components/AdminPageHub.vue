<script setup lang="ts">
import { ArrowUp, ArrowDown, FileText, Plus, ExternalLink } from 'lucide-vue-next'
import type { Component } from 'vue'

// หน้ารายการหน้าย่อยของเมนูกลุ่ม (ติดต่อเรา / เกี่ยวกับเรา) ใช้ปุ่มชุดเดียวกับรายการสินค้า:
// เลขลำดับ ↑ ↓ เลื่อนลำดับ · ตา = ซ่อน/แสดงบนเว็บ · ดินสอ = แก้ไข · ถังขยะ = ลบ (เฉพาะหน้าที่สร้างเอง)
export type HubPage = {
  key: string
  title: string
  path: string
  desc: string
  icon?: Component
  published: boolean
  custom?: boolean
  canUp: boolean
  canDown: boolean
  onEdit: () => void
  onToggle: () => void
  onMove: (direction: -1 | 1) => void
  onDelete?: () => void
}
defineProps<{ pages: HubPage[]; busy?: boolean; addHint?: string }>()
const emit = defineEmits<{ add: [title: string] }>()

const adding = ref(false)
const title = ref('')
function submit() {
  const value = title.value.trim()
  if (!value) return
  emit('add', value)
  title.value = ''
  adding.value = false
}
</script>

<template>
  <div class="space-y-3">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <p class="text-xs opacity-70">{{ pages.length }} หน้า · ลำดับในรายการนี้ = ลำดับเมนูย่อยบนเว็บ</p>
      <button v-if="!adding" type="button" :disabled="busy"
        class="inline-flex items-center gap-1.5 rounded-xl bg-[#00C864] px-3.5 py-2 text-xs font-bold text-[#022C22] hover:bg-[#00b359] cursor-pointer disabled:opacity-50"
        @click="adding = true"><Plus class="size-4" />เพิ่มหน้าใหม่</button>
    </div>

    <form v-if="adding" class="flex flex-wrap items-center gap-2 rounded-2xl border border-[#00C864]/40 bg-emerald-500/5 p-3" @submit.prevent="submit">
      <label class="min-w-0 flex-1 text-xs font-bold">
        ชื่อหน้าใหม่ (ชื่อนี้จะขึ้นในเมนูบนเว็บ)
        <input v-model="title" type="text" maxlength="80" autofocus placeholder="เช่น ผลงานของเรา"
          class="mt-1 w-full rounded-xl border border-current/15 bg-white dark:bg-black/40 px-3.5 py-2.5 text-sm font-normal focus:outline-none focus:border-[#00A854]">
      </label>
      <div class="flex items-end gap-2 self-end">
        <button type="submit" :disabled="!title.trim() || busy" class="rounded-xl bg-[#00C864] px-4 py-2.5 text-xs font-bold text-[#022C22] hover:bg-[#00b359] cursor-pointer disabled:opacity-40">สร้างและไปแก้เนื้อหา</button>
        <button type="button" class="rounded-xl border border-current/15 px-3 py-2.5 text-xs font-bold cursor-pointer" @click="adding = false; title = ''">ยกเลิก</button>
      </div>
      <p v-if="addHint" class="basis-full text-[11px] opacity-60">{{ addHint }}</p>
    </form>

    <div v-for="(page, i) in pages" :key="page.key"
      class="flex items-center gap-3 sm:gap-4 rounded-2xl border border-current/10 bg-white dark:bg-[#061811] p-3 sm:p-4 shadow-sm hover:border-[#00C864]/50 transition-colors"
      :class="!page.published && 'opacity-80'">
      <span class="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-base font-extrabold text-[#00A854] dark:text-[#00FF88] tabular-nums">{{ i + 1 }}</span>
      <button type="button" class="hidden sm:inline-flex size-16 shrink-0 items-center justify-center rounded-xl border border-current/10 bg-emerald-500/[0.06] text-[#00A854] dark:text-[#00FF88] cursor-pointer" tabindex="-1" aria-hidden="true" @click="page.onEdit()">
        <component :is="page.icon || FileText" class="size-7" />
      </button>
      <div class="min-w-0 flex-1 cursor-pointer" @click="page.onEdit()">
        <h3 class="truncate text-base font-extrabold leading-snug">{{ page.title }}</h3>
        <p class="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs">
          <span :class="page.published ? 'opacity-70' : 'font-bold text-amber-600 dark:text-amber-400'">{{ page.published ? 'แสดงบนเว็บ' : 'ซ่อนจากเว็บ' }}</span>
          <a :href="page.path" target="_blank" rel="noopener" class="inline-flex items-center gap-1 font-mono font-bold text-[#00A854] dark:text-[#00FF88] hover:underline" title="เปิดดูหน้าจริงบนเว็บ" @click.stop>{{ page.path }}<ExternalLink class="size-3 opacity-70" /></a>
          <span v-if="page.custom" class="rounded-full bg-sky-500/15 px-2 py-0.5 text-[10px] font-bold text-sky-700 dark:text-sky-300">หน้าที่สร้างเอง</span>
        </p>
        <p class="mt-1 line-clamp-1 text-xs opacity-70">{{ page.desc }}</p>
      </div>
      <div class="flex shrink-0 items-center justify-end gap-1.5 sm:gap-2">
        <button type="button" title="เลื่อนขึ้น" aria-label="เลื่อนขึ้น" :disabled="busy || !page.canUp"
          class="p-2 rounded-xl bg-current/5 hover:bg-[#00C864]/15 hover:text-[#00A854] transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
          @click="page.onMove(-1)"><ArrowUp class="size-4" /></button>
        <button type="button" title="เลื่อนลง" aria-label="เลื่อนลง" :disabled="busy || !page.canDown"
          class="p-2 rounded-xl bg-current/5 hover:bg-[#00C864]/15 hover:text-[#00A854] transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
          @click="page.onMove(1)"><ArrowDown class="size-4" /></button>
        <button type="button" :disabled="busy" :title="page.published ? 'ซ่อนหน้านี้จากเว็บ' : 'แสดงหน้านี้บนเว็บ'" :aria-label="page.published ? 'ซ่อนหน้านี้จากเว็บ' : 'แสดงหน้านี้บนเว็บ'"
          class="p-2 rounded-xl hover:bg-current/10 transition-colors cursor-pointer disabled:cursor-wait disabled:opacity-50"
          :class="page.published ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-500 dark:text-slate-400'"
          @click="page.onToggle()">
          <BrandIcon :name="page.published ? 'eye' : 'eye-off'" class="w-4 h-4" aria-hidden="true" />
        </button>
        <button type="button" title="แก้ไขหน้านี้" aria-label="แก้ไขหน้านี้"
          class="p-2 rounded-xl bg-[#00C864]/15 hover:bg-[#00C864] text-[#00A854] dark:text-[#00FF88] hover:text-white transition-all cursor-pointer"
          @click="page.onEdit()"><BrandIcon name="edit" class="w-4 h-4" /></button>
        <button v-if="page.onDelete" type="button" title="ลบหน้านี้" aria-label="ลบหน้านี้" :disabled="busy"
          class="p-2 rounded-xl bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white transition-all cursor-pointer disabled:opacity-50"
          @click="page.onDelete()"><BrandIcon name="trash" class="w-4 h-4" /></button>
      </div>
    </div>
  </div>
</template>
