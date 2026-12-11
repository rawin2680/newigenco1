<script setup lang="ts">
const { t } = useSiteText()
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
import { localizedPageContent } from '~/shared/contentTranslations'
import type { NewsBlock } from '~/shared/newsBlocks'
import { useLiveRefresh } from '~/composables/useLiveRefresh'

const { data: fetchedCareers, refresh: refreshCareers } = await useAsyncData('careers-page-content', () =>
  $fetch<{ data: unknown }>('/api/careers-page')
)
const { locale } = useLocale()
const careersSource = computed(() => mergeCareersPage(fetchedCareers.value?.data))
const careersContent = computed(() => localizedPageContent(careersSource.value, locale.value))
useLiveRefresh(async () => { await refreshCareers() })

useHead({
  title: 'สมัครงาน (Interactive Careers) - บริษัท ไอเจนโก้ จำกัด (IGENCO)',
  meta: [
    {
      name: 'description',
      content: 'ร่วมงานกับบริษัท ไอเจนโก้ จำกัด (IGENCO) ตำแหน่ง Project Manager, System Analyst, Programmer, Implementer พร้อมสวัสดิการครบครัน ส่ง Resume ทาง siraprapa@igenco.co.th'
    }
  ]
})

const quickHighlights = [
  { icon: Briefcase, value: '4 ตำแหน่ง', label: 'PM · SA/SE · Programmer · Implementer', accent: false },
  { icon: Award, value: '8 สวัสดิการ', label: 'ประกัน กองทุนสำรองฯ ทุนศึกษา โบนัส', accent: true },
  { icon: Mail, value: 'ออนไลน์ 100%', label: 'ส่ง Resume ทาง E-mail ไม่ต้องเดินทาง', accent: false },
  { icon: Phone, value: '0-2523-3559', label: 'ฝ่ายบุคคล: คุณศิรประภา เพชรทิม', accent: true }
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
  if (t.includes('สวัสดิการ')) {
    return { category: 'benefit', badge: 'BENEFITS', icon: Award, color: '#0EA5E9' }
  }
  if (t.includes('ติดต่อ') || t.includes('ร่วมงาน')) {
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

  for (const [index, block] of careersContent.value.blocks.entries()) {
    if (!block.visible) continue
    if (block.type === 'heading' && block.data.title.trim()) {
      const meta = inferSectionMeta(careersSource.value.blocks[index]?.data.title ?? block.data.title)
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
          title: 'ข้อมูลการสมัครงาน',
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
const activeModalId = ref<string | null>(null)
const activeModalSection = computed(() => careerSections.value.find(section => section.id === activeModalId.value))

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
    activeModalId.value = null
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
              <span>หน้าแรก</span>
            </NuxtLink>
            <span>/</span>
            <NuxtLink to="/#about" class="hover:text-[#00FF88] transition-colors">เกี่ยวกับเรา</NuxtLink>
            <span>/</span>
            <span class="text-[#00FF88] font-bold">สมัครงาน</span>
          </div>

          <div class="hidden sm:flex items-center gap-3 text-[11px]">
            <NuxtLink to="/about/history" class="hover:text-[#00FF88] transition-colors">ประวัติความเป็นมา</NuxtLink>
            <span>•</span>
            <NuxtLink to="/about/policy" class="hover:text-[#00FF88] transition-colors">นโยบายบริษัท</NuxtLink>
            <span>•</span>
            <NuxtLink to="/about/organization" class="hover:text-[#00FF88] transition-colors">แผนผังการบริหาร</NuxtLink>
          </div>
        </div>

        <div class="max-w-4xl space-y-4 pt-2">
          <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#00FF88]/15 border border-[#00FF88]/30 text-xs font-mono font-bold tracking-[0.18em] uppercase text-[#00FF88]">
            <BrandIcon name="briefcase" class="w-3.5 h-3.5" />
            <span>CAREERS AT IGENCO // สมัครงานและร่วมงานกับเรา</span>
          </div>
          <h1 class="text-3xl sm:text-5xl lg:text-[3.25rem] font-display font-black tracking-tight text-white leading-[1.15]">
            {{ t('careersAndBenefits') }}<br class="hidden sm:block">
            {{ t('companyName') }} <span class="text-[#00FF88]">(IGENCO)</span>
          </h1>
          <p class="text-base sm:text-lg text-emerald-100/80 leading-relaxed max-w-3xl">
            คลิกเลือกตำแหน่งงานที่สนใจเพื่อดูหน้าที่ความรับผิดชอบและคุณสมบัติ หรือส่ง Resume ทาง E-mail: siraprapa@igenco.co.th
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
              { key: 'all', label: 'ทั้งหมด' },
              { key: 'position', label: 'ตำแหน่งงานที่เปิดรับ' },
              { key: 'benefit', label: 'สวัสดิการ' },
              { key: 'info', label: 'ข้อมูลติดต่อสมัครงาน' }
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
              placeholder="ค้นหาตำแหน่ง, ทักษะ, สวัสดิการ..."
              class="w-full pl-8 pr-16 py-2 rounded-xl bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/15 text-xs focus:outline-none focus:border-[#00C864]"
            >
            <VoiceInputButton search @transcript="searchQuery = $event" />
            <button
              v-if="searchQuery"
              type="button"
              class="absolute right-10 top-1/2 -translate-y-1/2 opacity-50 hover:opacity-100 cursor-pointer"
              aria-label="ล้างคำค้นหา"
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
              <BrandIcon name="grid" class="w-3.5 h-3.5" />
              <span>มุมมองการ์ด</span>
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
              <span>มุมมองรายการ</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Main Workspace: Interactive Cards + Full Detail View (Left 8) + Sticky Apply & AboutSideNav (Right 4) -->
      <div class="pb-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start border-b border-slate-200/80 dark:border-white/10">
        <!-- Left Column: Position Selector + Spacious Full Details -->
        <div class="lg:col-span-8 space-y-8">
          <div v-if="filteredSections.length === 0" class="p-10 rounded-3xl bg-white dark:bg-[#071c14] border border-slate-200 dark:border-white/10 text-center space-y-2">
            <p class="text-sm font-bold">ไม่พบตำแหน่งหรือข้อมูลที่ตรงกับ "{{ searchQuery }}"</p>
            <button type="button" class="text-xs font-bold text-[#00A854] hover:underline cursor-pointer" @click="searchQuery = ''; activeFilter = 'all'">
              แสดงข้อมูลทั้งหมด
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
                @click="activeModalId = sec.id"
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
        <div class="lg:col-span-4 space-y-6 lg:sticky lg:top-32">
          <div class="p-6 rounded-3xl bg-gradient-to-br from-emerald-50/90 to-white dark:from-[#062419] dark:to-[#071c14] border border-[#00C864]/30 shadow-sm space-y-4">
            <div class="flex items-center justify-between border-b border-emerald-900/10 dark:border-white/10 pb-3">
              <span class="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00A854] dark:text-[#00FF88]">
                APPLY NOW // สมัครงานออนไลน์
              </span>
            </div>
            <div class="space-y-1.5">
              <h3 class="text-base font-extrabold text-[#022C22] dark:text-white">
                ส่ง Resume ทาง E-mail
              </h3>
              <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                ฝ่ายบุคคล: คุณศิรประภา เพชรทิม<br>
                โทร: 0-2523-3559 / 063-5254850
              </p>
            </div>
            <a
              href="mailto:siraprapa@igenco.co.th?subject=สมัครงาน%20IGENCO"
              class="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#00C864] text-[#022C22] dark:bg-[#00FF88] dark:text-[#020806] font-bold text-xs hover:opacity-90 transition-all shadow-sm"
            >
              <BrandIcon name="mail" class="w-3.5 h-3.5" />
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
          <span>อ่านการคุ้มครองข้อมูลส่วนบุคคล (PDPA) ต่อไป</span>
          <ArrowUpRight class="w-4 h-4" />
        </NuxtLink>
        <NuxtLink
          to="/about/organization"
          class="px-4 py-2.5 rounded-full border border-slate-300 dark:border-white/15 text-xs font-mono font-semibold hover:border-[#00C864] transition-colors"
        >
          ย้อนกลับไปแผนผังการบริหาร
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
        @click="activeModalId = null"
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
              aria-label="ปิดหน้าต่าง"
              @click="activeModalId = null"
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
              ติดต่อฝ่ายบุคคล: 0-2523-3559 · siraprapa@igenco.co.th
            </span>
            <div class="flex items-center gap-2">
              <button
                type="button"
                class="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/15 text-xs font-bold cursor-pointer hover:bg-black/5 dark:hover:bg-white/10"
                @click="activeModalId = null"
              >
                ปิดหน้าต่าง
              </button>
              <a
                :href="`mailto:siraprapa@igenco.co.th?subject=${encodeURIComponent('สมัครงาน: ' + activeModalSection.title)}`"
                class="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#00C864] text-[#022C22] dark:bg-[#00FF88] dark:text-[#020806] font-bold text-xs hover:opacity-90 transition-all shadow-sm"
              >
                <BrandIcon name="mail" class="w-3.5 h-3.5" />
                <span>ส่ง E-mail สมัครตำแหน่งนี้</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
