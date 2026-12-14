<script setup lang="ts">
import { ArrowUpRight, ChevronRight, House, History, FileText, Sparkles, Network, Briefcase, ShieldCheck } from 'lucide-vue-next'
import { isPathPublished, isPathVisibleInMenu, mergeNavbarConfig } from '~/shared/navbarConfig'
import { useLiveRefresh } from '~/composables/useLiveRefresh'

// โครงหน้าหมวด "เกี่ยวกับเรา": พื้นขาว อนุภาคโลโก้ IGENCO ฮีโร่ใหญ่ ชิปเมนูย่อยเลขบท ใช้ข้อมูลเดิมของแต่ละหน้า
type Stat = { icon?: any; value: string; label: string }
type Link = { to: string; label: string }
const props = defineProps<{
  eyebrow: string
  title: string
  accent?: string
  lead?: string
  crumb: string
  stats?: Stat[]
  next?: Link
  prev?: Link
}>()

const route = useRoute()
const { data: fetchedNavbar, refresh: refreshNavbar } = await useAsyncData('about-layout-navbar', () =>
  $fetch<{ data: unknown }>('/api/navbar-config')
)
const navbarConfig = computed(() => mergeNavbarConfig(fetchedNavbar.value?.data))
useLiveRefresh(async () => { await refreshNavbar() })

const allLinks = [
  { to: '/about/history', icon: History, title: 'ประวัติความเป็นมา' },
  { to: '/about/policy', icon: FileText, title: 'นโยบายบริษัท' },
  { to: '/about/values', icon: Sparkles, title: 'ค่านิยมและวัฒนธรรมองค์กร' },
  { to: '/about/organization', icon: Network, title: 'แผนผังการบริหาร' },
  { to: '/about/careers', icon: Briefcase, title: 'สมัครงาน' },
  { to: '/about/pdpa', icon: ShieldCheck, title: 'การคุ้มครองข้อมูลส่วนบุคคล' }
]
const links = computed(() => allLinks.filter(item =>
  item.to === route.path || (isPathVisibleInMenu(navbarConfig.value.items, item.to) && isPathPublished(navbarConfig.value.items, item.to))
))
</script>

<template>
  <div class="ab-page no-heading-bar relative min-h-screen overflow-x-clip bg-[#f6f8fb] text-[#0b1424]">
    <ProductParticleField accent="#00a854" />
    <AppHeader />

    <header class="relative z-10 mx-auto w-full max-w-[1180px] px-5 pb-10 pt-28 sm:px-10 lg:px-14">
      <nav aria-label="breadcrumb" class="mb-8 flex items-center gap-2 text-xs text-slate-600">
        <NuxtLink to="/" aria-label="หน้าแรก"><House class="size-4" /></NuxtLink><ChevronRight class="size-3 shrink-0" />
        <NuxtLink to="/#about" class="whitespace-nowrap font-bold">เกี่ยวกับเรา</NuxtLink><ChevronRight class="size-3 shrink-0" />
        <span aria-current="page" class="truncate">{{ crumb }}</span>
      </nav>
      <span class="ab-rise ab-tag">{{ eyebrow }}</span>
      <h1 class="ab-rise mt-5 text-[clamp(2.1rem,4.4vw,3.7rem)] font-black leading-[1.1] tracking-tight lg:max-w-[60%]" style="animation-delay:.08s">
        {{ title }}<template v-if="accent"><br><span class="text-[#00a854]">{{ accent }}</span></template>
      </h1>
      <p v-if="lead" class="ab-rise mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg lg:max-w-[50%]" style="animation-delay:.16s">{{ lead }}</p>

      <div v-if="stats?.length" class="ab-rise mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:max-w-[62%] lg:grid-cols-4" style="animation-delay:.24s">
        <div v-for="stat in stats" :key="stat.label" class="ab-stat">
          <component :is="stat.icon" v-if="stat.icon" class="mb-2 size-4 text-[#00a854]" />
          <div class="ab-mono text-base font-extrabold leading-tight sm:text-lg">{{ stat.value }}</div>
          <div class="mt-1 text-xs font-medium leading-snug text-slate-600">{{ stat.label }}</div>
        </div>
      </div>
    </header>

    <div class="relative z-10 mx-auto max-w-[1180px] px-5 sm:px-10 lg:px-14">
      <nav class="mb-4 flex flex-wrap gap-2" aria-label="เมนูเกี่ยวกับเรา">
        <NuxtLink v-for="(item, index) in links" :key="item.to" :to="item.to" class="ab-chip" :class="{ 'ab-chip--on': item.to === route.path }">
          <b>{{ String(index + 1).padStart(2, '0') }}</b>{{ item.title }}
        </NuxtLink>
      </nav>
    </div>

    <main class="pm-chapter relative z-10 mx-auto max-w-[1180px] px-5 pb-16 pt-6 sm:px-10 lg:px-14">
      <slot />

      <nav v-if="next || prev" class="ab-nav mt-10 flex flex-wrap justify-between gap-4">
        <NuxtLink v-if="prev" :to="prev.to">← {{ prev.label }}</NuxtLink><span v-else />
        <NuxtLink v-if="next" :to="next.to" class="ab-nav--next">{{ next.label }} <ArrowUpRight class="size-4" /></NuxtLink>
      </nav>
    </main>

    <div class="relative z-10"><ContactFooter /></div>
  </div>
