<script setup lang="ts">
import { ref, computed, watch, reactive, nextTick } from 'vue'
import { ArrowRight, ChevronLeft, ChevronRight, LayoutGrid } from 'lucide-vue-next'
import { useNews, mergePublishedNews, newsPath } from '~/composables/useNews'
import { useStablePublishedData } from '~/composables/useStablePublishedData'
import { useStrapiContent } from '~/composables/useStrapiContent'

const { newsList: staticNewsList } = useNews()
const { getNewsArticles } = useStrapiContent()
const newsStrapiUrl = useRuntimeConfig().public.strapiUrl as string

const publishedNews = await useStablePublishedData('home-published-news', getNewsArticles)

const thaiMonthMap: Record<string, number> = {
  มกราคม: 0, 'ม.ค.': 0,
  กุมภาพันธ์: 1, 'ก.พ.': 1,
  มีนาคม: 2, 'มี.ค.': 2,
  เมษายน: 3, 'เม.ย.': 3,
  พฤษภาคม: 4, 'พ.ค.': 4,
  มิถุนายน: 5, 'มิ.ย.': 5,
  กรกฎาคม: 6, 'ก.ค.': 6,
  สิงหาคม: 7, 'ส.ค.': 7,
  กันยายน: 8, 'ก.ย.': 8,
  ตุลาคม: 9, 'ต.ค.': 9,
  พฤศจิกายน: 10, 'พ.ย.': 10,
  ธันวาคม: 11, 'ธ.ค.': 11
}

const parseNewsTimestamp = (item: { publishedDateRaw?: string; date?: string }): number => {
  if (item.publishedDateRaw) {
    const raw = Date.parse(item.publishedDateRaw)
    if (!Number.isNaN(raw)) return raw
  }
  const dateStr = (item.date || '').trim()
  if (!dateStr) return 0
  const iso = Date.parse(dateStr)
  if (!Number.isNaN(iso)) return iso

  const parts = dateStr.split(/\s+/)
  if (parts.length >= 3) {
    const day = parseInt(parts[0], 10)
    const month = thaiMonthMap[parts[1]]
    let year = parseInt(parts[2], 10)
    if (!Number.isNaN(day) && month !== undefined && !Number.isNaN(year)) {
      if (year > 2400) year -= 543
      return new Date(year, month, day).getTime()
    }
  }
  return 0
}

const activeNewsList = computed(() => {
  const merged = mergePublishedNews(publishedNews.value || [], staticNewsList, newsStrapiUrl, true)
  return [...merged].sort((a, b) => parseNewsTimestamp(b) - parseNewsTimestamp(a))
})

// -------------------------------------------------------------
// หมวดหมู่ข่าวสาร & Pagination (3 รายการต่อหน้าสำหรับ Timeline + Collage)
// -------------------------------------------------------------
const defaultCategories = ['ทั้งหมด', 'Enterprise Software', 'Service Development', 'กิจกรรมองค์กร', 'ข่าวประชาสัมพันธ์']
const categories = reactive([...defaultCategories])
watch(activeNewsList, items => {
  categories.splice(defaultCategories.length, Infinity, ...new Set(items.map(item => item.category).filter(category => !defaultCategories.includes(category))))
}, { immediate: true })

const itemsPerPage = 3
const activeCategory = ref('ทั้งหมด')
const currentPage = ref(1)

const selectCategory = (cat: string) => {
  activeCategory.value = cat
  currentPage.value = 1
}

const filteredNews = computed(() =>
  activeCategory.value === 'ทั้งหมด'
    ? activeNewsList.value
    : activeNewsList.value.filter(item => item.category === activeCategory.value)
)

const totalPages = computed(() => Math.max(1, Math.ceil(filteredNews.value.length / itemsPerPage)))

const displayedNews = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  return filteredNews.value.slice(start, start + itemsPerPage)
})

const prevPage = () => {
  if (currentPage.value > 1) currentPage.value -= 1
}

const nextPage = () => {
  if (currentPage.value < totalPages.value) currentPage.value += 1
}

const activeNewsIndex = ref(0)
const showAllGrid = ref(false)

