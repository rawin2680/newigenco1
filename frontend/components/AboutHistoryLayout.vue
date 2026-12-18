<script setup lang="ts">
import AppHeader from '~/components/AppHeader.vue'
import ContactFooter from '~/components/ContactFooter.vue'
import {
  History,
  FileText,
  Sparkles,
  Briefcase,
  ShieldCheck,
  Network
} from 'lucide-vue-next'
import { mergeNavbarConfig } from '~/shared/navbarConfig'
import { useLiveRefresh } from '~/composables/useLiveRefresh'

type Stat = { icon?: any; value: string; label: string; accent?: boolean }
type LinkItem = { to: string; label: string }

const props = defineProps<{
  eyebrow?: string
  title: string
  accent?: string
  lead?: string
  crumb?: string
  stats?: Stat[]
  next?: LinkItem
  prev?: LinkItem
  preview?: boolean
  customParentHref?: string
}>()

const route = useRoute()
const { t, tr } = useSiteText()

const { navbarConfig: navbar } = await useSharedNavbar()

const aboutIconMap: Record<string, any> = {
  '/about/history': History,
  '/about/policy': FileText,
  '/about/values': Sparkles,
  '/about/organization': Network,
  '/about/careers': Briefcase,
  '/about/pdpa': ShieldCheck
}

const currentPath = computed(() => route.path.replace(/\/+$/, '') || '/')

const sectionLinks = computed(() => {
  const parentNode = props.customParentHref
    ? navbar.value.items.find(item => item.href?.replace(/\/+$/, '') === props.customParentHref?.replace(/\/+$/, ''))
    : navbar.value.items.find(
        item => item.id === 'nav-about' || item.sectionId === 'about' || item.labelKey === 'about'
      )
  const children = (parentNode?.children || []).filter(
    item => item.href && item.visible !== false && item.pagePublished !== false
  )
  return children.map(item => {
    const normalizedHref = item.href!.replace(/\/+$/, '') || '/'
    const isCurrent = normalizedHref === currentPath.value
    return {
      to: isCurrent ? '#overview' : item.href!,
      label: item.label,
      icon: aboutIconMap[normalizedHref] || FileText,
      active: isCurrent
    }
  })
})
</script>

<template>
  <div class="history-page relative min-h-screen overflow-x-clip text-slate-900 dark:text-slate-100">
    <ProductParticleField v-if="!preview" accent="#00a854" />
    <AppHeader v-if="!preview" />

    <header class="history-hero relative z-10" :class="preview && '!pt-10 !pb-12'">
      <div class="history-shell relative">
        <NuxtLink :to="customParentHref || '/#about'" class="inline-block rounded-full border border-emerald-300/50 px-3 py-1 text-xs font-bold text-emerald-100">
          {{ tr(eyebrow || 'เกี่ยวกับเรา') }}
        </NuxtLink>
        <h1 class="mt-4 max-w-4xl font-display text-[clamp(2rem,5.2vw,4.5rem)] font-black leading-[1.18] tracking-tight">
          <FormattedText :text="tr(title)" links />
          <span v-if="accent" class="mt-1 block text-[clamp(1.55rem,3.6vw,3.15rem)] text-emerald-300">
            <FormattedText :text="tr(accent)" links />
          </span>
        </h1>
        <p v-if="lead" class="mt-5 max-w-2xl text-base leading-relaxed text-emerald-50/85 sm:text-lg">
          <FormattedText :text="tr(lead)" links />
        </p>
        <ul v-if="stats && stats.length" class="mt-9 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <li v-for="stat in stats" :key="stat.label" class="history-stat">
            <span v-if="stat.icon" class="history-stat-icon">
              <component :is="stat.icon" class="size-5" aria-hidden="true" />
            </span>
            <strong class="mt-3 block font-display text-base font-black sm:text-xl">{{ stat.value }}</strong>
            <span class="mt-1 block text-xs leading-snug text-emerald-50/80 sm:text-sm">{{ tr(stat.label) }}</span>
          </li>
        </ul>
      </div>
    </header>

    <main class="history-shell relative z-10 pb-14">
      <nav v-if="sectionLinks.length" class="history-nav" :aria-label="tr('เมนูเกี่ยวกับเรา')">
        <NuxtLink
          v-for="link in sectionLinks"
          :key="link.to + link.label"
          :to="preview ? '#overview' : link.to"
          :class="{ 'is-active': link.active }"
        >
          <component :is="link.icon" class="size-4 shrink-0" aria-hidden="true" />{{ tr(link.label) }}
        </NuxtLink>
      </nav>

      <section id="overview" class="history-stack scroll-mt-24">
        <slot />
      </section>
    </main>

    <ContactFooter v-if="!preview" />
  </div>
</template>

<style scoped>
.history-page { background: radial-gradient(ellipse at 12% 30%, #e4f5ee, transparent 36%), #f6f8fb; }
.history-shell { width: 100%; max-width: 1440px; margin-inline: auto; padding-inline: clamp(1.25rem, 4.5vw, 4rem); }
.history-hero {
  padding: clamp(6rem, 11vw, 9rem) 0 4.5rem;
  color: white;
  background: linear-gradient(90deg, #022015e0, #033222a6 52%, #02201566), url('/images/hero-datacenter-bg.jpg') center / cover no-repeat, #03261a;
}
.history-stat { position: relative; min-width: 0; padding: clamp(.85rem, 2vw, 1.3rem); overflow-wrap: anywhere; border: 1px solid #a3f4d039; border-radius: 1.25rem; background: linear-gradient(160deg, #063d29d2, #021810cf); box-shadow: 0 20px 36px -24px #0009; }
.history-stat::before { position: absolute; inset: 0 1rem auto; height: 1px; content: ''; background: linear-gradient(90deg, transparent, #00e985, transparent); }
.history-stat-icon { display: grid; width: 2.4rem; height: 2.4rem; place-items: center; border: 1px solid #00ff884d; border-radius: .85rem; color: #6effb6; background: #00ff881f; }
.history-nav { position: relative; display: flex; gap: .4rem; overflow-x: auto; margin: -1.65rem 0 1.5rem; padding: .5rem; border: 1px solid white; border-radius: 1rem; background: #f5fbff; box-shadow: 0 12px 28px #1746631e; }
.history-nav a { display: inline-flex; flex: 1 0 auto; justify-content: center; align-items: center; gap: .45rem; padding: .7rem .85rem; border-radius: .7rem; font-size: .875rem; font-weight: 700; }
.history-nav a.is-active, .history-nav a:hover { background: #c6f3e3; color: #064b38; }
.history-panel { padding: clamp(1.1rem, 3vw, 2rem); border-radius: 1.25rem; border: 1px solid #fff; background: #f7fbff; box-shadow: 0 12px 30px #1438500e; }
:global(.dark) .history-page { background: #0b1d27; }
:global(.dark) .history-panel, :global(.dark) .history-nav { border-color: #345261; background: #142b37; }
@media (max-width: 640px) {
  .history-hero { background-image: linear-gradient(90deg, #022015f4, #033222b5), url('/images/hero-datacenter-bg.jpg'); }
}
</style>
