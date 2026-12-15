<script setup lang="ts">
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { mergePublishedNews, newsPath, useNews } from '~/composables/useNews'
import { useStablePublishedData } from '~/composables/useStablePublishedData'
import { useStrapiContent } from '~/composables/useStrapiContent'

const { getNewsArticles } = useStrapiContent()
const { newsList } = useNews()
const published = await useStablePublishedData('published-news-index', getNewsArticles)
const strapiUrl = useRuntimeConfig().public.strapiUrl as string
const articles = computed(() => mergePublishedNews(published.value || [], newsList, strapiUrl, true))

const { t, categoryText } = useSiteText()
const { newsText } = useNewsText()
const route = useRoute()
const category = computed(() => typeof route.query.cat === 'string' ? route.query.cat : '')
const visibleArticles = computed(() => category.value
  ? articles.value.filter(article => article.category === category.value)
  : articles.value)

useHead(() => ({
  title: t('allNews') + ' | IGENCO',
  meta: [
    { name: 'description', content: t('allNews') + ' | IGENCO' }
  ]
}))

// ---- แถบการ์ดข่าว 3D เลื่อนได้ (ทรงกระบอก) เหมือนหน้ารวมผลิตภัณฑ์ ----
const palette = ['#00a854', '#2563eb', '#6d28d9', '#c2410c', '#0e7490', '#be185d', '#854d0e']
const accentOf = (i: number) => palette[i % palette.length]!
const view = ref<'strip' | 'all'>(route.query.view === 'all' ? 'all' : 'strip')
const pos = ref(Math.min(2, Math.max(0, visibleArticles.value.length - 1)))
const dragging = ref(false)
const cardW = ref(300)
const count = computed(() => visibleArticles.value.length)
const current = computed(() => Math.min(Math.max(0, Math.round(pos.value)), Math.max(0, count.value - 1)))
const selected = computed(() => visibleArticles.value[current.value])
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
const onDown = (e: PointerEvent) => {
  dragging.value = true; moved = false; startX = e.clientX; startPos = pos.value
  ;(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId)
}
const onMove = (e: PointerEvent) => {
  if (!dragging.value) return
  const dx = e.clientX - startX
  if (Math.abs(dx) > 6) moved = true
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
  if (moved || i !== current.value) { e.preventDefault(); if (!moved) pos.value = i }
}
const onResize = () => { cardW.value = window.innerWidth < 640 ? 236 : window.innerWidth < 1024 ? 270 : 300 }
onMounted(() => { onResize(); window.addEventListener('resize', onResize) })
onBeforeUnmount(() => window.removeEventListener('resize', onResize))
</script>

