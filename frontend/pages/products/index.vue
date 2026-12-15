<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ArrowRight, ChevronLeft, ChevronRight, Box, Cpu, LayoutGrid, Code2, ShoppingBag, Layers } from 'lucide-vue-next'
import { useStrapiContent } from '~/composables/useStrapiContent'
import { useStablePublishedData } from '~/composables/useStablePublishedData'
import { productCardFormatting, productPath } from '~/shared/productBlocks'
import { isPathPublished, mergeNavbarConfig } from '~/shared/navbarConfig'
import { useLiveRefresh } from '~/composables/useLiveRefresh'

const { t, categoryText } = useSiteText()
const productText = useProductText()

useHead(() => ({
  title: t('allProducts') + ' | IGENCO',
  meta: [
    { name: 'description', content: t('allProducts') + ' | IGENCO' }
  ]
}))

const route = useRoute()
const { getProducts } = useStrapiContent()
const publishedProducts = await useStablePublishedData('all-products-page', getProducts)
const requestFetch = useRequestFetch()
const { data: fetchedNavbar, refresh: refreshNavbar } = await useAsyncData('all-products-navbar', () =>
  requestFetch<{ data: unknown }>('/api/navbar-config')
)
const navbarConfig = computed(() => mergeNavbarConfig(fetchedNavbar.value?.data))
useLiveRefresh(async () => { await refreshNavbar() })

const accents: Record<string, string> = {
  'regist-ai': '#6d28d9', 'hr-ai': '#15803d', igenq: '#2563eb', 'i-finsoft': '#b91c1c', 'i-smartsoft': '#854d0e',
  'i-smartflow': '#4b5563', 'software-ondemand': '#0e7490', 'outsource-service': '#4338ca',
  'imme-application': '#c2410c', 'i-realestate': '#0f766e', ipos: '#be185d'
}

const allProducts = computed(() => {
  const list = (publishedProducts.value || []).filter(sp => {
    const p = productPath(sp)
    return !p || isPathPublished(navbarConfig.value.items, p)
  })
  return list.map((sp, idx) => {
    const link = productPath(sp) || ''
    const theme = { accent: accents[link.split('/').pop() || ''] || '#00A854', glow: '' }
    return {
      id: sp.id || (2000 + idx),
      title: sp.name,
      translations: sp.translations,
      category: sp.category || 'Enterprise Software',
      desc: sp.shortDesc || '',
      cardFormat: productCardFormatting(sp.blocks),
      badge: sp.badge || 'ENTERPRISE GRADE',
      image: sp.image,
      link,
      accentColor: theme.accent,
      glowColor: theme.glow
    }
  })
})

const defaultCats = ['ทั้งหมด', 'Enterprise Software', 'Service Development', 'E-Commerce']
const categories = computed(() => {
  const extra = new Set(
    allProducts.value.map(p => p.category).filter(c => c && !defaultCats.includes(c))
  )
  return [...defaultCats, ...extra]
})

const initialCat = typeof route.query.cat === 'string' && route.query.cat ? route.query.cat : 'ทั้งหมด'
const activeCategory = ref(initialCat)

const categoryCounts = computed(() => {
  const counts: Record<string, number> = { 'ทั้งหมด': allProducts.value.length }
  for (const item of allProducts.value) {
    counts[item.category] = (counts[item.category] || 0) + 1
  }
  return counts
})

const filteredProducts = computed(() =>
  activeCategory.value === 'ทั้งหมด'
    ? allProducts.value
    : allProducts.value.filter(p => p.category === activeCategory.value)
)

const categoryIcon = (cat: string) => {
  if (cat === 'ทั้งหมด') return LayoutGrid
  if (cat === 'Enterprise Software') return Box
  if (cat === 'Service Development') return Code2
  if (cat === 'E-Commerce') return ShoppingBag
  return Layers
}

// ---- แถบการ์ด 3D เลื่อนได้ (ทรงกระบอก) ----
const NuxtLinkComp = resolveComponent('NuxtLink')
const pos = ref(2)
const dragging = ref(false)
const cardW = ref(230)
const count = computed(() => filteredProducts.value.length)
const current = computed(() => Math.min(Math.max(0, Math.round(pos.value)), Math.max(0, count.value - 1)))
const selected = computed(() => filteredProducts.value[current.value])
const clampPos = (v: number) => Math.min(Math.max(0, v), Math.max(0, count.value - 1))
watch(activeCategory, () => { pos.value = Math.min(2, Math.max(0, filteredProducts.value.length - 1)) })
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
const onResize = () => { cardW.value = window.innerWidth < 640 ? 190 : window.innerWidth < 1024 ? 215 : 230 }
onMounted(() => { onResize(); window.addEventListener('resize', onResize) })
onBeforeUnmount(() => window.removeEventListener('resize', onResize))
</script>