watch(activeCategory, () => {
  activeNewsIndex.value = 0
})

watch(displayedNews, (items) => {
  if (activeNewsIndex.value >= items.length) {
    activeNewsIndex.value = 0
  }
})

const currentGlobalIndex = computed(() => (currentPage.value - 1) * itemsPerPage + activeNewsIndex.value)

const cycleFeaturedNews = (dir: -1 | 1) => {
  const total = filteredNews.value.length
  if (total <= 1) return
  const nextGlobal = (currentGlobalIndex.value + dir + total) % total
  const targetPage = Math.floor(nextGlobal / itemsPerPage) + 1
  const targetLocal = nextGlobal % itemsPerPage
  if (targetPage !== currentPage.value) {
    currentPage.value = targetPage
  }
  nextTick(() => {
    activeNewsIndex.value = targetLocal
  })
}

const featuredNews = computed(() => displayedNews.value[activeNewsIndex.value] || displayedNews.value[0] || null)
const secondaryNews = computed(() => displayedNews.value.filter((_, idx) => idx !== activeNewsIndex.value).slice(0, 2))
</script>

<template>
  <section
    id="news"
    class="scroll-mt-20 py-20 sm:py-24 relative z-10 overflow-hidden bg-white text-[#022C22] dark:bg-[#020c08] dark:text-white transition-colors duration-300"
  >
    <!-- Subtle Geometric Background Accents + Vertical Watermark -->
    <div aria-hidden="true" class="pointer-events-none absolute inset-0 overflow-hidden">
      <div class="hidden xl:flex absolute right-6 top-1/2 -translate-y-1/2 select-none font-display font-black text-5xl tracking-[0.28em] text-[#022C22]/[0.03] dark:text-[#00FF88]/[0.04] [writing-mode:vertical-rl] rotate-180">
        IGENCO
      </div>
    </div>

    <div class="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16">
      <Transition name="news-page" mode="out-in">
        <!-- =========================================================
             DEFAULT VIEW: TIMELINE (LEFT) + 3-PHOTO COLLAGE (RIGHT)
        ========================================================== -->
        <div
          v-if="!showAllGrid"
          :key="`timeline-${activeCategory}`"
          class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center"
        >
          <!-- Left Column: Header + Vertical Timeline + CTA -->
          <div class="lg:col-span-5 space-y-7">
            <div class="space-y-2.5">
              <div class="text-xs sm:text-sm font-bold tracking-wide text-[#00C864] dark:text-[#00FF88]">
                อัปเดตล่าสุด
              </div>
              <h2 class="flex items-center gap-3 font-display font-black tracking-tight text-3xl sm:text-4xl lg:text-[2.75rem] text-[#022C22] dark:text-white leading-tight">
                <BrandIcon name="news" class="size-7 shrink-0 text-emerald-700 dark:text-emerald-300" />
                <span>ข่าวสารและกิจกรรม</span>
              </h2>
              <p class="text-sm sm:text-base text-slate-600 dark:text-emerald-100/80 leading-relaxed max-w-lg">
                ติดตามข่าวสาร ความเคลื่อนไหว และกิจกรรมสำคัญของ IGENCO
              </p>
            </div>

            <!-- Vertical Timeline List (from Strapi CMS, sorted newest first with 1, 2, 3...) -->
            <div v-if="displayedNews.length" class="relative pl-9 space-y-6">
              <!-- Vertical Line -->
              <div aria-hidden="true" class="absolute left-[11px] top-3 bottom-3 w-px bg-[#00C864]/35 dark:bg-[#00FF88]/25" />

              <div
                v-for="(item, idx) in displayedNews"
                :key="newsPath(item)"
                class="relative group cursor-pointer"
                @mouseenter="activeNewsIndex = idx"
                @click="activeNewsIndex = idx"
              >
                <!-- Numbered Timeline Node (1, 2, 3...) -->
                <span
                  aria-hidden="true"
                  :class="[
                    'absolute -left-9 top-0.5 w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-mono font-bold transition-all duration-250 border',
                    activeNewsIndex === idx
                      ? 'bg-[#00C864] text-white border-[#00C864] ring-4 ring-[#00C864]/20 dark:bg-[#00FF88] dark:text-[#022C22] dark:border-[#00FF88] dark:ring-[#00FF88]/20 scale-105'
                      : 'bg-white text-[#022C22] border-slate-300 dark:bg-[#0a1914] dark:text-emerald-200 dark:border-white/25 group-hover:border-[#00C864] group-hover:text-[#00C864]'
                  ]"
                >
                  {{ (currentPage - 1) * itemsPerPage + idx + 1 }}
                </span>

                <div class="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
                  <span
                    :class="[
                      'text-xs font-mono font-semibold shrink-0 w-28 transition-colors',
                      activeNewsIndex === idx
                        ? 'text-[#00A854] dark:text-[#00FF88]'
                        : 'text-slate-500 dark:text-emerald-200/65'
                    ]"
                  >
                    {{ item.date }}
                  </span>

                  <div class="flex-1 min-w-0">
                    <NuxtLink
                      :to="newsPath(item)"
                      :class="[
                        'text-sm sm:text-[15px] font-bold leading-snug transition-colors hover:text-[#00C864] dark:hover:text-[#00FF88]',
                        activeNewsIndex === idx
                          ? 'text-[#022C22] dark:text-white'
                          : 'text-slate-700 dark:text-emerald-100/80'
                      ]"
                    >
                      {{ item.title }}
                    </NuxtLink>
                  </div>
                </div>
              </div>
            </div>

            <!-- Empty State -->
            <div v-else class="py-8 text-sm text-slate-500 dark:text-emerald-200/70">
              ไม่พบข่าวสารในหมวดหมู่นี้
              <button
                type="button"
                class="ml-2 font-bold text-[#00C864] hover:underline cursor-pointer"
                @click="selectCategory('ทั้งหมด')"
              >
                ดูทั้งหมด
              </button>
            </div>

            <!-- Bottom Actions: View All CTA (/news) + Page Switcher -->
            <div class="flex flex-wrap items-center gap-3 pt-2">
              <NuxtLink
                to="/news"
                class="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-bold bg-gradient-to-r from-[#00C864] to-[#00A854] hover:opacity-95 text-white dark:from-[#00C864] dark:to-[#00FF88] dark:text-[#022C22] shadow-[0_10px_25px_rgba(0,200,100,0.28)] active:scale-95 transition-all"
              >
                <span>ดูข่าวทั้งหมด ({{ activeNewsList.length }})</span>
                <ArrowRight class="w-4 h-4" />
              </NuxtLink>

              <div
                v-if="totalPages > 1"
                class="inline-flex items-center gap-1.5 p-1 rounded-full bg-white/90 dark:bg-white/5 border border-emerald-200/80 dark:border-white/15 shadow-sm"
              >
                <button
                  type="button"
                  :disabled="currentPage === 1"
                  aria-label="ข่าวชุดก่อนหน้า"
                  class="w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer disabled:opacity-30 text-[#022C22] dark:text-white hover:bg-[#00C864] hover:text-white dark:hover:bg-[#00FF88] dark:hover:text-[#022C22]"
                  @click="prevPage"
                >
                  <ChevronLeft class="w-4 h-4" />
                </button>
                <span class="text-xs font-mono font-bold px-2 text-slate-700 dark:text-emerald-100 select-none">
                  {{ currentPage }} / {{ totalPages }}
                </span>
                <button
                  type="button"
                  :disabled="currentPage === totalPages"
                  aria-label="ข่าวชุดถัดไป"
                  class="w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer disabled:opacity-30 text-[#022C22] dark:text-white hover:bg-[#00C864] hover:text-white dark:hover:bg-[#00FF88] dark:hover:text-[#022C22]"
                  @click="nextPage"
                >
                  <ChevronRight class="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <!-- Right Column: Asymmetric 3-Photo Showcase Collage -->
          <div v-if="featuredNews" class="lg:col-span-7 relative">
            <!-- Emerald Accent Backing Shape -->
            <div
              aria-hidden="true"
              class="hidden sm:block absolute top-6 right-2 lg:right-4 w-[78%] h-[70%] rounded-3xl bg-gradient-to-br from-[#00C864]/35 via-[#00A854]/45 to-[#022C22]/85 -rotate-2 pointer-events-none"
            />

            <div class="relative z-10 space-y-4 sm:space-y-5">
              <!-- Top Large Featured Photo Card with < > News Switcher -->
              <div class="relative ml-auto w-full sm:w-[90%]">
                <NuxtLink
                  :to="newsPath(featuredNews)"
                  class="block relative aspect-[16/10] rounded-2xl sm:rounded-3xl overflow-hidden ring-1 ring-slate-200/80 dark:ring-white/15 shadow-[0_20px_50px_rgba(15,23,42,0.16)] group"
                >
                  <Transition name="news-page" mode="out-in">
                    <img
                      :key="featuredNews.image"
                      :src="featuredNews.image"
                      :alt="featuredNews.title"
                      class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    >
                  </Transition>
                  <div
                    class="absolute inset-0 pointer-events-none"
                    style="background: linear-gradient(to top, rgba(2, 22, 14, 0.92) 0%, rgba(2, 22, 14, 0.55) 42%, transparent 78%);"
                  />
                  <div class="absolute inset-x-0 bottom-0 p-5 sm:p-7 flex items-end justify-between gap-4">
                    <div class="space-y-1.5 min-w-0">
                      <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#00C864] text-[#022C22]">
                        {{ featuredNews.category }}
                      </span>
                      <h3 class="text-lg sm:text-2xl font-extrabold text-white leading-snug line-clamp-2 drop-shadow-sm">
                        {{ featuredNews.title }}
                      </h3>
                    </div>
                    <span class="w-10 h-10 rounded-full border border-white/60 bg-white/15 group-hover:bg-[#00C864] group-hover:border-[#00C864] text-white group-hover:text-[#022C22] flex items-center justify-center shrink-0 transition-all backdrop-blur-sm">
                      <ArrowRight class="w-4 h-4" />
                    </span>
                  </div>
                </NuxtLink>

                <!-- Continuous < > Switcher Buttons directly on the Large Photo -->
                <div v-if="filteredNews.length > 1" class="pointer-events-none absolute inset-x-3 sm:inset-x-4 top-1/2 -translate-y-1/2 flex items-center justify-between z-20">
                  <button
                    type="button"
                    aria-label="ข่าวก่อนหน้า"
                    title="ข่าวก่อนหน้า"
                    class="pointer-events-auto w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#022C22]/75 hover:bg-[#00C864] text-white hover:text-[#022C22] border border-white/30 backdrop-blur-md flex items-center justify-center shadow-lg transition-all active:scale-90 cursor-pointer"
                    @click.prevent.stop="cycleFeaturedNews(-1)"
                  >
                    <ChevronLeft class="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="ข่าวถัดไป"
                    title="ข่าวถัดไป"
                    class="pointer-events-auto w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#022C22]/75 hover:bg-[#00C864] text-white hover:text-[#022C22] border border-white/30 backdrop-blur-md flex items-center justify-center shadow-lg transition-all active:scale-90 cursor-pointer"
                    @click.prevent.stop="cycleFeaturedNews(1)"
                  >
                    <ChevronRight class="w-5 h-5" />
                  </button>
                </div>

                <!-- News Number & Counter Pills -->
                <div class="pointer-events-none absolute top-4 left-4 z-20 px-2.5 py-1 rounded-full bg-[#00C864] text-white text-xs font-mono font-bold shadow">
                  #{{ currentGlobalIndex + 1 }}
                </div>
                <div
                  v-if="filteredNews.length > 1"
                  class="pointer-events-none absolute top-4 right-4 z-20 px-2.5 py-1 rounded-full bg-[#022C22]/80 text-white text-[11px] font-mono font-bold border border-white/25 backdrop-blur-md"
                >
                  {{ String(currentGlobalIndex + 1).padStart(2, '0') }} / {{ String(filteredNews.length).padStart(2, '0') }}
                </div>
              </div>

              <!-- Bottom Row: 2 Secondary Collage Cards (Borderless + Clean Caption Strip Below Photo) -->
              <div v-if="secondaryNews.length" class="grid grid-cols-2 gap-4 sm:gap-5 w-full sm:w-[92%]">
                <NuxtLink
                  v-for="item in secondaryNews"
                  :key="newsPath(item)"
                  :to="newsPath(item)"
                  class="rounded-2xl overflow-hidden bg-white dark:bg-[#0a1914] ring-1 ring-slate-200/90 dark:ring-white/15 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all group flex flex-col"
                >
                  <div class="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                    <img
                      :src="item.image"
                      :alt="item.title"
                      class="w-full h-full object-cover brightness-[1.04] contrast-[1.02] group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    >
                    <span class="absolute top-2.5 left-2.5 w-6 h-6 rounded-full bg-[#022C22]/80 text-white text-[11px] font-mono font-bold flex items-center justify-center backdrop-blur-sm">
                      {{ filteredNews.indexOf(item) + 1 }}
                    </span>
                  </div>
                  <div class="p-3 sm:p-3.5 border-t border-slate-100 dark:border-white/10">
                    <p class="text-xs sm:text-sm font-bold text-[#022C22] dark:text-white group-hover:text-[#00C864] dark:group-hover:text-[#00FF88] line-clamp-1 transition-colors">
                      {{ item.title }}
                    </p>
                  </div>
                </NuxtLink>
              </div>
            </div>
          </div>
        </div>

        <!-- =========================================================
             EXPANDED VIEW: ALL NEWS GRID (when clicking "ดูข่าวทั้งหมด")
        ========================================================== -->
        <div v-else key="all-news-grid" class="space-y-8">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div class="text-xs font-bold text-[#00C864] dark:text-[#00FF88]">
                อัปเดตล่าสุด ({{ activeNewsList.length }} รายการ)
              </div>
              <h2 class="font-display font-black text-2xl sm:text-3xl text-[#022C22] dark:text-white">
                ข่าวสารและกิจกรรมทั้งหมด
              </h2>
            </div>
            <button
              type="button"
              class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold bg-white dark:bg-white/10 border border-emerald-200 dark:border-white/20 text-[#022C22] dark:text-white hover:border-[#00C864] transition-all cursor-pointer self-start"
              @click="showAllGrid = false"
            >
              <LayoutGrid class="w-4 h-4 text-[#00C864] dark:text-[#00FF88]" />
              <span>กลับสู่มุมมองไทม์ไลน์</span>
            </button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <NuxtLink
              v-for="item in activeNewsList"
              :key="newsPath(item)"
              :to="newsPath(item)"
              class="rounded-2xl bg-white dark:bg-[#0a1914] border border-slate-200 dark:border-white/15 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col justify-between group"
            >
              <div>
                <div class="relative aspect-[16/10] overflow-hidden bg-slate-100">
                  <img
                    :src="item.image"
                    :alt="item.title"
                    class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  >
                  <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-[#022C22]/85 text-white">
                    {{ item.category }}
                  </span>
                </div>
                <div class="p-5 space-y-2">
                  <div class="text-xs font-mono text-slate-500 dark:text-emerald-200/70">
                    {{ item.date }} • {{ item.readTime }}
                  </div>
                  <h3 class="text-base sm:text-lg font-extrabold text-[#022C22] dark:text-white group-hover:text-[#00C864] dark:group-hover:text-[#00FF88] transition-colors leading-snug">
                    {{ item.title }}
                  </h3>
                  <p class="text-xs text-slate-600 dark:text-emerald-100/75 line-clamp-2 leading-relaxed">
                    {{ item.summary }}
                  </p>
                </div>
              </div>
              <div class="px-5 pb-5 pt-2 flex items-center gap-1.5 text-xs font-bold text-[#00C864] dark:text-[#00FF88]">
                <span>อ่านบทความเต็ม</span>
                <ArrowRight class="w-3.5 h-3.5" />
              </div>
            </NuxtLink>
          </div>
        </div>
      </Transition>
    </div>
  </section>
</template>

<style scoped>
.news-page-enter-active,
.news-page-leave-active {
  transition: opacity 0.2s ease-out, transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}
.news-page-enter-from {
  opacity: 0;
  transform: translateY(12px) scale(0.99);
}
.news-page-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.99);
}
</style>