<template>
  <div class="nl-page no-heading-bar relative flex min-h-screen flex-col overflow-x-clip bg-[#f6f8fb] text-[#0b1424]">
    <ProductParticleField accent="#00a854" />
    <AppHeader />

    <main class="pm-chapter relative z-10 flex-1">
      <!-- หัวข้อกลางหน้า -->
      <section class="mx-auto flex w-full max-w-[1100px] flex-col items-center px-5 pt-28 text-center sm:px-10">
        <span class="nl-pill">{{ count }} {{ t('news') }}</span>
        <p class="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-[#00a854]">{{ t('news') }}</p>
        <h1 class="mt-3 text-[clamp(2.4rem,6.6vw,5.6rem)] font-black leading-[1.02] tracking-tighter">{{ t('allNews') }}</h1>
        <div v-if="category" class="mt-6 flex flex-wrap items-center justify-center gap-3">
          <span class="nl-pill">{{ categoryText(category) }}</span>
          <NuxtLink to="/news" class="text-sm font-semibold text-[#00a854] underline">{{ t('allNews') }}</NuxtLink>
        </div>
      </section>

      <!-- สลับมุมมอง: แถบเลื่อน / รวมทั้งหมด -->
      <div v-if="visibleArticles.length" class="mt-8 flex justify-center">
        <div class="nl-switch" role="tablist" aria-label="มุมมองข่าว">
          <button type="button" role="tab" :aria-selected="view === 'strip'" :class="{ 'nl-switch--on': view === 'strip' }" @click="view = 'strip'">แถบเลื่อน</button>
          <button type="button" role="tab" :aria-selected="view === 'all'" :class="{ 'nl-switch--on': view === 'all' }" @click="view = 'all'">รวมทั้งหมด ({{ count }})</button>
        </div>
      </div>

      <!-- หน้ารวม: ข่าวทั้งหมดแบบกริด -->
      <section v-if="visibleArticles.length && view === 'all'" class="mx-auto mt-10 grid w-full max-w-[1180px] gap-6 px-5 pb-28 sm:grid-cols-2 sm:px-10 lg:grid-cols-3">
        <NuxtLink v-for="(article, i) in visibleArticles" :key="'all-' + newsPath(article)" :to="newsPath(article)" class="nl-gcard group" :style="{ '--pm': accentOf(i) }">
          <div class="nl-gshot relative aspect-[16/10] overflow-hidden rounded-2xl">
            <img v-if="article.image" :src="article.image" alt="" loading="lazy" class="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105">
          </div>
          <div class="mt-3 flex items-center justify-between gap-2">
            <span class="nl-num">{{ String(i + 1).padStart(2, '0') }}</span>
            <span class="nl-tag">{{ newsText(article).date }}</span>
          </div>
          <p class="nl-mono mt-2 text-[11px] font-bold tracking-widest text-slate-500">{{ categoryText(article.category) }}</p>
          <h2 class="mt-1 line-clamp-2 text-base font-extrabold leading-snug"><FormattedText :text="newsText(article).title" /></h2>
          <p v-if="article.summary" class="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600"><FormattedText :text="newsText(article).summary" /></p>
          <span class="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-extrabold text-[var(--pm)]">{{ t('details') }}<ArrowRight class="size-4" /></span>
        </NuxtLink>
      </section>

      <!-- แถบการ์ดข่าวเลื่อนได้ -->
      <section v-if="visibleArticles.length && view === 'strip'" class="relative mt-10 select-none" aria-roledescription="carousel" :aria-label="t('allNews')">
        <span class="nl-note nl-note--r" aria-hidden="true">ลากเพื่อดูข่าวทั้งหมด
          <svg viewBox="0 0 80 50" class="nl-arrow" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6c26-8 52 4 62 30" /><path d="M56 32l11 6 3-12" /></svg>
        </span>
        <div
          class="nl-stage"
          :class="{ 'nl-stage--drag': dragging }"
          @pointerdown="onDown"
          @pointermove="onMove"
          @pointerup="onUp"
          @pointercancel="onUp"
          @wheel="onWheel"
          @keydown.left.prevent="go(-1)"
          @keydown.right.prevent="go(1)"
          tabindex="0"
        >
          <NuxtLink
            v-for="(article, i) in visibleArticles"
            :key="newsPath(article)"
            :to="newsPath(article)"
            draggable="false"
            class="nl-card"
            :style="{ ...cardStyle(i), '--pm': accentOf(i) }"
            @click="onCardClick($event, i)"
          >
            <div class="nl-shot relative overflow-hidden rounded-2xl">
              <img v-if="article.image" :src="article.image" alt="" draggable="false" class="absolute inset-0 h-full w-full object-cover" loading="lazy">
            </div>
            <div class="mt-3 flex items-center justify-between gap-2">
              <span class="nl-num">{{ String(i + 1).padStart(2, '0') }}</span>
              <span class="nl-tag">{{ newsText(article).date }}</span>
            </div>
            <h2 class="mt-2 line-clamp-3 text-[0.95rem] font-extrabold leading-snug"><FormattedText :text="newsText(article).title" /></h2>
          </NuxtLink>
        </div>
        <span class="nl-note nl-note--l" aria-hidden="true">แตะการ์ดเพื่ออ่านข่าว</span>
      </section>
      <p v-else class="mt-16 text-center text-sm text-slate-600">{{ t(category ? 'noNewsInCategory' : 'noNews') }}</p>

      <!-- ข่าวที่เลือก + ปุ่มกลม -->
      <section v-if="selected && view === 'strip'" class="mx-auto flex w-full max-w-[760px] flex-col items-center px-5 pb-28 pt-8 text-center" :style="{ '--pm': accentOf(current) }">
        <p class="nl-mono text-xs font-bold tracking-widest text-slate-500">{{ categoryText(selected.category) }} · {{ newsText(selected).date }}</p>
        <h2 class="mt-3 text-2xl font-black tracking-tight sm:text-3xl"><FormattedText :text="newsText(selected).title" /></h2>
        <p v-if="selected.summary" class="mt-3 line-clamp-3 max-w-xl text-base leading-relaxed text-slate-600"><FormattedText :text="newsText(selected).summary" /></p>
        <div class="mt-7 flex items-center gap-4">
          <button type="button" class="nl-round" :disabled="current <= 0" aria-label="ก่อนหน้า" @click="go(-1)"><ChevronLeft class="size-5" /></button>
          <NuxtLink :to="newsPath(selected)" class="nl-cta">{{ t('details') }}<ArrowRight class="size-4" /></NuxtLink>
          <button type="button" class="nl-round" :disabled="current >= count - 1" aria-label="ถัดไป" @click="go(1)"><ChevronRight class="size-5" /></button>
        </div>
        <p class="nl-mono mt-5 text-xs font-semibold tracking-widest text-slate-500">{{ String(current + 1).padStart(2, '0') }} / {{ String(count).padStart(2, '0') }}</p>
      </section>
    </main>

    <ContactFooter class="relative z-10" />
  </div>
