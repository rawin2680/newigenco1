<script setup lang="ts">
const { tr } = useSiteText()
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-vue-next'

// แถบการ์ด 3D ทรงกระบอก ลาก/เลื่อน/กดลูกศรได้ ใช้ซ้ำหลายหน้า (หน้าแรก เกี่ยวกับเรา)
export type StripItem = {
  key: string
  title: string
  to?: string
  tag?: string
  image?: string
  fit?: 'cover' | 'contain'
  value?: string
  icon?: any
  desc?: string
  accent?: string
}
const props = withDefaults(defineProps<{ items: StripItem[]; label?: string; detail?: boolean; cta?: string; height?: number }>(), { detail: true, cta: 'ดูรายละเอียด', height: 340 })

const palette = ['#00a854', '#2563eb', '#6d28d9', '#c2410c', '#0e7490', '#be185d', '#854d0e']
const accentOf = (i: number) => props.items[i]?.accent || palette[i % palette.length]!
const NuxtLinkComp = resolveComponent('NuxtLink')
const pos = ref(Math.min(2, Math.max(0, Math.floor((props.items.length - 1) / 2))))
const dragging = ref(false)
const cardW = ref(290)
const count = computed(() => props.items.length)
const current = computed(() => Math.min(Math.max(0, Math.round(pos.value)), Math.max(0, count.value - 1)))
const selected = computed(() => props.items[current.value])
const clampPos = (v: number) => Math.min(Math.max(0, v), Math.max(0, count.value - 1))
const STEP = 0.3
const cardStyle = (i: number) => {
  const d = i - pos.value
  const ad = Math.abs(d)
  const R = cardW.value * 3.6
  const a = d * STEP
  return {
    width: cardW.value + 'px',
    marginLeft: -cardW.value / 2 + 'px',
    transform: `translate3d(${(R * Math.sin(a)).toFixed(1)}px,0,${(R * (Math.cos(a) - 1)).toFixed(1)}px) rotateY(${(-a * 180 / Math.PI).toFixed(2)}deg)`,
    opacity: ad > 3.6 ? 0 : Math.max(0.25, 1 - ad * 0.17),
    pointerEvents: ad > 3.6 ? 'none' : 'auto',
    zIndex: 100 - Math.round(ad * 10)
  } as Record<string, string | number>
}
let startX = 0
let startPos = 0
let moved = false
let stageEl: HTMLElement | null = null
const onDown = (e: PointerEvent) => {
  dragging.value = true; moved = false; startX = e.clientX; startPos = pos.value
  stageEl = e.currentTarget as HTMLElement
}
const onMove = (e: PointerEvent) => {
  if (!dragging.value) return
  const dx = e.clientX - startX
  if (!moved && Math.abs(dx) > 6) { moved = true; stageEl?.setPointerCapture?.(e.pointerId) } // จับ pointer เมื่อลากจริงเท่านั้น เพื่อให้คลิกการ์ดเปิดลิงก์ได้
  pos.value = clampPos(startPos - dx / (cardW.value * 1.05))
}
const onUp = () => {
  if (!dragging.value) return
  dragging.value = false
  pos.value = clampPos(Math.round(pos.value))
}
const go = (step: number) => { pos.value = clampPos(Math.round(pos.value) + step) }
const onWheel = (e: WheelEvent) => {
  if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 8) { e.preventDefault(); go(e.deltaX > 0 ? 1 : -1) }
}
const onCardClick = (e: Event, i: number) => {
  // ลากแล้วปล่อยไม่ให้เปิดหน้า นอกนั้นกดการ์ดไหนก็เข้าหน้าสินค้านั้นเลย
  if (moved) e.preventDefault()
}
const onResize = () => { cardW.value = window.innerWidth < 640 ? 236 : window.innerWidth < 1024 ? 268 : 290 }
onMounted(() => { onResize(); window.addEventListener('resize', onResize) })
onBeforeUnmount(() => window.removeEventListener('resize', onResize))
</script>

