<script setup lang="ts">
import { ArrowRight, ArrowDown } from 'lucide-vue-next'
import type { StrapiProductItem } from '~/types/strapi'
import type { ProductSection } from '~/shared/productBlocks'
import { resolveNewsImage } from '~/composables/useNews'
import { safeNewsUrl } from '~/shared/newsBlocks'

// โครงหน้าแบบ Motion / Scroll-driven (เวอร์ชันโครง: ตัดรายละเอียดเนื้อหาออกก่อน)
const props = defineProps<{
  product: StrapiProductItem
  title?: string
  sections: ProductSection[] | null
  catalog: StrapiProductItem[]
  accent?: string
  preview?: boolean
}>()

const { t, categoryText } = useSiteText()
const strapiUrl = useRuntimeConfig().public.strapiUrl as string
const mediaUrl = (url: string) => {
  const value = safeNewsUrl(resolveNewsImage(url, strapiUrl))
  return /^(https?:\/\/|\/)/.test(value) ? value : ''
}

const hero = computed(() => props.sections?.find(s => s.type === 'hero' && s.visible)?.data)
const fullName = computed(() => (props.title?.trim() || hero.value?.title?.trim() || props.product.name || '').trim())
const nameParts = computed(() => {
  const m = fullName.value.match(/^(.+?)\s*[（(]\s*(.+?)\s*[)）]\s*$/)
  return m ? { brand: m[1]!, descriptor: m[2]! } : { brand: fullName.value, descriptor: '' }
})
const lead = computed(() => hero.value?.subtitle?.trim() || props.product.shortDesc?.trim() || '')
const logo = computed(() => mediaUrl(hero.value?.media?.[0]?.url || props.product.image || ''))
const accent = computed(() => props.accent && /^#[0-9a-f]{6}$/i.test(props.accent) ? props.accent : '#00c864')

// หัวข้อบท + รูปแรกของแต่ละบท (ไม่แสดงเนื้อหายาว)
const chapters = computed(() => {
  const list: { id: string; title: string; image: string }[] = []
  let last: (typeof list)[number] | undefined
  for (const s of (props.sections || []).filter(x => x.visible)) {
    if (s.type === 'heading' && s.data.title.trim()) {
      last = { id: 'c' + list.length, title: s.data.title.trim(), image: '' }
      list.push(last)
    } else if (s.type === 'gallery' && last && !last.image) {
      last.image = mediaUrl(s.data.media?.[0]?.url || '')
    }
  }
  return list
})
const features = computed(() => (props.product.features || []).map(String).filter(Boolean).slice(0, 3))
const marquee = computed(() => [...features.value, nameParts.value.brand, categoryText(props.product.category || '')].filter(Boolean))

const root = ref<HTMLElement | null>(null)
let ctx: { revert: () => void } | undefined
onMounted(async () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !root.value) return
  const gsap = (await import('gsap')).default
  const { ScrollTrigger } = await import('gsap/ScrollTrigger')
  gsap.registerPlugin(ScrollTrigger)
  ctx = gsap.context(() => {
    gsap.from('.pm-rise', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, delay: 0.1 })
    gsap.from('.pm-fade', { opacity: 0, y: 24, duration: 1, ease: 'power3.out', stagger: 0.1, delay: 0.7 })
    gsap.to('.pm-hero-copy', { yPercent: -18, opacity: 0.1, scale: 0.94, ease: 'none', scrollTrigger: { trigger: '.pm-hero', start: 'top top', end: 'bottom top', scrub: true } })
    gsap.to('.pm-marquee-track', { xPercent: -30, ease: 'none', scrollTrigger: { trigger: '.pm-marquee', start: 'top bottom', end: 'bottom top', scrub: 0.6 } })
    if (document.querySelector('.pm-pin')) {
      const pin = gsap.timeline({ scrollTrigger: { trigger: '.pm-pin', start: 'top top', end: '+=140%', scrub: 0.6, pin: true } })
      pin.fromTo('.pm-pin-frame', { scale: 0.55, borderRadius: 48 }, { scale: 1, borderRadius: 0, ease: 'none' }, 0)
        .fromTo('.pm-pin-text', { opacity: 0, y: 60 }, { opacity: 1, y: 0 }, 0.55)
    }
    gsap.utils.toArray<HTMLElement>('.pm-chapter').forEach((el) => {
      gsap.from(el.querySelector('.pm-ch-title'), { clipPath: 'inset(0 100% 0 0)', x: -40, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 75%' } })
      gsap.fromTo(el.querySelector('.pm-ch-num'), { yPercent: 12 }, { yPercent: -12, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } })
      const img = el.querySelector('.pm-ch-img')
      if (img) gsap.fromTo(img, { clipPath: 'inset(18% 12% 18% 12% round 28px)', scale: 1.15 }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 85%', end: 'center 45%', scrub: true } })
    })
    gsap.from('.pm-cta-title span span', { yPercent: 110, duration: 1, ease: 'power4.out', scrollTrigger: { trigger: '.pm-cta', start: 'top 70%' } })
  }, root.value)
})
onBeforeUnmount(() => ctx?.revert())
</script>