<template>
  <div class="pl-page no-heading-bar relative flex min-h-screen flex-col overflow-x-clip bg-[#f6f8fb] text-[#0b1424]">
    <ProductParticleField accent="#00a854" />
    <AppHeader />

    <main class="pm-chapter relative z-10 flex-1">
      <!-- หัวข้อกลางหน้า -->
      <section class="mx-auto flex w-full max-w-[1100px] flex-col items-center px-5 pt-28 text-center sm:px-10">
        <p class="pl-eyebrow">{{ t('catalogEyebrow') }}</p>
        <SectionHeading as="h1" unified align="center" size="xl" eyebrow="" :title-prefix="t('allProductsPrefix')" :title-highlight="t('allProductsHighlight')" title-separator="" class="pl-title mt-4" />

        <div class="mt-8 flex flex-wrap items-center justify-center gap-2.5">
          <button v-for="cat in categories" :key="cat" type="button" class="pl-chip" :class="{ 'pl-chip--on': activeCategory === cat }" @click="activeCategory = cat">
            <component :is="categoryIcon(cat)" class="size-4 shrink-0" />
            <span>{{ categoryText(cat) }}</span>
          </button>
        </div>
      </section>

      <!-- แถบการ์ดเลื่อนได้ -->
      <section class="relative mt-8 select-none" aria-roledescription="carousel" :aria-label="t('allProducts')">
        <span class="pl-note pl-note--r" aria-hidden="true">ลากเพื่อดูทุกระบบ
          <svg viewBox="0 0 80 50" class="pl-arrow" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6c26-8 52 4 62 30" /><path d="M56 32l11 6 3-12" /></svg>
        </span>
        <div
          class="pl-stage"
          :class="{ 'pl-stage--drag': dragging }"
          @pointerdown="onDown"
          @pointermove="onMove"
          @pointerup="onUp"
          @pointercancel="onUp"
          @wheel="onWheel"
          @keydown.left.prevent="go(-1)"
          @keydown.right.prevent="go(1)"
          tabindex="0"
        >
          <component
            :is="product.link ? NuxtLinkComp : 'div'"
            v-for="(product, i) in filteredProducts"
            :key="product.link || product.title"
            :to="product.link || undefined"
            draggable="false"
            class="pl-card"
            :style="{ ...cardStyle(i), '--pm': product.accentColor }"
            @click="onCardClick($event, i)"
          >
            <div class="pl-shot relative flex-1 overflow-hidden rounded-2xl">
              <img v-if="product.image" :src="product.image" :alt="product.title" draggable="false" loading="lazy"
                class="absolute inset-0 h-full w-full object-cover object-center">
              <Cpu v-else class="absolute left-1/2 top-1/2 size-10 -translate-x-1/2 -translate-y-1/2 text-[var(--pm)]" />
            </div>
            <div class="mt-3 flex items-end justify-between gap-2">
              <span class="pl-num">{{ String(i + 1).padStart(2, '0') }}</span>
              <span class="pl-tag">{{ categoryText(product.category) }}</span>
            </div>
          </component>
        </div>
        <span class="pl-note pl-note--l" aria-hidden="true">แตะการ์ดเพื่อดูรายละเอียด</span>
      </section>

      <!-- ชื่อสินค้าที่เลือก + ปุ่มกลม -->
      <section v-if="selected" class="mx-auto flex w-full max-w-[760px] flex-col items-center px-5 pb-28 pt-6 text-center" :style="{ '--pm': selected.accentColor }">
        <h2 class="text-2xl font-black tracking-tight sm:text-3xl" :class="{ 'w-full': selected.cardFormat.title?.alignment }" :style="{ textAlign: selected.cardFormat.title?.alignment }"><FormattedText :text="productText(selected).title" /></h2>
        <p class="mt-3 line-clamp-2 max-w-xl text-base leading-relaxed text-slate-600" :class="{ 'w-full': selected.cardFormat.description?.alignment }" :style="{ textAlign: selected.cardFormat.description?.alignment }"><FormattedText :text="productText(selected).desc" /></p>
        <div class="mt-7 flex items-center gap-4">
          <button type="button" class="pl-round" :disabled="current <= 0" aria-label="ก่อนหน้า" @click="go(-1)"><ChevronLeft class="size-5" /></button>
          <NuxtLink v-if="selected.link" :to="selected.link" class="pl-cta">{{ t('details') }}<ArrowRight class="size-4" /></NuxtLink>
          <button type="button" class="pl-round" :disabled="current >= count - 1" aria-label="ถัดไป" @click="go(1)"><ChevronRight class="size-5" /></button>
        </div>
        <p class="pl-mono mt-5 text-xs font-semibold tracking-widest text-slate-500">{{ String(current + 1).padStart(2, '0') }} / {{ String(count).padStart(2, '0') }}</p>
      </section>
    </main>

    <ContactFooter class="relative z-10" />
  </div>
</template>

