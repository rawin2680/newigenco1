<script setup lang="ts">
// ปฏิทินเลือกวันที่ภาษาไทย (พ.ศ.) เก็บค่าเป็นข้อความ เช่น "27 พฤศจิกายน 2569"
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { parseNewsTimestamp } from '~/shared/newsDate'

const model = defineModel<string>({ default: '' })
const months = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม']
const weekdays = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส']

const open = ref(false)
const root = ref<HTMLElement>()
const picked = computed(() => {
  const time = parseNewsTimestamp({ date: model.value })
  if (!time) return null
  const d = new Date(time)
  return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate() }
})
const now = new Date()
const view = ref({ y: now.getFullYear(), m: now.getMonth() })

const days = computed(() => {
  const first = new Date(view.value.y, view.value.m, 1).getDay()
  const count = new Date(view.value.y, view.value.m + 1, 0).getDate()
  return [...Array(first).fill(0), ...Array.from({ length: count }, (_, i) => i + 1)] as number[]
})
const isPicked = (day: number) => !!picked.value && picked.value.y === view.value.y && picked.value.m === view.value.m && picked.value.d === day
const isToday = (day: number) => now.getFullYear() === view.value.y && now.getMonth() === view.value.m && now.getDate() === day

function toggle() {
  if (!open.value) view.value = picked.value ? { y: picked.value.y, m: picked.value.m } : { y: now.getFullYear(), m: now.getMonth() }
  open.value = !open.value
}
function shift(step: number) {
  const d = new Date(view.value.y, view.value.m + step, 1)
  view.value = { y: d.getFullYear(), m: d.getMonth() }
}
function choose(y: number, m: number, d: number) {
  model.value = `${d} ${months[m]} ${y + 543}`
  open.value = false
}
const years = computed(() => Array.from({ length: 31 }, (_, i) => now.getFullYear() - 25 + i))

function outside(event: MouseEvent) {
  if (open.value && root.value && !root.value.contains(event.target as Node)) open.value = false
}
function onKey(event: KeyboardEvent) { if (event.key === 'Escape') open.value = false }
onMounted(() => { document.addEventListener('mousedown', outside); document.addEventListener('keydown', onKey) })
onBeforeUnmount(() => { document.removeEventListener('mousedown', outside); document.removeEventListener('keydown', onKey) })
</script>

<template>
  <div ref="root" class="relative">
    <button type="button" class="flex w-full items-center justify-between gap-2 rounded-xl border border-current/15 bg-white px-3.5 py-2.5 text-left text-sm dark:bg-black/50" :aria-expanded="open" aria-haspopup="dialog" @click="toggle">
      <span :class="model ? '' : 'opacity-50'">{{ model || 'เลือกวันที่' }}</span>
      <CalendarDays class="size-4 shrink-0 opacity-70" aria-hidden="true" />
    </button>
    <div v-if="open" role="dialog" aria-label="เลือกวันที่" class="absolute right-0 top-full z-40 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-current/10 bg-white p-3 text-sm shadow-xl dark:bg-[#061811]">
      <div class="mb-2 flex items-center gap-1">
        <button type="button" class="flex size-8 items-center justify-center rounded-lg bg-transparent hover:bg-black/5 dark:hover:bg-white/10" aria-label="เดือนก่อน" @click="shift(-1)"><ChevronLeft class="size-4" /></button>
        <select v-model="view.m" class="min-w-0 flex-1 rounded-lg border border-current/15 bg-transparent px-1.5 py-1 font-bold" aria-label="เดือน">
          <option v-for="(name, i) in months" :key="name" :value="i">{{ name }}</option>
        </select>
        <select v-model="view.y" class="w-[4.6rem] rounded-lg border border-current/15 bg-transparent px-1.5 py-1 font-bold" aria-label="ปี พ.ศ.">
          <option v-for="y in years" :key="y" :value="y">{{ y + 543 }}</option>
        </select>
        <button type="button" class="flex size-8 items-center justify-center rounded-lg bg-transparent hover:bg-black/5 dark:hover:bg-white/10" aria-label="เดือนถัดไป" @click="shift(1)"><ChevronRight class="size-4" /></button>
      </div>
      <div class="grid grid-cols-7 gap-0.5 text-center">
        <span v-for="w in weekdays" :key="w" class="py-1 text-xs font-bold opacity-60">{{ w }}</span>
        <template v-for="(day, i) in days" :key="i">
          <span v-if="!day" />
          <button v-else type="button" class="h-8 rounded-lg text-sm"
            :class="isPicked(day) ? 'bg-emerald-700 font-bold text-white' : isToday(day) ? 'bg-transparent font-bold text-emerald-700 ring-1 ring-emerald-600/40 dark:text-emerald-300' : 'bg-transparent hover:bg-emerald-500/10'"
            @click="choose(view.y, view.m, day)">{{ day }}</button>
        </template>
      </div>
      <div class="mt-2 flex justify-end border-t border-current/10 pt-2">
        <button type="button" class="rounded-lg bg-transparent px-2.5 py-1 text-xs font-bold text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-300" @click="choose(now.getFullYear(), now.getMonth(), now.getDate())">วันนี้</button>
      </div>
    </div>
  </div>
</template>
