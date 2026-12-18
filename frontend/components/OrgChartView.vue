<script setup lang="ts">
const { tr } = useSiteText()
import {
  Building2,
  Briefcase,
  TrendingUp,
  Cpu,
  Users,
  UserCheck,
  ShoppingCart,
  Calculator,
  Megaphone,
  Award,
  Laptop,
  Layers,
  Network,
  Server,
  ShieldCheck,
  CheckCircle2,
  X
} from 'lucide-vue-next'
import type { OrganizationPageContent, OrgIconKey } from '~/shared/organizationPage'

const props = defineProps<{
  content: Omit<OrganizationPageContent, 'translations'>
  compact?: boolean
}>()

const iconMap: Record<OrgIconKey, any> = {
  Building2,
  Briefcase,
  TrendingUp,
  Cpu,
  Users,
  UserCheck,
  ShoppingCart,
  Calculator,
  Megaphone,
  Award,
  Laptop,
  Layers,
  Network,
  Server,
  ShieldCheck
}

function resolveIcon(key?: string) {
  if (key && key in iconMap) return iconMap[key as OrgIconKey]
  return Users
}

const failedImages = ref<Record<string, boolean>>({})

function markImageError(key: string) {
  failedImages.value = { ...failedImages.value, [key]: true }
}

type SelectedItem = {
  key: string
  badge: string
  title: string
  subtitle: string
  desc: string
  responsibilities: string[]
  image?: string
  icon?: OrgIconKey
  color: string
}

const selectedItem = ref<SelectedItem | null>(null)

function selectCeo() {
  selectedItem.value = {
    key: 'ceo',
    badge: props.content.ceo.badge || 'EXECUTIVE LEADERSHIP',
    title: props.content.ceo.title,
    subtitle: tr(props.content.ceo.en),
    desc: props.content.ceo.desc,
    responsibilities: props.content.ceo.responsibilities || [],
    image: props.content.ceo.image,
    icon: props.content.ceo.icon,
    color: '#00A854'
  }
}

function selectDivision(div: OrganizationPageContent['divisions'][number], idx: number) {
  selectedItem.value = {
    key: `div-${div.id}`,
    badge: `${tr('สายงานที่')} ${String(idx + 1).padStart(2, '0')}`,
    title: div.title,
    subtitle: tr(div.en),
    desc: div.desc,
    responsibilities: div.responsibilities || [],
    image: div.image,
    icon: div.icon,
    color: div.color || '#00C864'
  }
}

function selectDepartment(
  dept: OrganizationPageContent['divisions'][number]['departments'][number],
  div: OrganizationPageContent['divisions'][number]
) {
  selectedItem.value = {
    key: `dept-${dept.id}`,
    badge: div.shortTitle || div.title,
    title: dept.name,
    subtitle: tr(dept.en),
    desc: dept.desc,
    responsibilities: dept.responsibilities || [],
    image: dept.image,
    icon: dept.icon,
    color: div.color || '#00C864'
  }
}

const divisionGridClass = computed(() => {
  if (props.compact) return 'grid-cols-1'
  const count = props.content.divisions.length
  if (count <= 1) return 'grid-cols-1 max-w-md mx-auto'
  if (count === 2) return 'grid-cols-1 md:grid-cols-2'
  if (count === 4) return 'grid-cols-1 md:grid-cols-2 xl:grid-cols-4'
  return 'grid-cols-1 lg:grid-cols-3'
})
</script>

