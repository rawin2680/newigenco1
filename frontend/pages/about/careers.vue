<script setup lang="ts">
const { t } = useI18n()
const { $i18n } = useNuxtApp()
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import AppHeader from '~/components/AppHeader.vue'
import ContactFooter from '~/components/ContactFooter.vue'
import {
  Briefcase,
  ArrowLeft,
  ArrowUpRight,
  Sparkles,
  Laptop,
  ShieldCheck,
  Search,
  LayoutGrid,
  ListTree,
  Mail,
  Phone,
  Award,
  Code2,
  Cpu,
  CheckCircle2,
  X
} from 'lucide-vue-next'
import { mergeCareersPage } from '~/shared/careersPage'
import { translatePageDefaults } from '~/shared/pageDefaultsI18n'
import type { NewsBlock } from '~/shared/newsBlocks'
import { useLiveRefresh } from '~/composables/useLiveRefresh'

const { data: fetchedCareers, refresh: refreshCareers } = await useAsyncData(`careers-page-content-${$i18n.locale.value}`, () =>
  $fetch<{ data: unknown }>('/api/careers-page', { query: { locale: $i18n.locale.value } })
)
const careersContent = computed(() => translatePageDefaults(mergeCareersPage(fetchedCareers.value?.data), $i18n.locale.value))
useLiveRefresh(async () => { await refreshCareers() })

useHead({
  title: t('careersPage.metaTitle'),
  meta: [
    {
      name: 'description',
      content: t('careersPage.metaDesc')
    }
  ]
})

const quickHighlights = [
  { icon: Briefcase, value: t('careersPage.s1v'), label: 'PM · SA/SE · Programmer · Implementer', accent: false },
  { icon: Award, value: t('careersPage.s2v'), label: t('careersPage.s2'), accent: true },
  { icon: Mail, value: t('careersPage.s3v'), label: t('careersPage.s3'), accent: false },
  { icon: Phone, value: '0-2523-3559', label: t('careersPage.hr'), accent: true }
]

interface CareerSection {
  id: string
  title: string
  category: 'position' | 'benefit' | 'info'
  badge: string
  summary: string
  blocks: NewsBlock[]
  icon: any
  color: string
}

function inferSectionMeta(title: string): Pick<CareerSection, 'category' | 'badge' | 'icon' | 'color'> {
  const t = title.toLowerCase()
  if (['สวัสดิการ', 'benefit', '福利'].some(k => t.includes(k))) {
    return { category: 'benefit', badge: 'BENEFITS', icon: Award, color: '#0EA5E9' }
  }
  if (['ติดต่อ', 'ร่วมงาน', 'contact', 'join', '联系', '加入'].some(k => t.includes(k))) {
    return { category: 'info', badge: 'HR CONTACT', icon: Mail, color: '#8B5CF6' }
  }
  if (t.includes('manager')) {
    return { category: 'position', badge: 'OPEN POSITION', icon: Briefcase, color: '#00C864' }
  }
  if (t.includes('analyst') || t.includes('engineer')) {
    return { category: 'position', badge: 'OPEN POSITION', icon: Cpu, color: '#00A854' }
  }
  if (t.includes('programmer')) {
    return { category: 'position', badge: 'OPEN POSITION', icon: Code2, color: '#00C864' }
  }
  return { category: 'position', badge: 'OPEN POSITION', icon: Laptop, color: '#00C864' }
}

const careerSections = computed<CareerSection[]>(() => {
  const result: CareerSection[] = []
  let current: CareerSection | null = null

  for (const block of careersContent.value.blocks) {
    if (!block.visible) continue
    if (block.type === 'heading' && block.data.title.trim()) {
      const meta = inferSectionMeta(block.data.title)
      current = {
        id: block.id,
        title: block.data.title.trim(),
        category: meta.category,
        badge: meta.badge,
        summary: '',
        blocks: [block],
        icon: meta.icon,
        color: meta.color
      }
      result.push(current)
    } else {
      if (!current) {
        current = {
          id: 'careers-general',
          title: t('careersPage.general'),
          category: 'info',
          badge: 'CAREERS INFO',
          summary: '',
          blocks: [],
          icon: Sparkles,
          color: '#00C864'
        }
        result.push(current)
      }
      current.blocks.push(block)
      if (!current.summary && block.type === 'paragraph' && block.data.text.trim()) {
        const plain = block.data.text
          .replace(/\*\*/g, '')
          .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
          .split('\n')
          .find(line => line.trim().length > 0) || ''
        current.summary = plain.trim()
      }
    }
  }
  return result
})

