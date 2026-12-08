<script setup lang="ts">
const { t } = useI18n()
const { $i18n } = useNuxtApp()
import AppHeader from '~/components/AppHeader.vue'
import ContactFooter from '~/components/ContactFooter.vue'
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  ShieldCheck,
  Calendar,
  Landmark,
  Quote,
  Briefcase,
  Code2,
  Server,
  Layers,
  Users,
  Sparkles
} from 'lucide-vue-next'
import { mergeHistoryPage } from '~/shared/historyPage'
import { translatePageDefaults } from '~/shared/pageDefaultsI18n'
import { useLiveRefresh } from '~/composables/useLiveRefresh'

const { data: fetchedHistory, refresh: refreshHistory } = await useAsyncData(`history-page-content-${$i18n.locale.value}`, () =>
  $fetch<{ data: unknown }>('/api/history-page', { query: { locale: $i18n.locale.value } })
)
const historyContent = computed(() => translatePageDefaults(mergeHistoryPage(fetchedHistory.value?.data), $i18n.locale.value))
useLiveRefresh(async () => { await refreshHistory() })

useHead({
  title: t('history.metaTitle'),
  meta: [
    {
      name: 'description',
      content: t('history.metaDesc')
    }
  ]
})

const quickStats = [
  {
    icon: Calendar,
    value: t('history.foundedValue'),
    label: t('history.founded'),
    accent: false
  },
  {
    icon: Users,
    value: t('history.expValue'),
    label: t('history.exp'),
    accent: true
  },
  {
    icon: Briefcase,
    value: t('history.orgsValue'),
    label: t('history.orgs'),
    accent: false
  },
  {
    icon: Landmark,
    value: 'MOF 4232',
    label: t('history.mof'),
    accent: true
  }
]

const accreditations = [
  {
    icon: Landmark,
    title: t('history.acc1'),
    code: t('history.acc1Code'),
    sub: t('history.acc1Sub'),
    desc: t('history.acc1Desc'),
    color: '#00C864'
  },
  {
    icon: Award,
    title: t('history.acc2'),
    code: 'Management Systems Certification',
    sub: 'Software Project Management & Software Implementation Process',
    desc: t('history.acc2Desc'),
    color: '#0EA5E9'
  },
  {
    icon: ShieldCheck,
    title: t('history.acc3'),
    code: t('history.acc3Code'),
    sub: t('history.acc3Sub'),
    desc: t('history.acc3Desc'),
    color: '#8B5CF6'
  }
]

const alliances = [
  {
    badge: 'DEPA',
    name: 'depa',
    fullName: t('history.depa'),
    desc: t('history.depaDesc')
  },
  {
    badge: 'SWP',
    name: 'Software Park Thailand',
    fullName: t('history.swp'),
    desc: t('history.swpDesc')
  },
  {
    badge: 'ATSI',
    name: 'ATSI',
    fullName: t('history.atsi'),
    desc: t('history.atsiDesc')
  },
  {
    badge: 'MOF',
    name: 'MOF Registry',
    fullName: t('history.mofName'),
    desc: t('history.mofDesc')
  }
]

