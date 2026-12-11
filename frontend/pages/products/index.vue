<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { ArrowLeft, ArrowRight, ArrowDown, ArrowUpRight, ChevronLeft, ChevronRight, Box, Cpu, LayoutGrid, Code2, ShoppingBag, Layers } from 'lucide-vue-next'
import { useStrapiContent } from '~/composables/useStrapiContent'
import { useStablePublishedData } from '~/composables/useStablePublishedData'
import { productPath } from '~/shared/productBlocks'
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

// สีประจำสินค้า ให้ตรงกับหน้ารายละเอียดสินค้า (ProductArticleDetail)
const accents: Record<string, string> = {
  'regist-ai': '#6d28d9',
  'hr-ai': '#15803d',
  igenq: '#2563eb',
  'i-finsoft': '#b91c1c',
  'i-smartsoft': '#854d0e',
  'i-smartflow': '#4b5563',
  'software-ondemand': '#0e7490',
  'outsource-service': '#4338ca',
  'imme-application': '#c2410c',
  'i-realestate': '#0f766e',
  ipos: '#be185d'
}

const allProducts = computed(() => {
  const list = (publishedProducts.value || []).filter(sp => {
    const p = productPath(sp)
    return !p || isPathPublished(navbarConfig.value.items, p)
  })
  return list.map((sp, idx) => {
    const link = productPath(sp) || ''
    const slug = sp.slug || link.match(/^\/products\/([^/]+)$/)?.[1] || ''
    return {
      id: sp.id || (2000 + idx),
      title: sp.name,
      translations: sp.translations,
      category: sp.category || 'Enterprise Software',
      desc: sp.shortDesc || '',
      image: sp.image,
      link,
      accentColor: accents[slug] || '#00a85a'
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

const pageSize = 6
const currentPage = ref(1)
const isAllCategory = computed(() => activeCategory.value === 'ทั้งหมด')
const totalPages = computed(() => Math.max(1, Math.ceil(filteredProducts.value.length / pageSize)))

watch(activeCategory, () => {
  currentPage.value = 1
})

watch(totalPages, (tp) => {
  if (currentPage.value > tp) currentPage.value = tp
})

const paginatedProducts = computed(() => {
  if (!isAllCategory.value) return filteredProducts.value
  const start = (currentPage.value - 1) * pageSize
  return filteredProducts.value.slice(start, start + pageSize)
})

const goToPage = (page: number) => {
  const next = Math.min(Math.max(1, page), totalPages.value)
  if (next === currentPage.value) return
  currentPage.value = next
  if (import.meta.client) {
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })
  }
}

const categoryIcon = (cat: string) => {
  if (cat === 'ทั้งหมด') return LayoutGrid
  if (cat === 'Enterprise Software') return Box
  if (cat === 'Service Development') return Code2
  if (cat === 'E-Commerce') return ShoppingBag
  return Layers
}

const productNumber = (idx: number) => String((isAllCategory.value ? (currentPage.value - 1) * pageSize : 0) + idx + 1).padStart(2, '0')
const marqueeWords = computed(() => categories.value.filter(c => c !== 'ทั้งหมด').map(c => categoryText(c)))

// ภาพเคลื่อนไหวแบบเดียวกับหน้ารายละเอียดสินค้า (ปิดเมื่อผู้ใช้ตั้งค่าลดการเคลื่อนไหว)
const root = ref<HTMLElement | null>(null)
let ctx: { revert: () => void } | undefined
let revealCards: (() => void) | undefined
onMounted(async () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !root.value) return
  const gsap = (await import('gsap')).default
  const { ScrollTrigger } = await import('gsap/ScrollTrigger')
  gsap.registerPlugin(ScrollTrigger)
  ctx = gsap.context(() => {
    gsap.from('.pl-rise', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, delay: 0.1 })
    gsap.from('.pl-fade', { opacity: 0, y: 24, duration: 1, ease: 'power3.out', stagger: 0.1, delay: 0.6 })
    gsap.to('.pl-hero-copy', { yPercent: -14, opacity: 0.25, ease: 'none', scrollTrigger: { trigger: '.pl-hero', start: 'top top', end: 'bottom top', scrub: true } })
    gsap.to('.pl-marquee-track', { xPercent: -30, ease: 'none', scrollTrigger: { trigger: '.pl-marquee', start: 'top bottom', end: 'bottom top', scrub: 0.6 } })
    gsap.from('.pl-cta-title span span', { yPercent: 110, duration: 1, ease: 'power4.out', scrollTrigger: { trigger: '.pl-cta', start: 'top 75%' } })
  }, root.value)
  revealCards = () => {
    const cards = root.value?.querySelectorAll('.pl-card')
    if (cards?.length) gsap.fromTo(cards, { opacity: 0, y: 48 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08, clearProps: 'transform,opacity' })
    ScrollTrigger.refresh()
  }
  revealCards()
})
watch(paginatedProducts, () => nextTick(() => revealCards?.()))
onBeforeUnmount(() => ctx?.revert())
</script>