const activeFilter = ref<'all' | 'position' | 'benefit' | 'info'>('all')
const searchQuery = ref('')
const viewMode = ref<'grid' | 'list'>('grid')
const activeModalSection = ref<CareerSection | null>(null)

const filteredSections = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return careerSections.value.filter(sec => {
    if (activeFilter.value !== 'all' && sec.category !== activeFilter.value) return false
    if (!q) return true
    if (sec.title.toLowerCase().includes(q) || sec.summary.toLowerCase().includes(q)) return true
    return sec.blocks.some(b =>
      (b.data.title || '').toLowerCase().includes(q) ||
      (b.data.text || '').toLowerCase().includes(q)
    )
  })
})

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && activeModalSection.value) {
    activeModalSection.value = null
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#020c08] text-[#0F172A] dark:text-[#F1F5F9] transition-colors selection:bg-[#00C864] selection:text-[#022C22]">
    <AppHeader />

    <!-- Modern Emerald Hero Banner -->
    <section class="relative pt-28 sm:pt-32 pb-20 sm:pb-24 bg-gradient-to-br from-[#022C22] via-[#044736] to-[#021e17] text-white overflow-hidden">
      <div aria-hidden="true" class="pointer-events-none absolute inset-0 overflow-hidden">
        <div class="absolute -top-24 left-1/4 w-[520px] h-[320px] rounded-full bg-[#00C864]/20 blur-[120px]" />
        <div class="absolute bottom-0 right-[-80px] w-[420px] h-[280px] rounded-full bg-[#00FF88]/15 blur-[110px]" />
      </div>

      <div class="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 space-y-6">
        <!-- Breadcrumb & Sub-nav -->
        <div class="flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-emerald-100/75">
          <div class="flex items-center gap-2">
            <NuxtLink to="/" class="hover:text-[#00FF88] flex items-center gap-1 transition-colors">
              <ArrowLeft class="w-3.5 h-3.5" />
              <span>{{ $t('nav.home') }}</span>
            </NuxtLink>
            <span>/</span>
            <NuxtLink to="/#about" class="hover:text-[#00FF88] transition-colors">{{ $t('nav.about') }}</NuxtLink>
            <span>/</span>
            <span class="text-[#00FF88] font-bold">{{ $t('nav.careers') }}</span>
          </div>

          <div class="hidden sm:flex items-center gap-3 text-[11px]">
            <NuxtLink to="/about/history" class="hover:text-[#00FF88] transition-colors">{{ $t('nav.history') }}</NuxtLink>
            <span>•</span>
            <NuxtLink to="/about/policy" class="hover:text-[#00FF88] transition-colors">{{ $t('nav.policy') }}</NuxtLink>
            <span>•</span>
            <NuxtLink to="/about/organization" class="hover:text-[#00FF88] transition-colors">{{ $t('nav.org') }}</NuxtLink>
          </div>
        </div>

        <div class="max-w-4xl space-y-4 pt-2">
          <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#00FF88]/15 border border-[#00FF88]/30 text-xs font-mono font-bold tracking-[0.18em] uppercase text-[#00FF88]">
            <Briefcase class="w-3.5 h-3.5" />
            <span>{{ $t('careersPage.badge') }}</span>
          </div>
          <h1 class="text-3xl sm:text-5xl lg:text-[3.25rem] font-display font-black tracking-tight text-white leading-[1.15]">
            {{ $t('careersPage.title1') }}<br class="hidden sm:block">
            <span :class="$i18n.locale.value === 'th' ? '' : 'text-[#00FF88]'">{{ $t('careersPage.title2') }}</span> <span v-if="$i18n.locale.value === 'th'" class="text-[#00FF88]">(IGENCO)</span>
          </h1>
          <p class="text-base sm:text-lg text-emerald-100/80 leading-relaxed max-w-3xl">
            {{ $t('careersPage.intro') }}
          </p>
        </div>
      </div>
    </section>

    <main class="flex-1 max-w-[1440px] w-full mx-auto px-5 sm:px-10 lg:px-16 pb-20">
      <!-- Floating Glass Highlights Bar -->
      <div class="relative z-20 -mt-10 sm:-mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-10 sm:mb-12">
        <div
          v-for="stat in quickHighlights"
          :key="stat.label"
          class="rounded-2xl bg-white/95 dark:bg-[#071f16]/95 backdrop-blur-xl border border-emerald-500/20 dark:border-[#00FF88]/20 shadow-[0_12px_32px_rgba(2,44,34,0.08)] dark:shadow-[0_16px_36px_rgba(0,0,0,0.45)] p-5 sm:p-6 space-y-2"
        >
          <div class="flex items-center justify-between">
            <span class="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-[#00FF88]/15 border border-emerald-200 dark:border-[#00FF88]/30 text-[#00A854] dark:text-[#00FF88] flex items-center justify-center">
              <component :is="stat.icon" class="w-4 h-4" />
            </span>
          </div>
          <div
            :class="[
              'text-xl sm:text-2xl lg:text-3xl font-mono font-extrabold tracking-tight',
              stat.accent ? 'text-[#00A854] dark:text-[#00FF88]' : 'text-[#022C22] dark:text-white'
            ]"
          >
            {{ stat.value }}
          </div>
          <div class="text-xs font-medium text-slate-600 dark:text-emerald-100/70">
            {{ stat.label }}
          </div>
        </div>
      </div>

      <!-- Interactive Filter & View Toolbar (Matching /about/organization) -->
      <div class="mb-8 p-4 rounded-2xl bg-white dark:bg-[#071c14] border border-slate-200/90 dark:border-white/10 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="flex flex-wrap items-center gap-1.5">
          <button
            v-for="tab in [
              { key: 'all', label: $t('category.all') },
              { key: 'position', label: $t('careersPage.tabPosition') },
              { key: 'benefit', label: $t('careersPage.tabBenefit') },
              { key: 'info', label: $t('careersPage.tabInfo') }
            ]"
            :key="tab.key"
            type="button"
            :class="[
              'px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer',
              activeFilter === tab.key
                ? 'bg-[#00C864] text-[#022C22] dark:bg-[#00FF88] dark:text-[#020806] shadow-sm'
                : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10'
            ]"
            @click="activeFilter = tab.key as any"
          >
            {{ tab.label }}
          </button>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <div class="relative flex-1 sm:w-64 sm:flex-none">
            <Search class="w-3.5 h-3.5 text-[#00A854] dark:text-[#00FF88] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              v-model="searchQuery"
              type="text"
              :placeholder="$t('careersPage.search')"
              class="w-full pl-8 pr-8 py-2 rounded-xl bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/15 text-xs focus:outline-none focus:border-[#00C864]"
            >
            <button
              v-if="searchQuery"
              type="button"
              class="absolute right-2.5 top-1/2 -translate-y-1/2 opacity-50 hover:opacity-100 cursor-pointer"
              :aria-label="$t('careersPage.clear')"
              @click="searchQuery = ''"
            >
              <X class="w-3.5 h-3.5" />
            </button>
          </div>

          <div class="flex items-center rounded-xl bg-slate-100 dark:bg-white/5 p-1">
            <button
              type="button"
              :class="[
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer',
                viewMode === 'grid' ? 'bg-white dark:bg-[#071c14] text-[#00A854] dark:text-[#00FF88] shadow-sm' : 'opacity-65 hover:opacity-100'
              ]"
              @click="viewMode = 'grid'"
            >
              <LayoutGrid class="w-3.5 h-3.5" />
              <span>{{ $t('careersPage.cardView') }}</span>
            </button>
            <button
              type="button"
              :class="[
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer',
                viewMode === 'list' ? 'bg-white dark:bg-[#071c14] text-[#00A854] dark:text-[#00FF88] shadow-sm' : 'opacity-65 hover:opacity-100'
              ]"
              @click="viewMode = 'list'"
            >
              <ListTree class="w-3.5 h-3.5" />
              <span>{{ $t('careersPage.listView') }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Main Workspace: Interactive Cards + Full Detail View (Left 8) + Sticky Apply & AboutSideNav (Right 4) -->
      <div class="pb-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start border-b border-slate-200/80 dark:border-white/10">
        <!-- Left Column: Position Selector + Spacious Full Details -->
        <div class="lg:col-span-8 space-y-8">
          <div v-if="filteredSections.length === 0" class="p-10 rounded-3xl bg-white dark:bg-[#071c14] border border-slate-200 dark:border-white/10 text-center space-y-2">
            <p class="text-sm font-bold">{{ $t('careersPage.noResult', { q: searchQuery }) }}</p>
            <button type="button" class="text-xs font-bold text-[#00A854] hover:underline cursor-pointer" @click="searchQuery = ''; activeFilter = 'all'">
              {{ $t('careersPage.showAll') }}
            </button>
          </div>

          <template v-else>
            <!-- Selector Cards (Click to Open Modal Immediately) -->
            <div :class="viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 gap-4' : 'space-y-3'">
              <button
                v-for="sec in filteredSections"
                :key="sec.id"
                type="button"
                class="group rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3.5 p-5 shadow-sm bg-white dark:bg-[#071c14] border-slate-200/90 dark:border-white/10 hover:border-[#00C864] hover:shadow-md hover:-translate-y-0.5"
                @click="activeModalSection = sec"
              >
                <span
                  class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border mt-0.5"
                  :style="{ backgroundColor: `${sec.color}15`, borderColor: `${sec.color}35`, color: sec.color }"
                >
                  <component :is="sec.icon" class="w-5 h-5" />
                </span>

                <div class="min-w-0 flex-1 space-y-1.5">
                  <div class="flex items-center justify-between gap-2">
                    <span
                      class="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider"
                      :style="{ backgroundColor: `${sec.color}15`, color: sec.color }"
                    >
                      {{ sec.badge }}
                    </span>
                    <ArrowUpRight class="w-4 h-4 opacity-40 group-hover:opacity-100 group-hover:text-[#00A854] dark:group-hover:text-[#00FF88] transition-all shrink-0" />
                  </div>
                  <h2 class="text-sm sm:text-base font-extrabold text-[#022C22] dark:text-white group-hover:text-[#00A854] dark:group-hover:text-[#00FF88] leading-snug transition-colors">
                    {{ sec.title }}
                  </h2>
                  <p v-if="sec.summary" class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                    {{ sec.summary }}
                  </p>
                </div>
              </button>
            </div>
          </template>
        </div>

        <!-- Right Column: Sticky Quick Apply + AboutSideNav -->
        <div class="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
          <div class="p-6 rounded-3xl bg-gradient-to-br from-emerald-50/90 to-white dark:from-[#062419] dark:to-[#071c14] border border-[#00C864]/30 shadow-sm space-y-4">
            <div class="flex items-center justify-between border-b border-emerald-900/10 dark:border-white/10 pb-3">
              <span class="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00A854] dark:text-[#00FF88]">
                {{ $t('careersPage.applyNow') }}
              </span>
            </div>
            <div class="space-y-1.5">
              <h3 class="text-base font-extrabold text-[#022C22] dark:text-white">
                {{ $t('careersPage.sendResume') }}
              </h3>
              <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {{ $t('careersPage.hr') }}<br>
                {{ $t('careersPage.phone') }}
              </p>
            </div>
            <a
              href="mailto:siraprapa@igenco.co.th?subject=สมัครงาน%20IGENCO"
              class="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#00C864] text-[#022C22] dark:bg-[#00FF88] dark:text-[#020806] font-bold text-xs hover:opacity-90 transition-all shadow-sm"
            >
              <Mail class="w-3.5 h-3.5" />
              <span>siraprapa@igenco.co.th</span>
            </a>
          </div>

          <AboutSideNav />
        </div>
      </div>

      <!-- Navigation Footer -->
      <div class="pt-10 flex flex-wrap items-center justify-between gap-4">
        <NuxtLink
          to="/about/pdpa"
          class="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#00C864] text-[#022C22] dark:bg-[#00FF88] dark:text-[#020806] font-bold text-sm hover:opacity-90 transition-all shadow-md"
        >
          <span>{{ $t('careersPage.next') }}</span>
          <ArrowUpRight class="w-4 h-4" />
        </NuxtLink>
        <NuxtLink
          to="/about/organization"
          class="px-4 py-2.5 rounded-full border border-slate-300 dark:border-white/15 text-xs font-mono font-semibold hover:border-[#00C864] transition-colors"
        >
          {{ $t('careersPage.back') }}
        </NuxtLink>
      </div>
    </main>

    <ContactFooter />

    <!-- Modal Popup on Card Click -->
    <Teleport to="body">
      <div
        v-if="activeModalSection"
        class="fixed inset-0 z-[100] bg-black/70 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
        role="dialog"
        aria-modal="true"
        @click="activeModalSection = null"
      >
        <div
          class="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-3xl bg-white dark:bg-[#071c14] border border-[#00C864]/35 shadow-2xl overflow-hidden my-auto"
          @click.stop
        >
          <!-- Modal Header -->
          <div class="px-6 py-4 border-b border-slate-200/80 dark:border-white/10 flex items-center justify-between gap-3 shrink-0 bg-emerald-50/40 dark:bg-white/[0.02]">
            <div class="flex items-center gap-3 min-w-0">
              <span
                class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
                :style="{ backgroundColor: `${activeModalSection.color}15`, borderColor: `${activeModalSection.color}35`, color: activeModalSection.color }"
              >
                <component :is="activeModalSection.icon" class="w-5 h-5" />
              </span>
              <div class="min-w-0">
                <div class="text-[10px] font-mono font-bold uppercase tracking-wider text-[#00A854] dark:text-[#00FF88]">
                  {{ activeModalSection.badge }}
                </div>
                <h3 class="text-base sm:text-lg font-extrabold text-[#022C22] dark:text-white truncate">
                  {{ activeModalSection.title }}
                </h3>
              </div>
            </div>

            <button
              type="button"
              class="p-2 rounded-xl bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 cursor-pointer transition-colors shrink-0"
              :aria-label="$t('careersPage.close')"
              @click="activeModalSection = null"
            >
              <X class="w-4 h-4" />
            </button>
          </div>

          <!-- Modal Body -->
          <div class="p-6 sm:p-8 overflow-y-auto space-y-4">
            <NewsBlockArticle :blocks="activeModalSection.blocks" />
          </div>

          <!-- Modal Footer -->
          <div class="px-6 py-4 border-t border-slate-200/80 dark:border-white/10 flex flex-wrap items-center justify-between gap-3 shrink-0 bg-slate-50/70 dark:bg-black/20">
            <span class="text-xs text-slate-500 dark:text-slate-400">
              {{ $t('careersPage.hrContact') }}
            </span>
            <div class="flex items-center gap-2">
              <button
                type="button"
                class="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/15 text-xs font-bold cursor-pointer hover:bg-black/5 dark:hover:bg-white/10"
                @click="activeModalSection = null"
              >
                {{ $t('careersPage.close') }}
              </button>
              <a
                :href="`mailto:siraprapa@igenco.co.th?subject=${encodeURIComponent('สมัครงาน: ' + activeModalSection.title)}`"
                class="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#00C864] text-[#022C22] dark:bg-[#00FF88] dark:text-[#020806] font-bold text-xs hover:opacity-90 transition-all shadow-sm"
              >
                <Mail class="w-3.5 h-3.5" />
                <span>{{ $t('careersPage.applyThis') }}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
