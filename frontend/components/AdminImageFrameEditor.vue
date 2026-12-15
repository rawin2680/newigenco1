<script setup lang="ts">
import { MAX_FRAME_ZOOM, MIN_FRAME_ZOOM, joinImageFrame, normalizeFrame, splitImageFrame, type ImageFrame } from '~/shared/imageFrame'
import { Minus, Plus, RotateCcw } from 'lucide-vue-next'

// ตัวจัดตำแหน่งรูปในกรอบ: ลากเพื่อเลื่อน ซูมเข้าออก เลือก "เต็มกรอบ" หรือ "เห็นทั้งรูป" กรอบล็อกสัดส่วนเท่าหน้าเว็บ
// ใช้โค้ดวางรูปชุดเดียวกับหน้าเว็บ (FramedImage) เก็บรูปต้นฉบับไว้ ไม่ตัดไฟล์ ค่าตำแหน่งต่อท้ายลิงก์รูป (ดู shared/imageFrame.ts)
const props = defineProps<{ modelValue: string; ratio: number; ratioLabel: string; frameName: string; where: string; maxWidth?: number }>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const frame = ref<HTMLElement>()
const src = computed(() => splitImageFrame(props.modelValue).src)
const state = computed<ImageFrame>(() => splitImageFrame(props.modelValue).frame ?? normalizeFrame({}))
const natural = ref({ width: 0, height: 0 })
watch(src, (url) => {
  natural.value = { width: 0, height: 0 }
  if (!import.meta.client || !url) return
  const probe = new Image()
  probe.onload = () => { if (src.value === url) natural.value = { width: probe.naturalWidth, height: probe.naturalHeight } }
  probe.src = url
}, { immediate: true })

const update = (next: Partial<ImageFrame>) => emit('update:modelValue', joinImageFrame(src.value, normalizeFrame({ ...state.value, ...next })))
const reset = () => emit('update:modelValue', src.value)
const setZoom = (zoom: number) => update({ zoom: Math.round(zoom * 100) / 100 })
const setFit = (fit: 'cover' | 'contain') => update({ fit, x: 50, y: 50, zoom: 1 })

// ระยะที่รูปเลื่อนได้เต็มช่วง (พิกเซล, มีเครื่องหมาย) เพื่อแปลงการลากเป็นเปอร์เซ็นต์ ใช้สูตรเดียวทั้งสองโหมด
function travel(frameW: number, frameH: number) {
  const { width, height } = natural.value
  if (!width || !height) return { x: 0, y: 0 }
  const z = state.value.zoom
  const pick = state.value.fit === 'contain' ? Math.min : Math.max
  const sb = pick(frameW * z / width, frameH * z / height)
  return { x: frameW - width * sb, y: frameH - height * sb }
}
let drag: { id: number; px: number; py: number } | undefined
function down(event: PointerEvent) {
  if (!event.isPrimary || event.button !== 0 || !frame.value) return
  drag = { id: event.pointerId, px: event.clientX, py: event.clientY }
  frame.value.setPointerCapture(event.pointerId)
}
function move(event: PointerEvent) {
  if (!drag || drag.id !== event.pointerId || !frame.value) return
  const box = frame.value.getBoundingClientRect()
  const t = travel(box.width, box.height)
  const dx = event.clientX - drag.px
  const dy = event.clientY - drag.py
  drag.px = event.clientX
  drag.py = event.clientY
  update({ x: Math.abs(t.x) > 1 ? state.value.x + dx / t.x * 100 : state.value.x, y: Math.abs(t.y) > 1 ? state.value.y + dy / t.y * 100 : state.value.y })
}
const up = () => { drag = undefined }
const wheel = (event: WheelEvent) => setZoom(state.value.zoom - event.deltaY * 0.002)
</script>

<template>
  <div class="space-y-3" :style="{ maxWidth: (maxWidth || 420) + 'px' }">
    <p class="text-sm font-bold">กรอบ: {{ frameName }} <span class="font-normal opacity-70">(สัดส่วน {{ ratioLabel }} ล็อกไว้ ไม่เปลี่ยนรูปทรง)</span></p>
    <p class="text-xs opacity-75">กรอบนี้คือกรอบจริง {{ where }} ลากรูปเพื่อจัดตำแหน่ง ใช้ปุ่มซูมหรือเลื่อนล้อเมาส์เพื่อขยาย</p>
    <div class="flex gap-2 text-xs font-bold" role="group" aria-label="การวางรูป">
      <button type="button" class="rounded-lg border px-3 py-2" :class="state.fit === 'contain' ? 'border-emerald-600 bg-emerald-500/15' : 'border-current/20'" :aria-pressed="state.fit === 'contain'" @click="setFit('contain')">เห็นทั้งรูป</button>
      <button type="button" class="rounded-lg border px-3 py-2" :class="state.fit === 'cover' ? 'border-emerald-600 bg-emerald-500/15' : 'border-current/20'" :aria-pressed="state.fit === 'cover'" @click="setFit('cover')">เต็มกรอบ (ตัดส่วนเกิน)</button>
    </div>
    <div ref="frame" class="relative touch-none cursor-grab overflow-hidden rounded-xl border border-current/20 bg-slate-100 active:cursor-grabbing dark:bg-white/10" :style="{ aspectRatio: String(ratio) }"
      @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" @lostpointercapture="up" @wheel.prevent="wheel">
      <FramedImage v-if="src" :src="modelValue" alt="ตัวอย่างรูปในกรอบ" loading="eager" />
      <div v-else class="flex h-full items-center justify-center text-xs opacity-60">ยังไม่มีรูป</div>
    </div>
    <div v-if="src" class="flex flex-wrap items-center gap-2 text-xs font-semibold">
      <span>ซูม</span>
      <button type="button" class="rounded-lg border border-current/20 p-2 disabled:opacity-40" aria-label="ซูมออก" :disabled="state.zoom <= MIN_FRAME_ZOOM" @click="setZoom(state.zoom - 0.1)"><Minus class="size-4" /></button>
      <input type="range" :min="MIN_FRAME_ZOOM" :max="MAX_FRAME_ZOOM" step="0.01" :value="state.zoom" class="min-w-24 flex-1" aria-label="ซูม" @input="setZoom(Number(($event.target as HTMLInputElement).value))">
      <button type="button" class="rounded-lg border border-current/20 p-2 disabled:opacity-40" aria-label="ซูมเข้า" :disabled="state.zoom >= MAX_FRAME_ZOOM" @click="setZoom(state.zoom + 0.1)"><Plus class="size-4" /></button>
      <span class="w-10 text-right tabular-nums">{{ Math.round(state.zoom * 100) }}%</span>
      <button type="button" class="inline-flex items-center gap-1 rounded-lg border border-current/20 px-3 py-2" @click="reset"><RotateCcw class="size-4" />รีเซ็ต</button>
    </div>
    <div v-if="$slots.default" class="flex flex-wrap gap-2 pt-1"><slot /></div>
  </div>
</template>