<template>
  <div ref="root" class="pm-page no-heading-bar bg-[#f6f8fb] text-[#0b1424]" :style="{ '--pm': accent }" @click.capture="preview && $event.preventDefault()">
    <ProductParticleField :accent="accent" />
    <AppHeader />

    <!-- 1) ฮีโร่เต็มจอ -->
    <section class="pm-hero relative z-10 flex min-h-[100svh] items-end overflow-hidden pb-24 lg:items-center lg:pb-0">
      <div class="pm-hero-copy relative mx-auto w-full max-w-[1320px] px-5 pt-28 sm:px-10 lg:px-14">
        <p class="pm-fade mb-5 text-xs font-bold uppercase tracking-[0.18em] text-[#b7791f]">{{ categoryText(product.category || '') }}</p>
        <h1 class="font-black leading-[0.95] tracking-tighter">
          <span class="block overflow-hidden pb-[0.08em]"><span class="pm-rise block text-[clamp(2.8rem,9.5vw,8.5rem)] text-[#0b1424]">{{ nameParts.brand }}</span></span>
          <span v-if="nameParts.descriptor" class="block overflow-hidden"><span class="pm-rise mt-4 block max-w-[28ch] text-[clamp(1.1rem,2.4vw,2rem)] font-bold leading-snug text-slate-700">{{ nameParts.descriptor }}</span></span>
        </h1>
        <p v-if="lead" class="pm-fade mt-6 max-w-xl text-base text-slate-600 sm:text-lg">{{ lead }}</p>
        <div class="pm-fade mt-9 flex flex-wrap gap-3">
          <NuxtLink to="/contact" class="pm-btn">{{ t('talkToExpert') }}<ArrowRight class="size-4" /></NuxtLink>
        </div>
      </div>
      <div class="pm-fade pointer-events-none absolute bottom-7 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-xs tracking-[0.25em] text-slate-500">
        <span class="uppercase">{{ t('scrollHint') }}</span><ArrowDown class="size-4 animate-bounce" />
      </div>
    </section>

    <!-- 2) แถบข้อความวิ่ง -->
    <div class="pm-marquee relative z-10 overflow-hidden border-y border-slate-900/10 py-6" aria-hidden="true">
      <div class="pm-marquee-track flex w-max gap-10 whitespace-nowrap text-[clamp(2rem,6vw,5rem)] font-black uppercase leading-none tracking-tight">
        <template v-for="n in 3" :key="n"><span v-for="(word, i) in marquee" :key="n + '-' + i" class="pm-outline">{{ word }}<b class="mx-8 text-[var(--pm)]">✦</b></span></template>
      </div>
    </div>

    <!-- 3) ฉากปักหมุด: ภาพขยายเต็มจอ -->
    <section v-if="logo || chapters[0]?.image" class="pm-pin relative z-10 h-screen overflow-hidden">
      <div class="pm-pin-frame absolute inset-0 grid place-items-center overflow-hidden bg-gradient-to-br from-[color-mix(in_srgb,var(--pm)_28%,#fff)] to-[#f6f8fb]">
        <img :src="chapters[0]?.image || logo" alt="" class="max-h-[48vh] max-w-[80%] -translate-y-[10vh] object-contain drop-shadow-[0_30px_60px_rgba(15,23,42,0.25)]">
      </div>
      <p class="pm-pin-text pointer-events-none absolute inset-x-0 bottom-[9%] px-6 text-center text-[clamp(1.6rem,4.5vw,3.6rem)] font-black leading-tight tracking-tight">{{ nameParts.descriptor || lead }}</p>
    </section>

    <!-- 4) บทต่างๆ (โครง: เลขใหญ่ + หัวข้อ + ภาพ) -->
    <section class="relative z-10 mx-auto max-w-[1320px] px-5 py-24 sm:px-10 lg:px-14">
      <article v-for="(chapter, index) in chapters" :id="chapter.id" :key="chapter.id" class="pm-chapter relative grid items-center gap-8 py-14 lg:gap-16" :class="chapter.image ? ['lg:grid-cols-2', index % 2 ? 'lg:[&>*:first-child]:order-2' : ''] : ''">
        <div class="relative">
          <span class="pm-ch-num pm-num" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
          <h2 class="pm-ch-title relative mt-5 text-[clamp(1.9rem,4.2vw,3.6rem)] font-black leading-[1.08] tracking-tight">{{ chapter.title }}</h2>
        </div>
        <div v-if="chapter.image" class="overflow-hidden rounded-[28px]"><img :src="chapter.image" alt="" loading="lazy" class="pm-ch-img w-full bg-white object-contain shadow-[0_30px_70px_-30px_rgba(15,23,42,0.35)]"></div>
      </article>
    </section>

    <!-- 5) ปิดท้าย -->
    <section class="pm-cta relative z-10 isolate overflow-hidden px-5 py-32 text-center sm:px-10">
      <div class="pm-aura" aria-hidden="true" />
      <h2 class="pm-cta-title mx-auto max-w-4xl text-[clamp(2.4rem,7vw,6rem)] font-black leading-[1.02] tracking-tighter">
        <span class="inline-block overflow-hidden"><span class="inline-block">{{ t('productCtaTitle').replace('{name}', nameParts.brand) }}</span></span>
      </h2>
      <NuxtLink to="/contact" class="pm-btn mt-10 !px-8 !py-4 text-lg">{{ t('talkToExpert') }}<ArrowRight class="size-5" /></NuxtLink>
    </section>

    <footer class="relative z-10 border-t border-slate-900/10 bg-white">
      <div class="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-5 py-5 text-xs text-slate-600 sm:px-10 lg:px-14">
        <NuxtLink to="/" class="text-lg font-extrabold text-[#0b1424]">IGENCO</NuxtLink>
        <span>© IGENCO Co., Ltd.</span>
      </div>
    </footer>
  </div>
