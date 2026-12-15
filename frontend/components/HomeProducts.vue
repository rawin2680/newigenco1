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

// แยกชื่อสินค้าเป็น "ชื่อหลัก" กับ "(คำอธิบายในวงเล็บ)" เพื่อให้วงเล็บเป็นสีเขียวแบบเดียวกับหัวข้ออื่นบนหน้าแรก
function titleParts(title: string) {
  const i = title.search(/[(（]/)
  return i > 0 ? { main: title.slice(0, i).trimEnd(), accent: title.slice(i) } : { main: title, accent: '' }
}

const route = useRoute()
const { getProducts } = useStrapiContent()
const publishedProducts = await useStablePublishedData('all-products-page', getProducts)
const requestFetch = useRequestFetch()
const { data: fetchedNavbar, refresh: refreshNavbar } = await useAsyncData('all-products-navbar', () =>
  requestFetch<{ data: unknown }>('/api/navbar-config')
)
const navbarConfig = computed(() => mergeNavbarConfig(fetchedNavbar.value?.data))
useLiveRefresh(async () => { await refreshNavbar() })

// สีประจำแต่ละสินค้า (เลขลำดับ ป้ายหมวด เงาการ์ด และปุ่มรายละเอียด)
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

// จำนวนหมวดที่มีสินค้าจริง (ใช้กับการ์ดตัวเลขลอยข้างแถบการ์ด)
const usedCategoryCount = computed(() => new Set(allProducts.value.map(p => p.category).filter(Boolean)).size)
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
  <section id="products" class="pl-page no-heading-bar relative z-10 overflow-x-clip bg-[#f6f8fb] pb-6 text-[#0b1424]">
    <!-- พื้นหลังลายจุด + แสงสีเขียวจาง ๆ สองข้าง -->
    <div class="pl-deco" aria-hidden="true">
      <div class="pl-dots" />
      <div class="pl-orb pl-orb--l" />
      <div class="pl-orb pl-orb--r" />
    </div>
    <div class="relative z-10">
      <!-- การ์ดตัวเลขลอยข้าง ๆ (จอใหญ่เท่านั้น) ตัวเลขนับจากสินค้าจริงใน CMS -->
      <div v-if="allProducts.length" class="pl-stat pl-stat--l" aria-hidden="true">
        <b>{{ allProducts.length }}</b>
        <span>{{ t('homeChipProducts') }}</span>
        <small>{{ t('homeChipProductsSub') }}</small>
      </div>
      <div v-if="usedCategoryCount" class="pl-stat pl-stat--r" aria-hidden="true">
        <b>{{ usedCategoryCount }}</b>
        <span>{{ t('homeChipCategories') }}</span>
        <small>{{ categories.filter(c => c !== 'ทั้งหมด' && categoryCounts[c]).map(categoryText).join(' · ') }}</small>
      </div>
      <!-- หัวข้อกลางหน้า -->
      <section class="mx-auto flex w-full max-w-[1100px] flex-col items-center px-5 pt-20 text-center sm:px-10">
        <h2 class="pl-title mt-3 text-[clamp(2.4rem,6.6vw,5.6rem)] font-black leading-[1.02] tracking-tighter">{{ t('allProducts') }}</h2>

        <div class="mt-8 flex flex-wrap items-center justify-center gap-2.5">
          <button v-for="cat in categories" :key="cat" type="button" class="pl-chip" :class="{ 'pl-chip--on': activeCategory === cat }" @click="activeCategory = cat">
            <component :is="categoryIcon(cat)" class="size-4 shrink-0" />
            <span>{{ categoryText(cat) }}</span>
          </button>
        </div>
      </section>

      <!-- แถบการ์ดเลื่อนได้ -->
      <section class="relative mt-8 select-none" aria-roledescription="carousel" :aria-label="t('allProducts')">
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
      </section>

      <!-- ชื่อสินค้าที่เลือก + ปุ่มกลม -->
      <section v-if="selected" class="mx-auto flex w-full max-w-[760px] flex-col items-center px-5 pb-12 pt-6 text-center" style="--pm: #00A854">
        <h2 class="pl-sel-title text-2xl font-black tracking-tight sm:text-3xl" :class="{ 'w-full': selected.cardFormat.title?.alignment }" :style="{ textAlign: selected.cardFormat.title?.alignment }"><FormattedText :text="titleParts(productText(selected).title).main" /><template v-if="titleParts(productText(selected).title).accent">{{ ' ' }}<em><FormattedText :text="titleParts(productText(selected).title).accent" /></em></template></h2>
        <p class="pl-sel-desc mt-3 line-clamp-2 max-w-xl text-base leading-relaxed" :class="{ 'w-full': selected.cardFormat.description?.alignment }" :style="{ textAlign: selected.cardFormat.description?.alignment }"><FormattedText :text="productText(selected).desc" /></p>
        <div class="mt-7 flex items-center gap-4">
          <button type="button" class="pl-round" :disabled="current <= 0" aria-label="ก่อนหน้า" @click="go(-1)"><ChevronLeft class="size-5" /></button>
          <NuxtLink v-if="selected.link" :to="selected.link" class="pl-cta">{{ t('details') }}<ArrowRight class="size-4" /></NuxtLink>
          <button type="button" class="pl-round" :disabled="current >= count - 1" aria-label="ถัดไป" @click="go(1)"><ChevronRight class="size-5" /></button>
        </div>
        <p class="pl-mono mt-5 text-xs font-semibold tracking-widest text-slate-500">{{ String(current + 1).padStart(2, '0') }} / {{ String(count).padStart(2, '0') }}</p>
      </section>
    </div>
  </section>
</template>

<style>
.pl-pill { border-radius: 9999px; border: 1px solid rgb(15 23 42 / .08); background: color-mix(in srgb, #00c864 14%, white); padding: .4rem 1rem; font-size: .8rem; font-weight: 700; color: #05663f; }
.pl-chip { display: inline-flex; align-items: center; gap: .5rem; border-radius: 9999px; border: 1px solid rgb(15 23 42 / .1); background: #fff; padding: .5rem 1rem; font-size: .85rem; font-weight: 700; color: rgb(51 65 85); cursor: pointer; transition: border-color .2s, color .2s, transform .2s; }
.pl-chip b { border-radius: 9999px; background: rgb(15 23 42 / .06); padding: .05rem .5rem; font-size: .7rem; font-family: ui-monospace, Menlo, monospace; }
.pl-chip:hover { border-color: #00a854; color: #00a854; transform: translateY(-2px); }
.pl-chip--on { border-color: transparent; color: #fff; background: linear-gradient(135deg, #00a854, #00c864); box-shadow: 0 12px 30px -14px #00a854; }
.pl-chip--on b { background: rgb(255 255 255 / .25); }
.pl-chip--on:hover { color: #fff; }
.pl-stage { position: relative; height: clamp(300px, 28vw, 350px); perspective: 1500px; cursor: grab; touch-action: pan-y; outline: none; }
.pl-stage--drag { cursor: grabbing; }
.pl-card { position: absolute; left: 50%; top: 0; display: flex; height: 100%; flex-direction: column; border-radius: 1.6rem; border: 1px solid rgb(15 23 42 / .08); background: rgb(255 255 255 / .96); padding: .8rem .8rem 1rem; box-shadow: 0 24px 50px -30px color-mix(in srgb, var(--pm) 70%, #0b1424); transition: transform .6s cubic-bezier(.2, .8, .2, 1), opacity .5s; will-change: transform; -webkit-user-drag: none; user-select: none; }
.pl-stage--drag .pl-card { transition: none; }
.pl-shot { background-color: #f1f5f9; background-image: radial-gradient(rgb(15 23 42 / .09) 1px, transparent 1px); background-size: 16px 16px; border: 1px solid rgb(15 23 42 / .06); }
/* ชื่อและคำอธิบายสินค้าที่เลือก: สีเขียวเข้มและเงานูนแบบเดียวกับหัวข้อ "ผลิตภัณฑ์และโซลูชันทั้งหมด" */
#products .pl-sel-title {
  background: linear-gradient(180deg, #0b1424 30%, #0a3d2a 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  /* เผื่อที่ให้สระ/วรรณยุกต์ไทยไม่ถูกตัด โดยไม่ขยับเลย์เอาต์ */
  padding: .18em 0 .12em;
  margin: -.18em 0 -.12em;
  filter:
    drop-shadow(0 .025em 0 #c7eed9)
    drop-shadow(0 .025em 0 #a3dcbf)
    drop-shadow(0 .12em .16em rgb(2 44 34 / .16))
    drop-shadow(0 .3em .5em rgb(0 168 84 / .1));
}
/* ส่วนในวงเล็บเป็นสีเขียวแบรนด์ เหมือน <em> ในหัวข้อ "IGENCO ..." และ "ถาม AI ..." */
#products .pl-sel-title em { font-style: normal; color: #00a854; -webkit-text-fill-color: #00a854; }
:root.dark #products .pl-sel-title em { color: #6eebb0; -webkit-text-fill-color: #6eebb0; }
#products .pl-sel-desc { color: #2f5546; text-shadow: 0 1px 0 rgb(255 255 255 / .9), 0 .15em .4em rgb(0 168 84 / .12); }
/* รูปทุกการ์ดอยู่กลางกรอบขนาดเท่ากัน ไม่ว่ารูปต้นฉบับจะกว้าง/สูงแค่ไหน */
.pl-num { font-size: 2.6rem; font-weight: 900; line-height: .9; letter-spacing: -.04em; color: var(--pm); font-variant-numeric: tabular-nums; }
.pl-tag { max-width: 70%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; border-radius: 9999px; border: 1px solid color-mix(in srgb, var(--pm) 30%, transparent); background: color-mix(in srgb, var(--pm) 8%, white); padding: .25rem .65rem; font-size: .68rem; font-weight: 800; color: var(--pm); }
.pl-round { display: grid; width: 3rem; height: 3rem; place-items: center; border-radius: 9999px; border: 1px solid rgb(15 23 42 / .1); background: #fff; color: #0b1424; cursor: pointer; transition: border-color .2s, color .2s, transform .2s; }
.pl-round:hover:not(:disabled) { border-color: #00a854; color: #00a854; transform: translateY(-2px); }
.pl-round:disabled { opacity: .3; cursor: not-allowed; }
.pl-cta { display: inline-flex; align-items: center; gap: .5rem; border-radius: 9999px; padding: .9rem 1.8rem; font-weight: 800; color: #fff; background: linear-gradient(135deg, var(--pm), color-mix(in srgb, var(--pm) 72%, #0b1424)); box-shadow: 0 14px 40px -14px var(--pm), inset 0 1px 0 rgb(255 255 255 / .25); transition: transform .25s; }
.pl-cta:hover { transform: translateY(-3px) scale(1.03); }
.pl-cta { white-space: nowrap; }
@media (max-width: 399px) { .pl-cta { padding: .8rem 1.25rem; } }
.pl-mono { font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; }
.pl-note { position: absolute; z-index: 30; font-family: 'Bradley Hand', 'Segoe Script', 'Comic Sans MS', cursive; font-size: 1.05rem; font-weight: 700; color: #334155; transform: rotate(-6deg); pointer-events: none; }
.pl-note--r { right: 6%; top: -2.6rem; }
.pl-note--l { left: 8%; bottom: -1.2rem; transform: rotate(5deg); }
.pl-arrow { display: block; width: 3.2rem; margin: .2rem 0 0 auto; }
@media (max-width: 767px) { .pl-note { display: none; } }
.pl-deco { position: absolute; inset: 0; z-index: 0; overflow: hidden; pointer-events: none; }
.pl-dots { position: absolute; inset: 0; background-image: radial-gradient(rgb(0 168 84 / .16) 1.2px, transparent 1.2px); background-size: 26px 26px; mask-image: radial-gradient(ellipse at center, transparent 30%, #000 75%); -webkit-mask-image: radial-gradient(ellipse at center, transparent 30%, #000 75%); }
.pl-orb { position: absolute; border-radius: 9999px; filter: blur(90px); }
.pl-orb--l { width: 420px; height: 420px; left: -120px; top: 280px; background: rgb(0 200 100 / .22); }
.pl-orb--r { width: 380px; height: 380px; right: -120px; top: 420px; background: rgb(0 255 136 / .18); }
.pl-stat { position: absolute; bottom: 4.5rem; z-index: 20; display: flex; max-width: 15rem; flex-direction: column; gap: .1rem; border-radius: 1.1rem; border: 1px solid #d3f8e4; background: rgb(255 255 255 / .85); padding: .85rem 1.1rem; box-shadow: 0 14px 40px rgb(2 44 34 / .1); backdrop-filter: blur(10px); pointer-events: none; }
.pl-stat b { font-size: 1.75rem; font-weight: 900; line-height: 1.1; color: #00a854; }
.pl-stat span { font-size: .875rem; color: #0a2e21; }
.pl-stat small { font-size: .72rem; line-height: 1.4; color: #64748b; }
.pl-stat--l { left: 4%; }
.pl-stat--r { right: 4%; }
@media (max-width: 1279px) { .pl-stat { display: none; } }
</style>