<template>
  <div ref="root" class="pl-page no-heading-bar relative min-h-screen bg-[#f6f8fb] text-[#0b1424]">
    <!-- อนุภาคแบบเดียวกับหน้าสินค้า แต่จางลง เพราะหน้านี้มีตัวหนังสือและการ์ดเยอะ -->
    <div class="opacity-30 lg:opacity-60"><ProductParticleField accent="#00c864" /></div>
    <AppHeader />

    <!-- 1) ฮีโร่ -->
    <section class="pl-hero relative z-10 flex min-h-[78svh] items-end overflow-hidden pb-20 lg:items-center lg:pb-0">
      <div class="pl-hero-copy relative mx-auto w-full max-w-[1320px] px-5 pt-28 sm:px-10 lg:px-14">
        <NuxtLink to="/#products" class="pl-fade mb-8 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition-colors hover:text-[#0b1424]">
          <ArrowLeft class="size-4" /><span>{{ t('home') }}</span>
        </NuxtLink>
        <p class="pl-fade mb-5 text-xs font-bold uppercase tracking-[0.18em] text-[#b7791f]">{{ t('catalogEyebrow') }}</p>
        <h1 class="max-w-[min(100%,13em)] font-black leading-[1.05] tracking-tighter lg:max-w-[50%]">
          <span class="block overflow-hidden pb-[0.08em]"><span class="pl-rise block text-[clamp(2.3rem,6vw,5.6rem)]">{{ t('allProducts') }}</span></span>
        </h1>
        <div class="pl-fade mt-8 flex flex-wrap items-end gap-x-10 gap-y-4">
          <p class="flex items-baseline gap-3 lg:max-w-[50%]">
            <span class="pl-num !pb-0 !text-[clamp(3rem,6vw,4.5rem)] after:!hidden">{{ String(allProducts.length).padStart(2, '0') }}</span>
            <span class="max-w-[26ch] text-base text-slate-600 sm:text-lg">{{ t('productSummary').replace('{count}', String(allProducts.length)) }}</span>
          </p>
          <NuxtLink to="/contact" class="pl-btn">{{ t('talkToExpert') }}<ArrowRight class="size-4" /></NuxtLink>
        </div>
      </div>
      <div class="pl-fade pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-xs tracking-[0.25em] text-slate-500 sm:flex">
        <span class="uppercase">{{ t('scrollHint') }}</span><ArrowDown class="size-4 animate-bounce" />
      </div>
    </section>

    <!-- 2) แถบข้อความวิ่ง -->
    <div class="pl-marquee relative z-10 overflow-hidden border-y border-slate-900/10 py-6" aria-hidden="true">
      <div class="pl-marquee-track flex w-max gap-10 whitespace-nowrap text-[clamp(2rem,6vw,5rem)] font-black uppercase leading-none tracking-tight">
        <template v-for="n in 3" :key="n"><span v-for="(word, i) in marqueeWords" :key="n + '-' + i" class="pl-outline">{{ word }}<b class="mx-8 text-[#00c864]">✦</b></span></template>
      </div>
    </div>

    <main id="catalog" class="pm-chapter relative z-10 mx-auto max-w-[1320px] px-5 py-20 sm:px-10 lg:px-14">
      <!-- 3) ตัวกรองหมวดหมู่ -->
      <div class="mb-12 flex flex-wrap items-center gap-2.5" role="tablist">
        <button
          v-for="cat in categories"
          :key="cat"
          type="button"
          role="tab"
          :aria-selected="activeCategory === cat"
          :class="[
            'inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-bold transition-all sm:px-5',
            activeCategory === cat
              ? 'border-transparent bg-[#0b1424] text-white shadow-[0_14px_30px_-14px_rgba(11,20,36,0.7)]'
              : 'border-slate-900/10 bg-white/80 text-slate-700 backdrop-blur hover:border-slate-900/30 hover:text-[#0b1424]'
          ]"
          @click="activeCategory = cat"
        >
          <component :is="categoryIcon(cat)" class="size-4 shrink-0" />
          <span>{{ categoryText(cat) }}</span>
          <span :class="['rounded-full px-2 py-0.5 font-mono text-[11px] tabular-nums', activeCategory === cat ? 'bg-white/15 text-white' : 'bg-slate-900/5 text-slate-600']">
            {{ categoryCounts[cat] || 0 }}
          </span>
        </button>
      </div>

      <!-- 4) รายการสินค้า -->
      <div v-if="paginatedProducts.length" class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
        <article
          v-for="(product, idx) in paginatedProducts"
          :key="product.link || product.title"
          class="pl-card group relative flex flex-col overflow-hidden rounded-[28px] border border-slate-900/[0.07] bg-white p-6 shadow-[0_24px_60px_-34px_rgba(15,23,42,0.35)] transition-[transform,box-shadow] duration-300 hover:-translate-y-1.5 hover:shadow-[0_34px_80px_-34px_rgba(15,23,42,0.45)] sm:p-8"
          :style="{ '--c': product.accentColor }"
        >
          <div class="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full opacity-[0.12] blur-3xl transition-opacity duration-500 group-hover:opacity-25" :style="{ backgroundColor: product.accentColor }" aria-hidden="true" />
          <div class="relative flex items-start justify-between gap-4">
            <span class="pl-num" aria-hidden="true">{{ productNumber(idx) }}</span>
            <span class="mt-2 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em]" :style="{ color: product.accentColor, borderColor: `${product.accentColor}40`, backgroundColor: `${product.accentColor}0d` }">
              {{ categoryText(product.category) }}
            </span>
          </div>

          <h2 class="relative mt-6 text-[clamp(1.5rem,2.6vw,2.1rem)] font-black leading-[1.1] tracking-tight">
            <NuxtLink v-if="product.link" :to="product.link" class="after:absolute after:inset-0 after:content-['']">{{ productText(product).title }}</NuxtLink>
            <template v-else>{{ productText(product).title }}</template>
          </h2>
          <p class="relative mt-3 line-clamp-2 min-h-[3rem] text-base leading-relaxed text-slate-600">
            <FormattedText :text="productText(product).desc" />
          </p>

          <!-- กรอบรูปแบบหน้าจอแอป เหมือนหน้ารายละเอียด -->
          <div class="relative mt-6 overflow-hidden rounded-2xl border border-slate-900/[0.07] bg-[#f6f8fb]">
            <div class="flex items-center gap-1.5 border-b border-slate-900/[0.06] px-4 py-2.5" aria-hidden="true">
              <i class="size-2.5 rounded-full bg-[#ff5f57]" /><i class="size-2.5 rounded-full bg-[#febc2e]" /><i class="size-2.5 rounded-full bg-[#28c840]" />
            </div>
            <div class="pl-grid-bg flex aspect-[16/9] items-center justify-center p-5">
              <img v-if="product.image" :src="product.image" :alt="productText(product).title" loading="lazy" class="h-full w-full object-contain transition-transform duration-700 group-hover:scale-[1.04]">
              <Cpu v-else class="size-12" :style="{ color: product.accentColor }" />
            </div>
          </div>

          <div v-if="product.link" class="relative mt-6 flex items-center justify-between border-t border-slate-900/[0.07] pt-5 text-sm font-bold">
            <span class="transition-colors group-hover:text-[var(--c)]">{{ t('details') }}</span>
            <span class="grid size-10 place-items-center rounded-full border border-slate-900/10 transition-all duration-300 group-hover:rotate-45 group-hover:border-transparent group-hover:bg-[var(--c)] group-hover:text-white">
              <ArrowUpRight class="size-4" />
            </span>
          </div>
        </article>
      </div>

      <!-- เลขหน้า (เฉพาะหมวด "ทั้งหมด") -->
      <nav v-if="isAllCategory && totalPages > 1" class="mt-14 flex items-center justify-center gap-3" :aria-label="t('allProducts')">
        <button type="button" :disabled="currentPage <= 1" :aria-label="t('previous')" class="pl-page-btn" @click="goToPage(currentPage - 1)">
          <ChevronLeft class="size-4" />
        </button>
        <button
          v-for="page in totalPages"
          :key="page"
          type="button"
          :aria-current="currentPage === page ? 'page' : undefined"
          :class="['pl-page-btn font-mono text-sm font-bold', currentPage === page ? '!border-transparent !bg-[#0b1424] !text-white' : '']"
          @click="goToPage(page)"
        >
          {{ page }}
        </button>
        <button type="button" :disabled="currentPage >= totalPages" :aria-label="t('next')" class="pl-page-btn" @click="goToPage(currentPage + 1)">
          <ChevronRight class="size-4" />
        </button>
      </nav>
    </main>

    <!-- 5) ปิดท้าย -->
    <section class="pl-cta pm-cta relative z-10 isolate overflow-hidden px-5 py-28 text-center sm:px-10">
      <div class="pl-aura" aria-hidden="true" />
      <p class="mb-5 text-xs font-bold uppercase tracking-[0.18em] text-[#b7791f]">{{ t('productCtaEyebrow') }}</p>
      <h2 class="pl-cta-title mx-auto max-w-4xl text-[clamp(2.2rem,6vw,5rem)] font-black leading-[1.05] tracking-tighter">
        <span class="inline-block overflow-hidden"><span class="inline-block">{{ t('productCtaText') }}</span></span>
      </h2>
      <NuxtLink to="/contact" class="pl-btn mt-10 !px-8 !py-4 text-lg">{{ t('talkToExpert') }}<ArrowRight class="size-5" /></NuxtLink>
    </section>

    <ContactFooter class="relative z-10" />
  </div>
