<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Box, Cpu, LayoutGrid, Code2, ShoppingBag, Layers } from 'lucide-vue-next'
import { useStrapiContent } from '~/composables/useStrapiContent'
import { useStablePublishedData } from '~/composables/useStablePublishedData'
import { productPath } from '~/shared/productBlocks'
import { isPathPublished, mergeNavbarConfig } from '~/shared/navbarConfig'
import { useLiveRefresh } from '~/composables/useLiveRefresh'

useHead({
  title: 'ผลิตภัณฑ์และโซลูชันทั้งหมด | IGENCO',
  meta: [
    { name: 'description', content: 'รวมซอฟต์แวร์และโซลูชันดิจิทัลสำหรับองค์กรทั้งหมดจากบริษัท ไอเจนโก้ จำกัด (IGENCO)' }
  ]
})

const route = useRoute()
const { getProducts } = useStrapiContent()
const publishedProducts = await useStablePublishedData('all-products-page', getProducts)
const requestFetch = useRequestFetch()
const { data: fetchedNavbar, refresh: refreshNavbar } = await useAsyncData('all-products-navbar', () =>
  requestFetch<{ data: unknown }>('/api/navbar-config')
)
const navbarConfig = computed(() => mergeNavbarConfig(fetchedNavbar.value?.data))
useLiveRefresh(async () => { await refreshNavbar() })

const productThemes: Record<string, { accent: string; glow: string }> = {
  '/products/i-smartflow': { accent: '#B91C1C', glow: 'rgba(185, 28, 28, 0.16)' },
  '/products/regist-ai': { accent: '#9333EA', glow: 'rgba(147, 51, 234, 0.16)' },
  '/products/hr-ai': { accent: '#15803D', glow: 'rgba(21, 128, 61, 0.16)' },
  '/products/igenq': { accent: '#2563EB', glow: 'rgba(37, 99, 235, 0.16)' },
  '/products/i-finsoft': { accent: '#CA8A04', glow: 'rgba(202, 138, 4, 0.16)' },
  '/products/i-smartsoft': { accent: '#4B5563', glow: 'rgba(75, 85, 99, 0.16)' },
  '/products/software-ondemand': { accent: '#0E7490', glow: 'rgba(14, 116, 144, 0.16)' },
  '/products/outsource-service': { accent: '#4338CA', glow: 'rgba(67, 56, 202, 0.16)' },
  '/products/imme-application': { accent: '#C2410C', glow: 'rgba(194, 65, 12, 0.16)' },
  '/products/i-realestate': { accent: '#0F766E', glow: 'rgba(15, 118, 110, 0.16)' },
  '/products/ipos': { accent: '#BE185D', glow: 'rgba(190, 24, 93, 0.16)' }
}

