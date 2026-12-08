<script setup lang="ts">
const { t } = useI18n()
import {
  History,
  FileText,
  Sparkles,
  Network,
  Briefcase,
  ShieldCheck,
  ArrowUpRight
} from 'lucide-vue-next'
import { isPathPublished, isPathVisibleInMenu, mergeNavbarConfig } from '~/shared/navbarConfig'
import { useLiveRefresh } from '~/composables/useLiveRefresh'

const route = useRoute()
const { data: fetchedNavbar, refresh: refreshNavbar } = await useAsyncData('about-sidenav-navbar', () =>
  $fetch<{ data: unknown }>('/api/navbar-config')
)
const navbarConfig = computed(() => mergeNavbarConfig(fetchedNavbar.value?.data))
useLiveRefresh(async () => { await refreshNavbar() })

const allAboutLinks = [
  {
    to: '/about/history',
    icon: History,
    title: t('nav.history'),
    en: 'Heritage & Journey'
  },
  {
    to: '/about/policy',
    icon: FileText,
    title: t('nav.policy'),
    en: 'Corporate Policy'
  },
  {
    to: '/about/values',
    icon: Sparkles,
    title: t('nav.values'),
    en: 'SMART Values'
  },
  {
    to: '/about/organization',
    icon: Network,
    title: t('nav.org'),
    en: 'Organization Chart'
  },
  {
    to: '/about/careers',
    icon: Briefcase,
    title: t('nav.careers'),
    en: 'Careers at IGENCO'
  },
  {
    to: '/about/pdpa',
    icon: ShieldCheck,
    title: t('nav.pdpa'),
    en: 'PDPA & Privacy'
  }
]

const otherLinks = computed(() =>
  allAboutLinks.filter(
    item =>
      item.to !== stripLocalePrefix(route.path) &&
      isPathVisibleInMenu(navbarConfig.value.items, item.to) &&
      isPathPublished(navbarConfig.value.items, item.to)
  )
)
</script>

<template>
  <aside class="p-4 sm:p-5 rounded-2xl bg-white/95 dark:bg-[#071c14]/95 backdrop-blur-xl border border-slate-200/90 dark:border-white/10 shadow-sm space-y-3">
    <div class="flex items-center justify-between border-b border-slate-200/80 dark:border-white/10 pb-2.5">
      <span class="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00A854] dark:text-[#00FF88] flex items-center gap-1.5">
        <Sparkles class="w-3.5 h-3.5" />
        <span>{{ $t('sidenav.title') }}</span>
      </span>
      <span class="text-[10px] font-mono opacity-50 uppercase">Explore More</span>
    </div>

    <nav class="space-y-1.5" :aria-label="$t('sidenav.menu')">
      <NuxtLink
        v-for="item in otherLinks"
        :key="item.to"
        :to="item.to"
        class="group px-3 py-2.5 rounded-xl bg-slate-50/80 dark:bg-white/[0.03] border border-slate-200/60 dark:border-white/10 hover:bg-emerald-50/70 dark:hover:bg-[#00FF88]/10 hover:border-[#00C864]/45 transition-all duration-200 flex items-center gap-3"
      >
        <span class="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-[#00FF88]/15 border border-emerald-200/80 dark:border-[#00FF88]/30 text-[#00A854] dark:text-[#00FF88] group-hover:bg-[#00C864] group-hover:text-[#022C22] dark:group-hover:bg-[#00FF88] dark:group-hover:text-[#020806] flex items-center justify-center shrink-0 transition-colors">
          <component :is="item.icon" class="w-3.5 h-3.5" />
        </span>

        <div class="min-w-0 flex-1 leading-tight">
          <div class="text-xs font-bold text-[#022C22] dark:text-white group-hover:text-[#00A854] dark:group-hover:text-[#00FF88] truncate transition-colors">
            {{ item.title }}
          </div>
          <div class="text-[10px] font-mono opacity-55 truncate mt-0.5">
            {{ item.en }}
          </div>
        </div>

        <ArrowUpRight class="w-3.5 h-3.5 shrink-0 opacity-40 group-hover:opacity-100 group-hover:text-[#00A854] dark:group-hover:text-[#00FF88] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
      </NuxtLink>
    </nav>
  </aside>
</template>
