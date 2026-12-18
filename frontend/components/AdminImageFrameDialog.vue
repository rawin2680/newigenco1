<script setup lang="ts">
import { MAX_FRAME_ZOOM, MIN_FRAME_ZOOM, joinImageFrame, normalizeFrame, splitImageFrame, type ImageFrame } from '~/shared/imageFrame'
import { Minus, Move, Plus, RotateCcw, Trash2, X } from 'lucide-vue-next'

// หน้าต่างจัดตำแหน่งรูปในกรอบ (แนวเดียวกับหน้าต่างเลือกรูปโปรไฟล์ของ Facebook แต่กรอบเป็นสี่เหลี่ยมตามกรอบจริงบนเว็บ)
// รูปทั้งใบแสดงจาง ช่องสว่างคือส่วนที่จะขึ้นบนเว็บ เก็บค่าต่อท้ายลิงก์รูปตามเดิม (#pos=x,y,zoom[,c])
const props = withDefaults(defineProps<{
  open: boolean; modelValue: string; ratio: number; ratioLabel: string; frameName: string; where: string
  title?: string; confirmLabel?: string; busy?: boolean; defaultFit?: 'cover' | 'contain'; cancelLabel?: string; removeLabel?: string
}>(), { cancelLabel: 'ยกเลิก', defaultFit: 'cover', title: 'จัดตำแหน่งรูปในกรอบ', confirmLabel: 'ใช้รูปนี้' })
const emit = defineEmits<{ save: [url: string]; cancel: []; remove: [] }>()

const draft = ref('')
const stage = ref<HTMLElement>()
const size = ref({ w: 0, h: 0 })
const natural = ref({ width: 0, height: 0 })
const src = computed(() => splitImageFrame(draft.value).src)
const state = computed<ImageFrame>(() => splitImageFrame(draft.value).frame ?? normalizeFrame({ fit: props.defaultFit }))
const imgRatio = computed(() => natural.value.width && natural.value.height ? natural.value.width / natural.value.height : props.ratio)

watch(() => props.open, async (open) => {
  if (!open) return
  draft.value = props.modelValue
  await nextTick()
  stage.value?.focus()
}, { immediate: true })
watch(src, (url) => {
  natural.value = { width: 0, height: 0 }
  if (!import.meta.client || !url) return
  const probe = new Image()
  probe.onload = () => { if (src.value === url) natural.value = { width: probe.naturalWidth, height: probe.naturalHeight } }
  probe.src = url
}, { immediate: true })

let observer: ResizeObserver | undefined
watch(stage, (el) => {
  observer?.disconnect()
  if (!el) return
  observer = new ResizeObserver(([entry]) => { size.value = { w: entry?.contentRect.width || 0, h: entry?.contentRect.height || 0 } })
  observer.observe(el)
})
onBeforeUnmount(() => observer?.disconnect())

// ช่องสว่าง (พิกเซล) อยู่กลางพื้นที่ ล็อกสัดส่วนตามกรอบจริง
const win = computed(() => {
  const h = Math.min(size.value.h * 0.74, size.value.w * 0.86 / props.ratio)
  return { w: h * props.ratio, h }
})
const winStyle = computed(() => ({
  left: (size.value.w - win.value.w) / 2 + 'px', top: (size.value.h - win.value.h) / 2 + 'px', width: win.value.w + 'px', height: win.value.h + 'px'
}))
// ตำแหน่งรูปเป็นเปอร์เซ็นต์ของช่องสว่าง ใช้สูตรเดียวกับ FramedImage บนหน้าเว็บ
const layer = computed(() => {
  const z = state.value.zoom
  const pick = state.value.fit === 'contain' ? Math.min : Math.max
  const w = z * pick(1, imgRatio.value / props.ratio) * 100
  const h = z * pick(1, props.ratio / imgRatio.value) * 100
  return { w, h, style: { width: w + '%', height: h + '%', left: (100 - w) * state.value.x / 100 + '%', top: (100 - h) * state.value.y / 100 + '%' } }
})