</template>

<style>
@media (max-width: 1023px) { .ab-page canvas { opacity: .3; } }
.ab-rise { animation: ab-rise .9s cubic-bezier(.2, .8, .2, 1) both; }
@keyframes ab-rise { from { opacity: 0; transform: translateY(28px); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { .ab-rise { animation: none; } }
.ab-mono { font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; }
.ab-tag { display: inline-block; border-radius: 9999px; border: 1px solid rgb(0 168 84 / .3); background: rgb(0 168 84 / .08); padding: .3rem .85rem; font-size: .75rem; font-weight: 800; letter-spacing: .04em; color: #00a854; }
.ab-stat { border-radius: 1.1rem; border: 1px solid rgb(15 23 42 / .08); background: rgb(255 255 255 / .92); padding: 1rem 1.1rem; box-shadow: 0 18px 40px -30px rgb(0 168 84 / .6); }
.ab-chip { display: inline-flex; align-items: center; gap: .5rem; border-radius: 9999px; border: 1px solid rgb(15 23 42 / .1); background: #fff; padding: .45rem .9rem; font-size: .85rem; font-weight: 600; color: rgb(51 65 85); transition: border-color .2s, color .2s, transform .2s; }
.ab-chip b { font-size: .7rem; color: #00a854; }
.ab-chip:hover { border-color: #00a854; color: #00a854; transform: translateY(-2px); }
.ab-chip--on { border-color: #00a854; background: #00a854; color: #fff; }
.ab-chip--on b { color: #bbf7d0; }
.ab-chip--on:hover { color: #fff; }
.ab-nav a { border-radius: 1rem; border: 1px solid rgb(15 23 42 / .1); background: #fff; padding: .9rem 1.3rem; font-size: .9rem; font-weight: 800; transition: border-color .2s, color .2s, transform .2s; display: inline-flex; align-items: center; gap: .4rem; }
.ab-nav a:hover { border-color: #00a854; color: #00a854; transform: translateY(-2px); }
.ab-nav .ab-nav--next { background: #00a854; border-color: #00a854; color: #fff; }
.ab-nav .ab-nav--next:hover { color: #fff; opacity: .9; }
.ab-num { display: block; margin-bottom: .5rem; font-size: clamp(3.5rem, 6.5vw, 6rem); font-weight: 900; line-height: .9; letter-spacing: -.04em; color: #00a854; font-variant-numeric: tabular-nums; }
.ab-num::after { content: ""; display: block; width: 3rem; height: .3rem; margin-top: .9rem; border-radius: 9999px; background: linear-gradient(90deg, #00a854, #00c864); }
.ab-prose { font-size: 1.0625rem; line-height: 1.95; color: rgb(51 65 85); max-width: 68ch; }
@media (min-width: 640px) { .ab-prose { font-size: 1.125rem; } }
.ab-prose--lead { font-size: 1.25rem; line-height: 1.8; font-weight: 500; color: #0b1424; }
.ab-tile { border: 1px solid rgb(15 23 42 / .08); background: #fff; color: rgb(30 41 59); box-shadow: 0 1px 2px rgb(15 23 42 / .04); }
.ab-card { position: relative; overflow: hidden; border-radius: 1.6rem; border: 1px solid rgb(15 23 42 / .08); background: rgb(255 255 255 / .96); padding: 1.6rem; box-shadow: 0 24px 50px -36px rgb(0 168 84 / .7); transition: transform .3s, box-shadow .3s; }
.ab-card:hover { transform: translateY(-5px); box-shadow: 0 30px 60px -32px rgb(0 168 84 / .8); }
</style>