</template>

<style>
.nl-pill { border-radius: 9999px; border: 1px solid rgb(15 23 42 / .08); background: color-mix(in srgb, #00c864 14%, white); padding: .4rem 1rem; font-size: .8rem; font-weight: 700; color: #05663f; }
.nl-stage { position: relative; height: clamp(340px, 31vw, 400px); perspective: 1500px; cursor: grab; touch-action: pan-y; outline: none; }
.nl-stage--drag { cursor: grabbing; }
.nl-card { position: absolute; left: 50%; top: 0; display: flex; height: 100%; flex-direction: column; border-radius: 1.6rem; border: 1px solid rgb(15 23 42 / .08); background: rgb(255 255 255 / .96); padding: .8rem .8rem 1rem; box-shadow: 0 24px 50px -30px color-mix(in srgb, var(--pm) 70%, #0b1424); transition: transform .6s cubic-bezier(.2, .8, .2, 1), opacity .5s; will-change: transform; -webkit-user-drag: none; user-select: none; }
.nl-stage--drag .nl-card { transition: none; }
.nl-shot { flex: 1 1 0; min-height: 0; background: #e2e8f0; border: 1px solid rgb(15 23 42 / .06); }
.nl-num { font-size: 2.2rem; font-weight: 900; line-height: .9; letter-spacing: -.04em; color: var(--pm); font-variant-numeric: tabular-nums; }
.nl-tag { max-width: 70%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; border-radius: 9999px; border: 1px solid color-mix(in srgb, var(--pm) 30%, transparent); background: color-mix(in srgb, var(--pm) 8%, white); padding: .25rem .65rem; font-size: .68rem; font-weight: 800; color: var(--pm); }
.nl-round { display: grid; width: 3rem; height: 3rem; place-items: center; border-radius: 9999px; border: 1px solid rgb(15 23 42 / .1); background: #fff; color: #0b1424; cursor: pointer; transition: border-color .2s, color .2s, transform .2s; }
.nl-round:hover:not(:disabled) { border-color: #00a854; color: #00a854; transform: translateY(-2px); }
.nl-round:disabled { opacity: .3; cursor: not-allowed; }
.nl-cta { display: inline-flex; align-items: center; gap: .5rem; border-radius: 9999px; padding: .9rem 1.8rem; font-weight: 800; color: #fff; background: linear-gradient(135deg, var(--pm), color-mix(in srgb, var(--pm) 50%, #00c864)); box-shadow: 0 14px 40px -12px var(--pm), inset 0 1px 0 rgb(255 255 255 / .25); transition: transform .25s; }
.nl-cta:hover { transform: translateY(-3px) scale(1.03); }
.nl-switch { display: inline-flex; gap: .25rem; border-radius: 9999px; border: 1px solid rgb(15 23 42 / .1); background: #fff; padding: .25rem; }
.nl-switch button { border-radius: 9999px; padding: .5rem 1.2rem; font-size: .85rem; font-weight: 800; color: rgb(51 65 85); cursor: pointer; transition: background .2s, color .2s; }
.nl-switch button:hover { color: #00a854; }
.nl-switch .nl-switch--on, .nl-switch .nl-switch--on:hover { background: #00a854; color: #fff; }
.nl-gcard { display: flex; flex-direction: column; border-radius: 1.6rem; border: 1px solid rgb(15 23 42 / .08); background: rgb(255 255 255 / .96); padding: .8rem .8rem 1.2rem; box-shadow: 0 24px 50px -34px color-mix(in srgb, var(--pm) 70%, #0b1424); transition: transform .3s, box-shadow .3s; }
.nl-gcard:hover { transform: translateY(-6px); box-shadow: 0 30px 60px -32px var(--pm); }
.nl-gshot { background: #e2e8f0; border: 1px solid rgb(15 23 42 / .06); }
.nl-mono { font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; }
.nl-note { position: absolute; z-index: 30; font-family: 'Bradley Hand', 'Segoe Script', 'Comic Sans MS', cursive; font-size: 1.05rem; font-weight: 700; color: #334155; transform: rotate(-6deg); pointer-events: none; }
.nl-note--r { right: 6%; top: -2.6rem; }
.nl-note--l { left: 8%; bottom: -1.2rem; transform: rotate(5deg); }
.nl-arrow { display: block; width: 3.2rem; margin: .2rem 0 0 auto; }
@media (max-width: 1499px) { .nl-note { display: none; } }
</style>