<style>
/* หัวข้อหน้าสินค้าใช้สไตล์เดียวกับหัวข้อส่วนติดต่อ (ตัวเข้ม + คำท้ายไล่สีเขียว) แต่คงขนาดใหญ่เท่าเดิม */
.pl-title { --heading-accent: #047857; --heading-accent-end: #34d399; }
.pl-title .heading-highlight { background-image: linear-gradient(100deg, #047857, #059669 45%, #34d399) !important; filter: drop-shadow(0 .05em .08em rgb(4 120 87 / .25)) !important; }
.pl-eyebrow { display: inline-flex; align-items: center; gap: .6rem; font-family: ui-monospace, Menlo, monospace; font-size: .75rem; font-weight: 700; letter-spacing: .18em; text-transform: uppercase; color: #047857; }
.pl-eyebrow::before, .pl-eyebrow::after { content: ''; width: 1.6rem; height: 2px; border-radius: 9999px; background: linear-gradient(90deg, transparent, #34d399); }
.pl-eyebrow::after { transform: scaleX(-1); } /* หน้านี้พื้นสว่างเสมอ จึงล็อกสีเขียวเข้มไว้ทั้งโหมดสว่าง/มืด */
.pl-title .heading-title { font-size: clamp(2.4rem, 6.6vw, 5.6rem); line-height: 1.12; letter-spacing: -0.02em; max-inline-size: none; color: #0b1424; }
.pl-pill { border-radius: 9999px; border: 1px solid rgb(15 23 42 / .08); background: color-mix(in srgb, #00c864 14%, white); padding: .4rem 1rem; font-size: .8rem; font-weight: 700; color: #05663f; }
.pl-chip { display: inline-flex; align-items: center; gap: .5rem; border-radius: 9999px; border: 1px solid rgb(15 23 42 / .1); background: #fff; padding: .5rem 1rem; font-size: .85rem; font-weight: 700; color: rgb(51 65 85); cursor: pointer; transition: border-color .2s, color .2s, transform .2s; }
.pl-chip b { border-radius: 9999px; background: rgb(15 23 42 / .06); padding: .05rem .5rem; font-size: .7rem; font-family: ui-monospace, Menlo, monospace; }
.pl-chip:hover { border-color: #059669; color: #047857; transform: translateY(-2px); }
.pl-chip--on { border-color: transparent; color: #fff; background: linear-gradient(135deg, #047857, #059669 60%, #10b981); box-shadow: 0 12px 30px -14px #047857; }
.pl-chip--on b { background: rgb(255 255 255 / .25); }
.pl-chip--on:hover { color: #fff; }
.pl-stage { position: relative; height: clamp(300px, 28vw, 350px); perspective: 1500px; cursor: grab; touch-action: pan-y; outline: none; }
.pl-stage--drag { cursor: grabbing; }
.pl-card { position: absolute; left: 50%; top: 0; display: flex; height: 100%; flex-direction: column; border-radius: 1.6rem; border: 1px solid rgb(15 23 42 / .08); background: rgb(255 255 255 / .96); padding: .8rem .8rem 1rem; box-shadow: 0 24px 50px -30px color-mix(in srgb, var(--pm) 70%, #0b1424); transition: transform .6s cubic-bezier(.2, .8, .2, 1), opacity .5s; will-change: transform; -webkit-user-drag: none; user-select: none; }
.pl-stage--drag .pl-card { transition: none; }
.pl-shot { background-color: #f1f5f9; background-image: radial-gradient(rgb(15 23 42 / .09) 1px, transparent 1px); background-size: 16px 16px; border: 1px solid rgb(15 23 42 / .06); }
.pl-num { font-size: 2.6rem; font-weight: 900; line-height: .9; letter-spacing: -.04em; color: var(--pm); font-variant-numeric: tabular-nums; }
.pl-tag { max-width: 70%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; border-radius: 9999px; border: 1px solid color-mix(in srgb, var(--pm) 30%, transparent); background: color-mix(in srgb, var(--pm) 8%, white); padding: .25rem .65rem; font-size: .68rem; font-weight: 800; color: var(--pm); }
.pl-round { display: grid; width: 3rem; height: 3rem; place-items: center; border-radius: 9999px; border: 1px solid rgb(15 23 42 / .1); background: #fff; color: #0b1424; cursor: pointer; transition: border-color .2s, color .2s, transform .2s; }
.pl-round:hover:not(:disabled) { border-color: #00a854; color: #00a854; transform: translateY(-2px); }
.pl-round:disabled { opacity: .3; cursor: not-allowed; }
.pl-cta { display: inline-flex; align-items: center; gap: .5rem; border-radius: 9999px; padding: .9rem 1.8rem; font-weight: 800; color: #fff; background: linear-gradient(135deg, var(--pm), color-mix(in srgb, var(--pm) 72%, #0b1424)); box-shadow: 0 14px 40px -14px var(--pm), inset 0 1px 0 rgb(255 255 255 / .25); transition: transform .25s; }
.pl-cta:hover { transform: translateY(-3px) scale(1.03); }
.pl-mono { font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; }
.pl-note { position: absolute; z-index: 30; font-family: 'Bradley Hand', 'Segoe Script', 'Comic Sans MS', cursive; font-size: 1.05rem; font-weight: 700; color: #334155; transform: rotate(-6deg); pointer-events: none; }
.pl-note--r { right: 6%; top: -2.6rem; }
.pl-note--l { left: 8%; bottom: -1.2rem; transform: rotate(5deg); }
.pl-arrow { display: block; width: 3.2rem; margin: .2rem 0 0 auto; }
@media (max-width: 1499px) { .pl-note { display: none; } }
</style>
