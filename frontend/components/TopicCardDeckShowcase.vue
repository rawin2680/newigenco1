<script setup lang="ts">
/**
 * แสดงหน้าหลักของหัวข้อเว็บไซต์ (/pages/<topic-slug>) ในรูปแบบ Card Deck 3 มิติ
 * พร้อมปุ่มสลับมุมมอง "แถบเลื่อน" และ "รวมทั้งหมด (N)" โดยดึงรายการย่อยจาก /api/topic-showcase/:slug
 */
import { ArrowRight, ChevronLeft, ChevronRight, Layers } from 'lucide-vue-next'
import { localizedPageContent, type ContentTranslation } from '~/shared/contentTranslations'
import type { NewsBlock } from '~/shared/newsBlocks'

export type TopicShowcaseItem = {
  slug: string
  href: string
  title: string
  desc: string
  image: string
  tag: string
  translations?: ContentTranslation[]
}

const props = defineProps<{
  title: string
  subtitle?: string
  eyebrow?: string
  items: TopicShowcaseItem[]
  blocks?: NewsBlock[]
}>()

const { t, tr } = useSiteText()
const { locale } = useLocale()
const NuxtLinkComp = resolveComponent('NuxtLink')

const localizedItems = computed(() =>
  (props.items || []).map((item) => {
    const loc = localizedPageContent(
      {
        title: item.title,
        desc: item.desc,
        tag: item.tag,
        translations: item.translations || []
      },
      locale.value
    )
    return {
      ...item,
      title: loc.title,
      desc: loc.desc,
      tag: loc.tag
    }
  })
)

const view = ref<'strip' | 'all'>('strip')
const accentColors = ['#00a854', '#0ea5e9', '#8b5cf6', '#2563eb', '#c2410c', '#be185d']

const pos = ref(0)
const dragging = ref(false)
const cardW = ref(230)
const count = computed(() => localizedItems.value.length)
const current = computed(() => Math.min(Math.max(0, Math.round(pos.value)), Math.max(0, count.value - 1)))
const selected = computed(() => localizedItems.value[current.value])
const clampPos = (v: number) => Math.min(Math.max(0, v), Math.max(0, count.value - 1))

watch(
  () => localizedItems.value.length,
  (len) => {
    pos.value = len <= 1 ? 0 : Math.min(2, Math.floor((len - 1) / 2))
  },
  { immediate: true }
)

const STEP = 0.34
const cardStyle = (i: number) => {
  const d = i - pos.value
  const ad = Math.abs(d)
  const R = cardW.value * 3.3
  const a = d * STEP
  const x = R * Math.sin(a)
  const z = R * (Math.cos(a) - 1)
  return {
    width: cardW.value + 'px',
    marginLeft: -cardW.value / 2 + 'px',
    transform: `translate3d(${x.toFixed(1)}px,0,${z.toFixed(1)}px) rotateY(${(-a * 180 / Math.PI).toFixed(2)}deg)`,
    opacity: ad > 3.6 ? 0 : Math.max(0.82, 1 - ad * 0.05),
    pointerEvents: ad > 3.6 ? 'none' : 'auto',
    zIndex: 100 - Math.round(ad * 10)
  } as Record<string, string | number>
}

let startX = 0
let startPos = 0
let moved = false
let stageEl: HTMLElement | null = null

const onDown = (e: PointerEvent) => {
  dragging.value = true
  moved = false
  startX = e.clientX
  startPos = pos.value
  stageEl = e.currentTarget as HTMLElement
}
const onMove = (e: PointerEvent) => {
  if (!dragging.value) return
  const dx = e.clientX - startX
  if (!moved && Math.abs(dx) > 6) {
    moved = true
    stageEl?.setPointerCapture?.(e.pointerId)
  }
  pos.value = clampPos(startPos - dx / (cardW.value * 1.05))
}
const onUp = () => {
  if (!dragging.value) return
  dragging.value = false
  pos.value = clampPos(Math.round(pos.value))
}
const go = (step: number) => {
  pos.value = clampPos(Math.round(pos.value) + step)
}
const onWheel = (e: WheelEvent) => {
  if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 8) {
    e.preventDefault()
    go(e.deltaX > 0 ? 1 : -1)
  }
}
const onCardClick = (e: Event) => {
  if (moved) e.preventDefault()
}
const onResize = () => {
  cardW.value = window.innerWidth < 640 ? 190 : window.innerWidth < 1024 ? 215 : 230
}