const allProducts = computed(() => {
  const list = (publishedProducts.value || []).filter(sp => {
    const p = productPath(sp)
    return !p || isPathPublished(navbarConfig.value.items, p)
  })
  return list.map((sp, idx) => {
    const link = productPath(sp) || ''
    const theme = productThemes[link] || { accent: '#00C864', glow: 'rgba(0, 200, 100, 0.16)' }
    return {
      id: sp.id || (2000 + idx),
      title: sp.name,
      category: sp.category || 'Enterprise Software',
      desc: sp.shortDesc || '',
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
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

const categoryLabels: Record<string, string> = {
  'Enterprise Software': 'Enterprise Software',
  'Service Development': 'Service Development',
  'E-Commerce': 'B2B/B2C E-Commerce'
}
const categoryLabel = (cat: string) => categoryLabels[cat] || cat

const categoryIcon = (cat: string) => {
  if (cat === 'ทั้งหมด') return LayoutGrid
  if (cat === 'Enterprise Software') return Box
  if (cat === 'Service Development') return Code2
  if (cat === 'E-Commerce') return ShoppingBag
  return Layers
}
</script>

<template>
  <div class="min-h-screen flex flex-col bg-gradient-to-b from-[#F0FDF7] via-[#F8FAFC] to-white text-[#022C22] dark:from-[#02120c] dark:via-[#020c08] dark:to-[#020c08] dark:text-white transition-colors duration-300 relative">
    <AppHeader />

    <main class="flex-1 pt-28 pb-20 px-5 sm:px-10 lg:px-16 max-w-[1440px] w-full mx-auto">
      <!-- Top Back Link -->
      <div class="mb-8">
        <NuxtLink
          to="/#products"
          class="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-[#00C864] dark:text-emerald-200/80 dark:hover:text-[#00FF88] transition-colors"
        >
          <ArrowLeft class="w-4 h-4" />
          <span>กลับหน้าแรก</span>
        </NuxtLink>
      </div>

      <!-- Page Header -->
      <div class="space-y-3 mb-10">
        <div class="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-[#00C864] dark:text-[#00FF88]">
          <Box class="w-4 h-4" />
          <span>PRODUCTS &amp; SOLUTIONS</span>
        </div>
        <h1 class="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-[#022C22] dark:text-white">
          ผลิตภัณฑ์และโซลูชันทั้งหมด
        </h1>
        <p class="text-sm sm:text-base text-slate-600 dark:text-emerald-100/75 max-w-2xl">
          ซอฟต์แวร์และโซลูชันดิจิทัลสำหรับองค์กรครบทั้ง {{ allProducts.length }} ระบบ ดึงข้อมูลล่าสุดจากระบบจัดการเนื้อหา
        </p>
      </div>

      <!-- Category Filter Tabs -->
      <div class="flex flex-wrap items-center gap-2.5 mb-10">
        <button
          v-for="cat in categories"
          :key="cat"
          type="button"
          :class="[
            'inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer border',
            activeCategory === cat
              ? 'bg-gradient-to-r from-[#00C864] to-[#00A854] text-white dark:from-[#00C864] dark:to-[#00FF88] dark:text-[#022C22] border-transparent font-bold shadow-md'
              : 'bg-white text-slate-700 border-slate-200 hover:border-[#00C864] hover:text-[#00A854] dark:bg-[#0a1914] dark:text-emerald-100/80 dark:border-white/15 dark:hover:border-[#00FF88]/50'
          ]"
          @click="activeCategory = cat"
        >
          <component :is="categoryIcon(cat)" class="w-4 h-4 shrink-0" />
          <span>{{ categoryLabel(cat) }}</span>
          <span
            :class="[
              'px-2 py-0.5 rounded-full text-[11px] font-mono tabular-nums',
              activeCategory === cat
                ? 'bg-white/25 text-white dark:bg-[#022C22]/20 dark:text-[#022C22]'
                : 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-emerald-200/80'
            ]"
          >
            {{ categoryCounts[cat] || 0 }}
          </span>
        </button>
      </div>

      <!-- All Products Grid -->
      <div v-if="paginatedProducts.length" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <article
          v-for="product in paginatedProducts"
          :key="product.link || product.title"
          class="relative overflow-hidden rounded-2xl bg-white/95 dark:bg-[#0a1914] border p-5 sm:p-6 flex flex-col justify-between shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group"
          :style="{ borderColor: `${product.accentColor}40` }"
        >
          <div
            aria-hidden="true"
            class="pointer-events-none absolute inset-x-0 top-0 h-1"
            :style="{ backgroundColor: product.accentColor }"
          />
          <div
            aria-hidden="true"
            class="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full blur-2xl opacity-25 group-hover:opacity-45 transition-opacity duration-300"
            :style="{ backgroundColor: product.accentColor }"
          />
          <div class="relative z-10 space-y-3">
            <div class="flex items-start justify-between gap-2">
              <span
                class="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold border"
                :style="{
                  backgroundColor: `${product.accentColor}15`,
                  color: product.accentColor,
                  borderColor: `${product.accentColor}35`
                }"
              >
                {{ categoryLabel(product.category) }}
              </span>
            </div>

            <NuxtLink
              v-if="product.link"
              :to="product.link"
              class="block text-base sm:text-lg font-extrabold text-[#022C22] dark:text-white group-hover:text-[#00C864] dark:group-hover:text-[#00FF88] transition-colors leading-snug"
            >
              {{ product.title }}
            </NuxtLink>
            <h2 v-else class="text-base sm:text-lg font-extrabold text-[#022C22] dark:text-white leading-snug">
              {{ product.title }}
            </h2>

            <p class="text-xs sm:text-sm text-slate-600 dark:text-emerald-100/75 line-clamp-2 min-h-[2.5rem] leading-relaxed">
              {{ product.desc }}
            </p>
          </div>

          <NuxtLink
            v-if="product.link"
            :to="product.link"
            class="block my-4 rounded-xl border border-slate-200 dark:border-white/15 bg-white aspect-[16/10] overflow-hidden p-2.5 flex items-center justify-center"
          >
            <img
              v-if="product.image"
              :src="product.image"
              :alt="product.title"
              class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
            >
            <Cpu v-else class="size-10 text-[#00C864]" />
          </NuxtLink>
          <div
            v-else
            class="my-4 rounded-xl border border-slate-200 dark:border-white/15 bg-white aspect-[16/10] overflow-hidden p-2.5 flex items-center justify-center"
          >
            <img
              v-if="product.image"
              :src="product.image"
              :alt="product.title"
              class="w-full h-full object-contain"
              loading="lazy"
            >
            <Cpu v-else class="size-10 text-[#00C864]" />
          </div>

          <div class="pt-3 border-t border-slate-100 dark:border-white/10 flex items-center justify-between">
            <NuxtLink
              v-if="product.link"
              :to="product.link"
              class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-emerald-50 hover:bg-[#00C864] text-[#00A854] hover:text-white border border-emerald-200 dark:bg-[#00FF88]/12 dark:hover:bg-[#00FF88] dark:text-[#00FF88] dark:hover:text-[#022C22] dark:border-[#00FF88]/30 transition-all"
            >
              <span>ดูรายละเอียด</span>
              <ArrowRight class="w-3.5 h-3.5" />
            </NuxtLink>
          </div>
        </article>
      </div>

      <!-- Pagination (< >) only when "ทั้งหมด" is selected -->
      <div
        v-if="isAllCategory && totalPages > 1"
        class="mt-10 flex items-center justify-center gap-3"
      >
        <button
          type="button"
          :disabled="currentPage <= 1"
          aria-label="หน้าก่อนหน้า"
          class="w-10 h-10 rounded-full border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0a1914] flex items-center justify-center text-[#022C22] dark:text-white hover:border-[#00C864] hover:text-[#00A854] dark:hover:border-[#00FF88] dark:hover:text-[#00FF88] transition-all cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
          @click="goToPage(currentPage - 1)"
        >
          <ChevronLeft class="w-4 h-4" />
        </button>

        <div class="flex items-center gap-1.5">
          <button
            v-for="page in totalPages"
            :key="page"
            type="button"
            :class="[
              'w-9 h-9 rounded-full text-xs font-mono font-bold transition-all cursor-pointer border',
              currentPage === page
                ? 'bg-[#00C864] text-white dark:bg-[#00FF88] dark:text-[#022C22] border-transparent shadow-sm'
                : 'bg-white dark:bg-[#0a1914] text-slate-600 dark:text-emerald-100/80 border-slate-200 dark:border-white/15 hover:border-[#00C864]'
            ]"
            @click="goToPage(page)"
          >
            {{ page }}
          </button>
        </div>

        <button
          type="button"
          :disabled="currentPage >= totalPages"
          aria-label="หน้าถัดไป"
          class="w-10 h-10 rounded-full border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0a1914] flex items-center justify-center text-[#022C22] dark:text-white hover:border-[#00C864] hover:text-[#00A854] dark:hover:border-[#00FF88] dark:hover:text-[#00FF88] transition-all cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
          @click="goToPage(currentPage + 1)"
        >
          <ChevronRight class="w-4 h-4" />
        </button>
      </div>
    </main>

    <ContactFooter />
  </div>
</template>