<template>
  <div class="cs-root select-none" aria-roledescription="carousel" :aria-label="tr(label)">
    <div
      class="cs-stage"
      :class="{ 'cs-stage--drag': dragging }"
      :style="{ height: height + 'px' }"
      tabindex="0"
      @pointerdown="onDown"
      @pointermove="onMove"
      @pointerup="onUp"
      @pointercancel="onUp"
      @wheel="onWheel"
      @keydown.left.prevent="go(-1)"
      @keydown.right.prevent="go(1)"
    >
      <component
        :is="item.to ? NuxtLinkComp : 'div'"
        v-for="(item, i) in items"
        :key="item.key"
        v-bind="item.to ? { to: item.to, draggable: 'false' } : {}"
        class="cs-card"
        :style="{ ...cardStyle(i), '--pm': accentOf(i) }"
        @click="onCardClick($event, i)"
      >
        <div class="cs-shot relative overflow-hidden rounded-2xl">
          <img v-if="item.image" :src="item.image" alt="" draggable="false" loading="lazy" class="absolute inset-0 h-full w-full" :class="item.fit === 'contain' ? 'object-contain p-5' : 'object-cover'">
          <div v-else class="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center">
            <span v-if="item.icon" class="cs-ico"><component :is="item.icon" class="size-7" /></span>
            <span v-if="item.value" class="cs-val">{{ tr(item.value) }}</span>
          </div>
        </div>
        <div class="mt-3 flex items-center justify-between gap-2">
          <span class="cs-num">{{ String(i + 1).padStart(2, '0') }}</span>
          <span v-if="item.tag" class="cs-tag">{{ tr(item.tag) }}</span>
        </div>
        <h3 class="mt-2 line-clamp-2 text-[0.95rem] font-extrabold leading-snug"><FormattedText :text="tr(item.title)" /></h3>
        <p v-if="item.desc" class="mt-1 line-clamp-2 text-xs leading-snug text-slate-500"><FormattedText :text="tr(item.desc)" /></p>
      </component>
    </div>

    <div v-if="detail && selected" class="mx-auto flex w-full max-w-[760px] flex-col items-center px-5 pt-8 text-center" :style="{ '--pm': accentOf(current) }">
      <h3 class="text-xl font-black tracking-tight sm:text-2xl"><FormattedText :text="tr(selected.title)" /></h3>
      <p v-if="selected.desc" class="mt-3 line-clamp-4 max-w-xl text-base leading-relaxed text-slate-600"><FormattedText :text="tr(selected.desc)" /></p>
      <div class="mt-6 flex items-center gap-4">
        <button type="button" class="cs-round" :disabled="current <= 0" :aria-label="tr('ก่อนหน้า')" @click="go(-1)"><ChevronLeft class="size-5" /></button>
        <NuxtLink v-if="selected.to" :to="selected.to" class="cs-cta">{{ tr(cta) }}<ArrowRight class="size-4" /></NuxtLink>
        <span v-else class="cs-mono text-xs font-semibold tracking-widest text-slate-500">{{ String(current + 1).padStart(2, '0') }} / {{ String(count).padStart(2, '0') }}</span>
        <button type="button" class="cs-round" :disabled="current >= count - 1" :aria-label="tr('ถัดไป')" @click="go(1)"><ChevronRight class="size-5" /></button>
      </div>
    </div>
    <div v-else-if="!detail && count > 1" class="mt-6 flex items-center justify-center gap-4">
      <button type="button" class="cs-round" :disabled="current <= 0" :aria-label="tr('ก่อนหน้า')" @click="go(-1)"><ChevronLeft class="size-5" /></button>
      <span class="cs-mono text-xs font-semibold tracking-widest text-slate-500">{{ String(current + 1).padStart(2, '0') }} / {{ String(count).padStart(2, '0') }}</span>
      <button type="button" class="cs-round" :disabled="current >= count - 1" :aria-label="tr('ถัดไป')" @click="go(1)"><ChevronRight class="size-5" /></button>
    </div>
  </div>
</template>

<style>
.cs-root { color: #0b1424; }
.cs-stage { position: relative; perspective: 1500px; cursor: grab; touch-action: pan-y; outline: none; }
.cs-stage--drag { cursor: grabbing; }
.cs-card { position: absolute; left: 50%; top: 0; display: flex; height: 100%; flex-direction: column; border-radius: 1.6rem; border: 1px solid rgb(15 23 42 / .08); background: rgb(255 255 255 / .97); padding: .8rem .8rem 1rem; box-shadow: 0 24px 50px -30px color-mix(in srgb, var(--pm) 70%, #0b1424); transition: transform .6s cubic-bezier(.2, .8, .2, 1), opacity .5s; will-change: transform; -webkit-user-drag: none; user-select: none; }
.cs-stage--drag .cs-card { transition: none; }
.cs-shot { flex: 1 1 0; min-height: 0; background-color: color-mix(in srgb, var(--pm) 7%, #f8fafc); background-image: radial-gradient(rgb(15 23 42 / .08) 1px, transparent 1px); background-size: 16px 16px; border: 1px solid rgb(15 23 42 / .06); }
.cs-ico { display: grid; width: 3.6rem; height: 3.6rem; place-items: center; border-radius: 1.1rem; background: color-mix(in srgb, var(--pm) 14%, white); color: var(--pm); border: 1px solid color-mix(in srgb, var(--pm) 30%, transparent); }
.cs-val { font-size: 1.5rem; font-weight: 900; line-height: 1.1; letter-spacing: -.02em; color: var(--pm); }
.cs-num { font-size: 2.2rem; font-weight: 900; line-height: .9; letter-spacing: -.04em; color: var(--pm); font-variant-numeric: tabular-nums; }
.cs-tag { max-width: 70%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; border-radius: 9999px; border: 1px solid color-mix(in srgb, var(--pm) 30%, transparent); background: color-mix(in srgb, var(--pm) 10%, white); padding: .25rem .7rem; font-size: .72rem; font-weight: 800; color: var(--pm); }
.cs-round { display: grid; width: 3rem; height: 3rem; place-items: center; border-radius: 9999px; border: 1px solid rgb(15 23 42 / .1); background: #fff; color: #0b1424; cursor: pointer; transition: border-color .2s, color .2s, transform .2s; }
.cs-round:hover:not(:disabled) { border-color: #00a854; color: #00a854; transform: translateY(-2px); }
.cs-round:disabled { opacity: .3; cursor: not-allowed; }
.cs-cta { display: inline-flex; align-items: center; gap: .5rem; border-radius: 9999px; padding: .9rem 1.8rem; font-weight: 800; color: #fff; background: linear-gradient(135deg, var(--pm), color-mix(in srgb, var(--pm) 55%, #00c864)); box-shadow: 0 16px 36px -16px var(--pm); transition: transform .25s; }
.cs-cta:hover { transform: translateY(-3px) scale(1.03); }
.cs-mono { font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; }
</style>