const update = (next: Partial<ImageFrame>) => { draft.value = joinImageFrame(src.value, normalizeFrame({ ...state.value, ...next }), props.defaultFit) }
const setZoom = (zoom: number) => update({ zoom: Math.round(zoom * 100) / 100 })
const setFit = (fit: 'cover' | 'contain') => update({ fit, x: 50, y: 50, zoom: 1 })
const reset = () => { draft.value = src.value }

let drag: { id: number; px: number; py: number } | undefined
function down(event: PointerEvent) {
  if (!event.isPrimary || event.button !== 0) return
  drag = { id: event.pointerId, px: event.clientX, py: event.clientY }
  stage.value?.setPointerCapture(event.pointerId)
}
function nudge(dxPx: number, dyPx: number) {
  const tx = win.value.w * (100 - layer.value.w) / 100
  const ty = win.value.h * (100 - layer.value.h) / 100
  update({
    x: Math.abs(tx) > 1 ? state.value.x + dxPx / tx * 100 : state.value.x,
    y: Math.abs(ty) > 1 ? state.value.y + dyPx / ty * 100 : state.value.y
  })
}
function move(event: PointerEvent) {
  if (!drag || drag.id !== event.pointerId) return
  nudge(event.clientX - drag.px, event.clientY - drag.py)
  drag.px = event.clientX
  drag.py = event.clientY
}
const up = () => { drag = undefined }
const wheel = (event: WheelEvent) => setZoom(state.value.zoom - event.deltaY * 0.002)
function key(event: KeyboardEvent) {
  const step = event.shiftKey ? 24 : 8
  const map: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
  const delta = map[event.key]
  if (delta) { event.preventDefault(); nudge(delta[0], delta[1]) }
  else if (event.key === '+' || event.key === '=') setZoom(state.value.zoom + 0.1)
  else if (event.key === '-') setZoom(state.value.zoom - 0.1)
}
const close = () => { if (!props.busy) emit('cancel') }
</script>