<template>
  <div class="space-y-4">
    <!-- Compact Single-Screen Org Chart -->
    <div
      class="rounded-3xl border border-emerald-500/20 bg-gradient-to-b from-emerald-50/50 via-white to-slate-50/60 p-4 shadow-sm dark:border-emerald-400/15 dark:from-slate-900/90 dark:via-slate-900/80 dark:to-slate-950/90 sm:p-6"
    >
      <div class="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span class="font-bold">{{ tr('คลิกที่ตำแหน่งหรือฝ่ายใดก็ได้เพื่อดูหน้าที่ความรับผิดชอบ') }}</span>
        <span class="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
          1 {{ tr('ผู้บริหาร') }} · {{ content.divisions.length }} {{ tr('สายงาน') }} ·
          {{ content.divisions.reduce((s, d) => s + d.departments.length, 0) }} {{ tr('ฝ่าย') }}
        </span>
      </div>

      <!-- Tier 1: CEO Node -->
      <div class="flex flex-col items-center">
        <button
          type="button"
          class="group relative flex w-full max-w-sm items-center gap-3.5 rounded-2xl border-2 bg-white p-3.5 text-left shadow-md transition hover:-translate-y-0.5 hover:shadow-lg dark:bg-slate-900 cursor-pointer"
          :class="
            selectedItem?.key === 'ceo'
              ? 'border-[#00A854] ring-4 ring-emerald-500/15'
              : 'border-emerald-500/35 hover:border-[#00A854]'
          "
          @click="selectCeo"
        >
          <div
            class="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-emerald-500/30 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
          >
            <img
              v-if="content.ceo.image && !failedImages['ceo']"
              :src="content.ceo.image"
              :alt="content.ceo.title"
              class="h-full w-full object-cover"
              @error="markImageError('ceo')"
            />
            <component :is="resolveIcon(content.ceo.icon)" v-else class="size-7" />
          </div>
          <div class="min-w-0 flex-1">
            <span class="inline-block rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-extrabold tracking-wider text-emerald-700 dark:text-emerald-300">
              {{ content.ceo.badge || 'CEO' }}
            </span>
            <h2 class="mt-0.5 truncate font-display text-base font-black text-slate-900 dark:text-white">
              {{ content.ceo.title }}
            </h2>
            <p v-if="content.ceo.en" class="truncate text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {{ tr(content.ceo.en) }}
            </p>
          </div>
        </button>

        <!-- Vertical stem from CEO -->
        <div v-if="content.divisions.length" class="h-6 w-0.5 bg-emerald-500/45" aria-hidden="true" />
      </div>

      <!-- Horizontal Connector Bar (Desktop) -->
      <div
        v-if="content.divisions.length > 1 && !compact"
        class="relative mx-auto hidden h-4 w-[68%] lg:block"
        aria-hidden="true"
      >
        <div class="absolute inset-x-0 top-0 h-0.5 bg-emerald-500/35" />
        <div class="absolute left-0 top-0 h-4 w-0.5 bg-emerald-500/35" />
        <div class="absolute left-1/2 top-0 h-4 w-0.5 -translate-x-1/2 bg-emerald-500/35" />
        <div class="absolute right-0 top-0 h-4 w-0.5 bg-emerald-500/35" />
      </div>

      <!-- Tier 2 & 3: Divisions Side-by-Side with their Departments -->
      <div class="grid gap-4" :class="divisionGridClass">
        <div
          v-for="(div, divIdx) in content.divisions"
          :key="div.id"
          class="flex flex-col rounded-2xl border border-slate-200/90 bg-white/90 p-3.5 shadow-xs dark:border-slate-800 dark:bg-slate-900/90"
        >
          <!-- Division Node -->
          <button
            type="button"
            class="group flex w-full items-center gap-3 rounded-xl border-l-4 bg-slate-50/90 p-3 text-left transition hover:bg-white hover:shadow-sm dark:bg-slate-800/75 dark:hover:bg-slate-800 cursor-pointer"
            :class="selectedItem?.key === `div-${div.id}` ? 'ring-2 ring-emerald-500/40 bg-white dark:bg-slate-800' : ''"
            :style="{ borderLeftColor: div.color || '#00C864' }"
            @click="selectDivision(div, divIdx)"
          >
            <div
              class="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"
            >
              <img
                v-if="div.image && !failedImages[`div-${div.id}`]"
                :src="div.image"
                :alt="div.title"
                class="h-full w-full object-cover"
                @error="markImageError(`div-${div.id}`)"
              />
              <component :is="resolveIcon(div.icon)" v-else class="size-5" :style="{ color: div.color || '#00C864' }" />
            </div>
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1.5">
                <span
                  class="rounded px-1.5 py-0.5 text-[10px] font-extrabold text-white"
                  :style="{ backgroundColor: div.color || '#00C864' }"
                >
                  {{ div.shortTitle || `${tr('สายงาน')} ${divIdx + 1}` }}
                </span>
                <span class="text-[10px] font-bold text-slate-400">{{ div.departments.length }} {{ tr('ฝ่าย') }}</span>
              </div>
              <h3 class="mt-0.5 truncate font-display text-sm font-black text-slate-900 dark:text-white">
                {{ div.title }}
              </h3>
              <p v-if="div.en" class="truncate text-[10px] font-medium text-slate-500 dark:text-slate-400">
                {{ tr(div.en) }}
              </p>
            </div>
          </button>

          <!-- Branch Stem down to Departments -->
          <div
            v-if="div.departments.length"
            class="mt-2.5 ml-5 space-y-2 border-l-2 pl-3.5"
            :style="{ borderColor: `${div.color || '#00C864'}55` }"
          >
            <button
              v-for="dept in div.departments"
              :key="dept.id"
              type="button"
              class="relative flex w-full items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white px-2.5 py-2 text-left transition hover:border-emerald-500/45 hover:shadow-xs dark:border-slate-800 dark:bg-slate-950/70 dark:hover:border-emerald-400/40 cursor-pointer"
              :class="selectedItem?.key === `dept-${dept.id}` ? 'border-emerald-500 ring-2 ring-emerald-500/20' : ''"
              @click="selectDepartment(dept, div)"
            >
              <!-- Horizontal branch tick -->
              <span
                class="pointer-events-none absolute -left-3.5 top-1/2 h-0.5 w-3.5 -translate-y-1/2"
                :style="{ backgroundColor: `${div.color || '#00C864'}55` }"
                aria-hidden="true"
              />
              <div
                class="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800"
              >
                <img
                  v-if="dept.image && !failedImages[`dept-${dept.id}`]"
                  :src="dept.image"
                  :alt="dept.name"
                  class="h-full w-full object-cover"
                  @error="markImageError(`dept-${dept.id}`)"
                />
                <component :is="resolveIcon(dept.icon)" v-else class="size-4" :style="{ color: div.color || '#00C864' }" />
              </div>
              <div class="min-w-0 flex-1">
                <h4 class="truncate text-xs font-extrabold text-slate-900 dark:text-white">
                  {{ dept.name }}
                </h4>
                <p v-if="dept.en" class="truncate text-[10px] text-slate-500 dark:text-slate-400">
                  {{ tr(dept.en) }}
                </p>
              </div>
            </button>
          </div>
          <p v-else class="mt-3 text-center text-[11px] text-slate-400">
            {{ tr('ยังไม่มีฝ่ายงาน') }}
          </p>
        </div>
      </div>
    </div>

    <!-- Detail Modal when a node is clicked -->
    <Teleport to="body">
      <div
        v-if="selectedItem"
        class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
        @click.self="selectedItem = null"
      >
        <div
          class="w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        >
          <div class="h-1.5 w-full" :style="{ backgroundColor: selectedItem.color }" />
          <div class="p-6 space-y-4">
            <div class="flex items-start justify-between gap-3">
              <div class="flex items-center gap-3.5">
                <div class="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
                  <img
                    v-if="selectedItem.image && !failedImages[selectedItem.key]"
                    :src="selectedItem.image"
                    :alt="selectedItem.title"
                    class="h-full w-full object-cover"
                    @error="markImageError(selectedItem.key)"
                  />
                  <component
                    :is="resolveIcon(selectedItem.icon)"
                    v-else
                    class="size-6"
                    :style="{ color: selectedItem.color }"
                  />
                </div>
                <div>
                  <span
                    class="inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold text-white"
                    :style="{ backgroundColor: selectedItem.color }"
                  >
                    {{ selectedItem.badge }}
                  </span>
                  <h3 class="mt-1 font-display text-lg font-black text-slate-900 dark:text-white">
                    {{ selectedItem.title }}
                  </h3>
                  <p v-if="selectedItem.subtitle" class="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {{ selectedItem.subtitle }}
                  </p>
                </div>
              </div>
              <button
                type="button"
                class="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="ปิดหน้าต่าง"
                @click="selectedItem = null"
              >
                <X class="size-5" />
              </button>
            </div>

            <p v-if="selectedItem.desc" class="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {{ selectedItem.desc }}
            </p>

            <div v-if="selectedItem.responsibilities.length" class="space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
              <p class="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {{ tr('หน้าที่ความรับผิดชอบหลัก') }}
              </p>
              <ul class="space-y-2">
                <li
                  v-for="(item, idx) in selectedItem.responsibilities"
                  :key="idx"
                  class="flex items-start gap-2 text-xs leading-relaxed text-slate-700 dark:text-slate-200"
                >
                  <CheckCircle2 class="mt-0.5 size-4 shrink-0" :style="{ color: selectedItem.color }" />
                  <span>{{ item }}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