onMounted(() => {
  onResize()
  window.addEventListener('resize', onResize)
})
onBeforeUnmount(() => window.removeEventListener('resize', onResize))
</script>

<template>
  <div class="pl-page no-heading-bar relative flex min-h-screen flex-col overflow-x-clip bg-[#f6f8fb] text-[#0b1424]">
    <ProductParticleField accent="#00a854" />
    <AppHeader />

    <main class="pm-chapter relative z-10 flex-1">
      <!-- หัวข้อกลางหน้า -->
      <section class="mx-auto flex w-full max-w-[1100px] flex-col items-center px-5 pt-28 text-center sm:px-10">
        <p class="pl-eyebrow">{{ eyebrow || title }}</p>
        <h1 class="pl-topic-heading mt-4 font-display font-black tracking-tight">
          <FormattedText :text="title" />
        </h1>
        <p v-if="subtitle" class="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
          <FormattedText :text="subtitle" links />
        </p>

        <!-- สลับมุมมอง: แถบเลื่อน / รวมทั้งหมด -->
        <div v-if="count > 0" class="mt-8 flex justify-center">
          <div class="nl-switch" role="tablist" :aria-label="tr('มุมมองรายการ')">
            <button type="button" role="tab" :aria-selected="view === 'strip'" :class="{ 'nl-switch--on': view === 'strip' }" @click="view = 'strip'">{{ tr('แถบเลื่อน') }}</button>
            <button type="button" role="tab" :aria-selected="view === 'all'" :class="{ 'nl-switch--on': view === 'all' }" @click="view = 'all'">{{ tr('รวมทั้งหมด') }} ({{ count }})</button>
          </div>
        </div>
      </section>

      <!-- หน้ารวม: รายการทั้งหมดแบบกริด -->
      <section v-if="count > 0 && view === 'all'" class="mx-auto mt-10 grid w-full max-w-[1180px] gap-6 px-5 pb-28 sm:grid-cols-2 sm:px-10 lg:grid-cols-3">
        <NuxtLink
          v-for="(item, i) in localizedItems"
          :key="'all-' + item.slug"
          :to="item.href"
          class="nl-gcard group"
          :style="{ '--pm': accentColors[i % accentColors.length] }"
        >
          <div class="nl-gshot relative aspect-[16/10] overflow-hidden rounded-2xl">
            <FramedImage v-if="item.image" :src="item.image" :alt="item.title" img-class="transition-transform duration-500 group-hover:scale-105" />
            <Layers v-else class="absolute left-1/2 top-1/2 size-10 -translate-x-1/2 -translate-y-1/2 text-[var(--pm)]" />
          </div>
          <div class="mt-3 flex items-center justify-between gap-2">
            <span class="pl-num">{{ String(i + 1).padStart(2, '0') }}</span>
            <span class="pl-tag">{{ item.title }}</span>
          </div>
          <h2 class="mt-2 line-clamp-2 text-base font-extrabold leading-snug"><FormattedText :text="item.title" /></h2>
          <p v-if="item.desc" class="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600"><FormattedText :text="item.desc" /></p>
          <span class="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-extrabold text-[var(--pm)]">{{ t('details') || 'ดูรายละเอียด' }}<ArrowRight class="size-4" /></span>
        </NuxtLink>
      </section>

      <!-- แถบการ์ด 3D -->
      <section v-if="count > 0 && view === 'strip'" class="relative mt-8 select-none" aria-roledescription="carousel" :aria-label="title">
        <span v-if="count > 1" class="pl-note pl-note--r" aria-hidden="true">
          {{ tr('ลากเพื่อดูทุกรายการ') }}
          <svg viewBox="0 0 80 50" class="pl-arrow" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <path d="M4 6c26-8 52 4 62 30" />
            <path d="M56 32l11 6 3-12" />
          </svg>
        </span>

        <div
          class="pl-stage"
          :class="{ 'pl-stage--drag': dragging }"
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
            :is="item.href ? NuxtLinkComp : 'div'"
            v-for="(item, i) in localizedItems"
            :key="item.slug"
            :to="item.href || undefined"
            draggable="false"
            class="pl-card"
            :style="{ ...cardStyle(i), '--pm': accentColors[i % accentColors.length] }"
            @click="onCardClick"
          >
            <div class="pl-shot relative flex-1 overflow-hidden rounded-2xl">
              <FramedImage v-if="item.image" :src="item.image" :alt="item.title" />
              <Layers v-else class="absolute left-1/2 top-1/2 size-10 -translate-x-1/2 -translate-y-1/2 text-[var(--pm)]" />
            </div>
            <div class="mt-3 flex items-end justify-between gap-2">
              <span class="pl-num">{{ String(i + 1).padStart(2, '0') }}</span>
              <span class="pl-tag">{{ item.title }}</span>
            </div>
          </component>
        </div>

        <span class="pl-note pl-note--l" aria-hidden="true">{{ tr('แตะการ์ดเพื่อดูรายละเอียด') }}</span>
      </section>

      <!-- ชื่อรายการที่เลือก + ปุ่มลูกศร -->
      <section
        v-if="selected && view === 'strip'"
        class="mx-auto flex w-full max-w-[760px] flex-col items-center px-5 pb-28 pt-6 text-center"
        :style="{ '--pm': accentColors[current % accentColors.length] }"
      >
        <h2 class="text-2xl font-black tracking-tight sm:text-3xl">
          <FormattedText :text="selected.title" />
        </h2>
        <p v-if="selected.desc" class="mt-3 line-clamp-2 max-w-xl text-base leading-relaxed text-slate-600">
          <FormattedText :text="selected.desc" />
        </p>
        <div class="mt-7 flex items-center gap-4">
          <button type="button" class="pl-round" :disabled="current <= 0" :aria-label="tr('ก่อนหน้า')" @click="go(-1)">
            <ChevronLeft class="size-5" />
          </button>
          <NuxtLink v-if="selected.href" :to="selected.href" class="pl-cta">
            {{ t('details') || 'ดูรายละเอียด' }}<ArrowRight class="size-4" />
          </NuxtLink>
          <button type="button" class="pl-round" :disabled="current >= count - 1" :aria-label="tr('ถัดไป')" @click="go(1)">
            <ChevronRight class="size-5" />
          </button>
        </div>
        <p class="pl-mono mt-5 text-xs font-semibold tracking-widest text-slate-500">
          {{ String(current + 1).padStart(2, '0') }} / {{ String(count).padStart(2, '0') }}
        </p>
      </section>

      <!-- กรณีหัวข้อยังไม่มีรายการย่อย -->
      <section v-if="count === 0" class="mx-auto max-w-3xl px-5 pb-28 pt-10">
        <div v-if="blocks?.length" class="rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-sm sm:p-10">
          <AboutChapters :blocks="blocks" :label="title" layout="history" />
        </div>
        <div v-else class="rounded-3xl border border-dashed border-slate-300 bg-white/80 p-10 text-center text-sm text-slate-500">
          {{ tr('ยังไม่มีรายการย่อยในหัวข้อนี้') }}
        </div>
      </section>
    </main>

    <ContactFooter class="relative z-10" />
  </div>