<template>
  <Teleport v-if="open" to="body">
    <div class="fixed inset-0 z-[90] flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-4" @keydown.esc="close" @mousedown.self="close">
      <div role="dialog" aria-modal="true" :aria-label="title" class="flex max-h-[96svh] w-full max-w-xl flex-col overflow-hidden rounded-t-2xl bg-white text-[#0b1424] shadow-2xl sm:rounded-2xl dark:bg-[#061811] dark:text-white">
        <header class="relative flex items-center justify-center border-b border-current/10 px-14 py-3">
          <h2 class="text-base font-extrabold">{{ title }}</h2>
          <button type="button" class="absolute right-3 top-2.5 flex size-9 items-center justify-center rounded-full bg-black/5 hover:bg-black/10 dark:bg-white/10" aria-label="ปิด" :disabled="busy" @click="close"><X class="size-5" /></button>
        </header>
        <div class="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
          <p class="text-xs opacity-75"><b>{{ frameName }}</b> (สัดส่วน {{ ratioLabel }} ล็อกไว้) ช่องสว่างคือส่วนที่จะขึ้นจริง {{ where }} ส่วนจางคือส่วนที่ถูกตัดออก</p>
          <div ref="stage" tabindex="0" role="application" aria-label="พื้นที่จัดตำแหน่งรูป ใช้ปุ่มลูกศรเพื่อเลื่อน ปุ่มบวกลบเพื่อซูม"
            class="relative h-[min(52svh,380px)] touch-none cursor-grab select-none overflow-hidden rounded-xl bg-slate-100 outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 active:cursor-grabbing dark:bg-white/10"
            @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" @lostpointercapture="up" @wheel.prevent="wheel" @keydown="key">
            <div v-if="src && size.w" class="absolute" :style="winStyle">
              <img :src="src" alt="" draggable="false" class="pointer-events-none absolute max-w-none opacity-40" :style="layer.style">
              <div class="absolute inset-0 overflow-hidden bg-slate-100 shadow-[0_0_0_2px_#fff,0_8px_30px_rgba(0,0,0,.35)] dark:bg-[#0b1f17]">
                <img :src="src" alt="ตัวอย่างรูปในกรอบ" draggable="false" class="pointer-events-none absolute max-w-none" :style="layer.style">
              </div>
            </div>
            <span class="pointer-events-none absolute bottom-2 left-1/2 inline-flex max-w-[94%] -translate-x-1/2 items-center gap-1.5 rounded-lg bg-black/65 px-3 py-1.5 text-xs font-semibold text-white"><Move class="size-4 shrink-0" aria-hidden="true" />ลากหรือใช้ปุ่มลูกศรเพื่อปรับตำแหน่งรูปภาพ</span>
          </div>
          <div class="flex items-center gap-3 px-1">
            <button type="button" class="p-1 disabled:opacity-30" aria-label="ซูมออก" :disabled="state.zoom <= MIN_FRAME_ZOOM" @click="setZoom(state.zoom - 0.1)"><Minus class="size-5" /></button>
            <input type="range" :min="MIN_FRAME_ZOOM" :max="MAX_FRAME_ZOOM" step="0.01" :value="state.zoom" class="min-w-0 flex-1" aria-label="ซูม" @input="setZoom(Number(($event.target as HTMLInputElement).value))">
            <button type="button" class="p-1 disabled:opacity-30" aria-label="ซูมเข้า" :disabled="state.zoom >= MAX_FRAME_ZOOM" @click="setZoom(state.zoom + 0.1)"><Plus class="size-5" /></button>
          </div>
          <div class="flex flex-wrap justify-center gap-2 text-xs font-bold">
            <button type="button" class="rounded-lg px-3 py-2" :class="state.fit === 'contain' ? 'bg-emerald-500/20 ring-1 ring-emerald-600' : 'bg-black/5 dark:bg-white/10'" :aria-pressed="state.fit === 'contain'" @click="setFit('contain')">เห็นทั้งรูป</button>
            <button type="button" class="rounded-lg px-3 py-2" :class="state.fit === 'cover' ? 'bg-emerald-500/20 ring-1 ring-emerald-600' : 'bg-black/5 dark:bg-white/10'" :aria-pressed="state.fit === 'cover'" @click="setFit('cover')">เต็มกรอบ (ตัดส่วนเกิน)</button>
            <button type="button" class="inline-flex items-center gap-1 rounded-lg bg-black/5 px-3 py-2 dark:bg-white/10" @click="reset"><RotateCcw class="size-3.5" />รีเซ็ต</button>
            <slot name="extra" />
          </div>
        </div>
        <footer class="flex items-center justify-end gap-2 border-t border-current/10 px-4 py-3">
          <button v-if="removeLabel" type="button" class="mr-auto inline-flex items-center gap-1 rounded-lg px-3 py-2.5 text-sm font-bold text-red-600 hover:bg-red-500/10 disabled:opacity-50 dark:text-red-400" :disabled="busy" @click="emit('remove')"><Trash2 class="size-4" />{{ removeLabel }}</button>
          <button type="button" class="rounded-lg px-4 py-2.5 text-sm font-bold text-emerald-700 hover:bg-emerald-500/10 disabled:opacity-50 dark:text-emerald-300" :disabled="busy" @click="close">{{ cancelLabel }}</button>
          <button type="button" class="rounded-lg bg-[#00C864] px-5 py-2.5 text-sm font-bold text-[#022C22] hover:bg-[#00b359] disabled:opacity-60" :disabled="busy || !src" @click="emit('save', draft)">{{ busy ? 'กำลังอัปโหลด...' : confirmLabel }}</button>
        </footer>
      </div>
    </div>
  </Teleport>
</template>