const servicePillars = [
  {
    icon: Briefcase,
    title: 'IT Consultant',
    th: t('history.s1'),
    desc: t('history.s1d')
  },
  {
    icon: Code2,
    title: 'Software Development',
    th: t('history.s2'),
    desc: t('history.s2d')
  },
  {
    icon: Server,
    title: 'IT Infrastructure',
    th: t('history.s3'),
    desc: t('history.s3d')
  },
  {
    icon: Layers,
    title: 'Business Application',
    th: t('history.s4'),
    desc: t('history.s4d')
  }
]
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
            <span class="text-[#00FF88] font-bold">{{ $t('history.title') }}</span>
          </div>

          <div class="hidden sm:flex items-center gap-3 text-[11px]">
            <NuxtLink to="/about/policy" class="hover:text-[#00FF88] transition-colors">{{ $t('nav.policy') }}</NuxtLink>
            <span>•</span>
            <NuxtLink to="/about/values" class="hover:text-[#00FF88] transition-colors">{{ $t('nav.valuesShort') }}</NuxtLink>
            <span>•</span>
            <NuxtLink to="/about/organization" class="hover:text-[#00FF88] transition-colors">{{ $t('nav.orgStructure') }}</NuxtLink>
          </div>
        </div>

        <div class="max-w-4xl space-y-4 pt-2">
          <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#00FF88]/15 border border-[#00FF88]/30 text-xs font-mono font-bold tracking-[0.18em] uppercase text-[#00FF88]">
            <Calendar class="w-3.5 h-3.5" />
            <span>{{ $t('history.badge') }}</span>
          </div>
          <h1 class="text-3xl sm:text-5xl lg:text-[3.25rem] font-display font-black tracking-tight text-white leading-[1.15]">
            {{ $t('history.title') }}<br class="hidden sm:block">
            <span :class="$i18n.locale.value === 'th' ? '' : 'text-[#00FF88]'">{{ $t('history.titleCompany') }}</span> <span v-if="$i18n.locale.value === 'th'" class="text-[#00FF88]">(IGENCO)</span>
          </h1>
          <p class="text-base sm:text-lg text-emerald-100/80 leading-relaxed max-w-3xl">
            {{ $t('history.intro') }}
          </p>
        </div>
      </div>
    </section>

    <main class="flex-1 max-w-[1440px] w-full mx-auto px-5 sm:px-10 lg:px-16 pb-20">
      <!-- Floating Glass Stats Bar -->
      <div class="relative z-20 -mt-10 sm:-mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-14 sm:mb-16">
        <div
          v-for="stat in quickStats"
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

      <!-- Main Narrative Content + Visual Showcase -->
      <div class="pb-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start border-b border-slate-200/80 dark:border-white/10">
        <!-- Left Column: Dynamic Block Content (Editable from /admin) -->
        <div class="lg:col-span-7 rounded-3xl bg-white dark:bg-[#071c14] border border-slate-200/90 dark:border-white/10 p-6 sm:p-8 shadow-sm">
          <NewsBlockArticle :blocks="historyContent.blocks" />
        </div>

        <!-- Right Column: Sticky About Us Navigation -->
        <div class="lg:col-span-5 lg:sticky lg:top-28">
          <AboutSideNav />
        </div>
      </div>

      <!-- Corporate Trust Statement Quote -->
      <div class="py-14 sm:py-16 border-b border-slate-200/80 dark:border-white/10">
        <div class="relative p-8 sm:p-12 lg:p-14 rounded-3xl bg-gradient-to-br from-emerald-50/90 via-white to-emerald-50/50 dark:from-[#062419] dark:via-[#071c14] dark:to-[#04140e] border border-[#00C864]/30 shadow-sm space-y-6 overflow-hidden">
          <div aria-hidden="true" class="pointer-events-none absolute -top-16 -right-16 w-64 h-64 rounded-full bg-[#00C864]/10 blur-3xl" />

          <div class="relative z-10 flex items-center justify-between">
            <div class="inline-flex items-center gap-2 text-xs font-mono font-bold tracking-[0.2em] uppercase text-[#00A854] dark:text-[#00FF88]">
              <Quote class="w-4 h-4" />
              <span>{{ $t('history.trustBadge') }}</span>
            </div>
            <div class="text-xs font-mono opacity-50 hidden sm:block">
              IGENCO COMMITMENT
            </div>
          </div>

          <blockquote class="relative z-10 text-base sm:text-xl lg:text-2xl font-display font-medium text-[#022C22] dark:text-[#F8FAFC] leading-[1.85]">
            {{ $t('history.quote') }}
          </blockquote>

          <div class="relative z-10 pt-4 flex flex-wrap items-center justify-between gap-4 border-t border-emerald-900/10 dark:border-white/10 text-xs font-mono opacity-75">
            <div class="flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-[#00C864] dark:bg-[#00FF88]" />
              <span class="font-bold">{{ $t('history.company') }}</span>
            </div>
            <span>{{ $t('history.trustLine') }}</span>
          </div>
        </div>
      </div>

      <!-- Accreditations & Certifications Cards -->
      <div class="py-14 sm:py-16 space-y-8 border-b border-slate-200/80 dark:border-white/10">
        <div class="space-y-2">
          <div class="text-xs font-mono font-bold tracking-[0.2em] uppercase text-[#00A854] dark:text-[#00FF88]">
            {{ $t('history.accTitle') }}
          </div>
          <h2 class="text-2xl sm:text-3xl lg:text-4xl font-display font-extrabold text-[#022C22] dark:text-white">
            {{ $t('history.accHeading') }}
          </h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            v-for="acc in accreditations"
            :key="acc.title"
            class="relative overflow-hidden p-7 rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#071c14] shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all space-y-4"
          >
            <div aria-hidden="true" class="absolute inset-x-0 top-0 h-1" :style="{ backgroundColor: acc.color }" />
            <div
              class="w-11 h-11 rounded-2xl flex items-center justify-center border"
              :style="{ backgroundColor: `${acc.color}15`, borderColor: `${acc.color}35`, color: acc.color }"
            >
              <component :is="acc.icon" class="w-5 h-5" />
            </div>
            <div class="space-y-1.5">
              <h3 class="text-base sm:text-lg font-bold text-[#022C22] dark:text-white">{{ acc.title }}</h3>
              <div class="text-xs font-mono font-bold" :style="{ color: acc.color }">{{ acc.code }}</div>
              <div class="text-xs font-mono text-slate-500 dark:text-slate-400">{{ acc.sub }}</div>
            </div>
            <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-3 border-t border-slate-100 dark:border-white/10">
              {{ acc.desc }}
            </p>
          </div>
        </div>
      </div>

      <!-- National Alliances Grid -->
      <div class="py-14 sm:py-16 space-y-8 border-b border-slate-200/80 dark:border-white/10">
        <div class="space-y-2">
          <div class="text-xs font-mono font-bold tracking-[0.2em] uppercase text-[#00A854] dark:text-[#00FF88]">
            {{ $t('history.allyTitle') }}
          </div>
          <h2 class="text-2xl sm:text-3xl font-display font-extrabold text-[#022C22] dark:text-white">
            {{ $t('history.allyHeading') }}
          </h2>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div
            v-for="al in alliances"
            :key="al.name"
            class="p-6 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#071c14] hover:border-[#00C864]/50 shadow-sm transition-all space-y-3"
          >
            <div class="inline-flex px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-[#00FF88]/15 border border-emerald-200 dark:border-[#00FF88]/30 text-[11px] font-mono font-extrabold text-[#00A854] dark:text-[#00FF88]">
              {{ al.badge }}
            </div>
            <div class="space-y-1">
              <div class="text-base font-bold text-[#022C22] dark:text-white">{{ al.name }}</div>
              <div class="text-xs font-semibold text-[#00A854] dark:text-[#00FF88]">{{ al.fullName }}</div>
            </div>
            <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{{ al.desc }}</p>
          </div>
        </div>
      </div>

      <!-- Navigation Footer -->
      <div class="pt-10 flex flex-wrap items-center justify-between gap-4">
        <NuxtLink
          to="/about/policy"
          class="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#00C864] text-[#022C22] dark:bg-[#00FF88] dark:text-[#020806] font-bold text-sm hover:opacity-90 transition-all shadow-md"
        >
          <span>{{ $t('history.nextPolicy') }}</span>
          <ArrowUpRight class="w-4 h-4" />
        </NuxtLink>
        <NuxtLink
          to="/#about"
          class="px-4 py-2.5 rounded-full border border-slate-300 dark:border-white/15 text-xs font-mono font-semibold hover:border-[#00C864] transition-colors"
        >
          {{ $t('history.backAbout') }}
        </NuxtLink>
      </div>
    </main>

    <ContactFooter />
  </div>
</template>