</template>

<style scoped>
.pl-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  font-family: ui-monospace, Menlo, monospace;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: #00a854;
}
.pl-eyebrow::before,
.pl-eyebrow::after {
  content: '';
  width: 1.6rem;
  height: 2px;
  border-radius: 9999px;
  background: linear-gradient(90deg, transparent, #34d399);
}
.pl-eyebrow::after {
  transform: scaleX(-1);
}
.pl-topic-heading {
  font-size: clamp(2.4rem, 6.2vw, 5rem);
  line-height: 1.12;
  letter-spacing: -0.02em;
  color: #0b1424;
}
.pl-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  border-radius: 9999px;
  border: 1px solid rgb(15 23 42 / 0.12);
  background: rgb(255 255 255 / 0.85);
  padding: 0.55rem 1rem;
  font-size: 0.8125rem;
  font-weight: 700;
  color: #334155;
  transition: all 0.2s ease;
  cursor: pointer;
}
.pl-chip:hover {
  border-color: #059669;
  color: #047857;
}
.pl-chip--on {
  border-color: #047857;
  background: #047857;
  color: #ffffff;
  box-shadow: 0 8px 20px -8px rgb(4 120 87 / 0.55);
}
.pl-stage {
  position: relative;
  height: 360px;
  perspective: 1400px;
  transform-style: preserve-3d;
  cursor: grab;
  touch-action: pan-y;
}
.pl-stage--drag {
  cursor: grabbing;
}
.pl-card {
  position: absolute;
  left: 50%;
  top: 12px;
  display: flex;
  height: 320px;
  flex-direction: column;
  border-radius: 1.5rem;
  border: 1px solid rgb(15 23 42 / 0.08);
  background: #ffffff;
  padding: 0.85rem;
  box-shadow: 0 22px 44px -22px rgb(15 23 42 / 0.28);
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.28s ease;
  user-select: none;
}
.pl-shot {
  background: linear-gradient(145deg, color-mix(in srgb, var(--pm) 12%, #ffffff), #f1f5f9);
}
.pl-num {
  font-family: ui-monospace, Menlo, monospace;
  font-size: 1.75rem;
  font-weight: 900;
  line-height: 1;
  color: var(--pm);
}
.pl-tag {
  max-width: 65%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  border-radius: 9999px;
  border: 1px solid color-mix(in srgb, var(--pm) 28%, transparent);
  background: color-mix(in srgb, var(--pm) 8%, #ffffff);
  padding: 0.22rem 0.65rem;
  font-size: 0.7rem;
  font-weight: 700;
  color: #334155;
}
.pl-note {
  position: absolute;
  z-index: 120;
  display: none;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.75rem;
  font-weight: 700;
  color: #475569;
}
.pl-note--r {
  right: max(1.5rem, 8vw);
  top: -0.5rem;
}
.pl-note--l {
  left: max(1.5rem, 8vw);
  bottom: 0.25rem;
}
.pl-arrow {
  width: 3rem;
  height: 2rem;
}
@media (min-width: 1024px) {
  .pl-note {
    display: inline-flex;
  }
}
.pl-round {
  display: inline-flex;
  size: 2.75rem;
  width: 2.75rem;
  height: 2.75rem;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  border: 1px solid rgb(15 23 42 / 0.12);
  background: #ffffff;
  color: #0b1424;
  transition: all 0.2s ease;
  cursor: pointer;
}
.pl-round:hover:not(:disabled) {
  border-color: var(--pm);
  color: var(--pm);
}
.pl-round:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}
.pl-cta {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  border-radius: 9999px;
  background: linear-gradient(135deg, #00c864, #00a854);
  padding: 0.75rem 1.5rem;
  font-size: 0.875rem;
  font-weight: 800;
  color: #022c22;
  box-shadow: 0 12px 24px -10px rgb(0 168 84 / 0.45);
  transition: transform 0.2s ease, filter 0.2s ease;
}
.pl-cta:hover {
  filter: brightness(0.95);
  transform: translateY(-1px);
}
.nl-switch {
  display: inline-flex;
  gap: 0.25rem;
  border-radius: 9999px;
  border: 1px solid rgb(15 23 42 / 0.1);
  background: #fff;
  padding: 0.25rem;
}
.nl-switch button {
  background: transparent;
  border-radius: 9999px;
  padding: 0.5rem 1.2rem;
  font-size: 0.85rem;
  font-weight: 800;
  color: rgb(51 65 85);
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}
.nl-switch button:hover {
  color: #00a854;
}
.nl-switch .nl-switch--on,
.nl-switch .nl-switch--on:hover {
  background: #00a854;
  color: #fff;
}
.nl-gcard {
  display: flex;
  flex-direction: column;
  border-radius: 1.6rem;
  border: 1px solid rgb(15 23 42 / 0.08);
  background: rgb(255 255 255 / 0.96);
  padding: 0.8rem 0.8rem 1.2rem;
  box-shadow: 0 24px 50px -34px color-mix(in srgb, var(--pm) 70%, #0b1424);
  transition: transform 0.3s, box-shadow 0.3s;
}
.nl-gcard:hover {
  transform: translateY(-6px);
  box-shadow: 0 30px 60px -32px var(--pm);
}
.nl-gshot {
  background: linear-gradient(145deg, color-mix(in srgb, var(--pm) 12%, #ffffff), #f1f5f9);
  border: 1px solid rgb(15 23 42 / 0.06);
}
</style>