</template>

<style>
.pm-page { --pm-light: color-mix(in srgb, var(--pm) 45%, white); overflow-x: clip; }
.pm-aura { position: absolute; inset: 0; z-index: -1; background: radial-gradient(60% 70% at 78% 40%, color-mix(in srgb, var(--pm) 20%, transparent), transparent 70%), radial-gradient(40% 50% at 10% 90%, color-mix(in srgb, #00c864 12%, transparent), transparent 70%); }
.pm-gradient { background: linear-gradient(100deg, #0b1424 10%, var(--pm) 60%, #00a85a); -webkit-background-clip: text; background-clip: text; color: transparent; }
.pm-num { position: relative; display: inline-block; padding-bottom: .9rem; font-size: clamp(4.5rem, 10vw, 8.5rem); font-weight: 900; line-height: .9; letter-spacing: -.04em; font-variant-numeric: tabular-nums; color: var(--pm); background: linear-gradient(135deg, #0b1424 0%, var(--pm) 70%); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; user-select: none; }
.pm-num::after { content: ""; position: absolute; left: .08em; bottom: 0; width: 3.2rem; height: .35rem; border-radius: 9999px; background: linear-gradient(90deg, var(--pm), #00c864); }
.pm-outline { color: transparent; -webkit-text-stroke: 1px rgb(15 23 42 / 0.28); paint-order: stroke fill; }
.pm-dot { width: .5rem; height: .5rem; border-radius: 9999px; background: #3ddc8e; box-shadow: 0 0 12px #3ddc8e; }
.pm-btn { display: inline-flex; align-items: center; gap: .5rem; border-radius: 9999px; padding: .85rem 1.5rem; font-weight: 800; color: #fff; background: linear-gradient(135deg, var(--pm), color-mix(in srgb, var(--pm) 50%, #00c864)); box-shadow: 0 14px 40px -12px var(--pm), inset 0 1px 0 rgb(255 255 255 / .25); transition: transform .25s; }
.pm-btn:hover { transform: translateY(-3px) scale(1.03); }
.pm-orb__core { position: absolute; inset: 18%; border-radius: 9999px; background: radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--pm) 60%, white), var(--pm) 40%, transparent 72%); filter: blur(30px); opacity: .4; animation: pm-breathe 6s ease-in-out infinite; }
.pm-orb__ring { position: absolute; inset: 8%; border-radius: 9999px; border: 1px dashed rgb(15 23 42 / .2); animation: pm-spin 40s linear infinite; }
.pm-orb__ring--2 { inset: 0; border-style: solid; border-color: rgb(15 23 42 / .08); animation-direction: reverse; animation-duration: 60s; }
@keyframes pm-spin { to { transform: rotate(360deg); } }
@keyframes pm-breathe { 50% { transform: scale(1.12); opacity: .8; } }
@media (max-width: 1023px) { .pm-orb { right: -30% !important; opacity: .55; } }
@media (prefers-reduced-motion: reduce) { .pm-orb__core, .pm-orb__ring { animation: none !important; } }
</style>