</template>

<style>
.pl-page { overflow-x: clip; }
.pl-num { position: relative; display: inline-block; padding-bottom: .7rem; font-size: clamp(3.6rem, 6vw, 5.2rem); font-weight: 900; line-height: .9; letter-spacing: -.04em; font-variant-numeric: tabular-nums; background: linear-gradient(135deg, #0b1424 0%, var(--c, #00a85a) 75%); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; user-select: none; }
.pl-num::after { content: ""; position: absolute; left: .06em; bottom: 0; width: 2.6rem; height: .3rem; border-radius: 9999px; background: linear-gradient(90deg, var(--c, #00a85a), #00c864); }
.pl-outline { color: transparent; -webkit-text-stroke: 1px rgb(15 23 42 / 0.28); paint-order: stroke fill; }
.pl-btn { display: inline-flex; align-items: center; gap: .5rem; border-radius: 9999px; padding: .85rem 1.5rem; font-weight: 800; color: #fff; background: linear-gradient(135deg, #0b1424, #00a85a); box-shadow: 0 14px 40px -12px rgb(0 168 90 / .7), inset 0 1px 0 rgb(255 255 255 / .2); transition: transform .25s; }
.pl-btn:hover { transform: translateY(-3px) scale(1.03); }
.pl-aura { position: absolute; inset: 0; z-index: -1; background: radial-gradient(60% 70% at 78% 40%, rgb(0 200 100 / .14), transparent 70%), radial-gradient(40% 50% at 10% 90%, rgb(183 121 31 / .1), transparent 70%); }
.pl-grid-bg { background-image: linear-gradient(rgb(15 23 42 / .045) 1px, transparent 1px), linear-gradient(90deg, rgb(15 23 42 / .045) 1px, transparent 1px); background-size: 22px 22px; }
.pl-page-btn { display: grid; place-items: center; width: 2.75rem; height: 2.75rem; border-radius: 9999px; border: 1px solid rgb(15 23 42 / .12); background: #fff; color: #0b1424; cursor: pointer; transition: all .2s; }
.pl-page-btn:hover:not(:disabled) { border-color: #0b1424; }
.pl-page-btn:disabled { opacity: .35; cursor: not-allowed; }
</style>
