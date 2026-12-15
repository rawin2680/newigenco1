<script setup lang="ts">
import { ArrowRight, ArrowDown, Check } from 'lucide-vue-next'
import type { StrapiProductItem } from '~/types/strapi'
import type { ProductSection } from '~/shared/productBlocks'
import { resolveNewsImage } from '~/composables/useNews'
import { inlineNewsText, plainFormattedText, safeNewsUrl, paragraphGapStyle, paragraphTextStyle, type ParagraphFormat } from '~/shared/newsBlocks'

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
const heading = computed(() => (props.title?.trim() || props.product.name || '').trim())
const fullName = computed(() => plainFormattedText(heading.value).trim())
const hasFormattedHeading = computed(() => inlineNewsText(heading.value).some(part =>
  part.tag !== 'span' || part.style !== undefined
))
const nameParts = computed(() => {
  const m = fullName.value.match(/^(.+?)\s*[（(]\s*(.+?)\s*[)）]\s*$/)
  return m ? { brand: m[1]!, descriptor: m[2]! } : { brand: fullName.value, descriptor: '' }
})
const lead = computed(() => hero.value?.subtitle?.trim() || props.product.shortDesc?.trim() || '')
const detailCover = computed(() => mediaUrl(hero.value?.coverImage || ''))
const accent = computed(() => props.accent && /^#[0-9a-f]{6}$/i.test(props.accent) ? props.accent : '#00c864')

// บทเนื้อหา: หัวข้อแต่ละอันเริ่มบทใหม่ ย่อหน้า/รูปในบทเก็บตามลำดับเดิม (ไม่แก้ข้อความ)
type Photo = { url: string; alt: string; caption: string }
type Block = { id: string; kind: 'paragraph'; text: string; format?: ParagraphFormat } | { id: string; kind: 'gallery'; photos: Photo[] }
type Chapter = { id: string; headId?: string; title: string; blocks: Block[] }
const photosOf = (media: { url: string; alt?: string; caption?: string }[] = []) =>
  media.map(m => ({ url: mediaUrl(m.url), alt: m.alt || '', caption: m.caption || '' })).filter(m => m.url)
const chapters = computed(() => {
  const list: Chapter[] = []
  let current: Chapter | undefined
  const open = (title: string, headId?: string) => { current = { id: 'c' + list.length, headId, title, blocks: [] }; list.push(current) }
  const source = props.sections
    ? props.sections.filter(x => x.visible && ['heading', 'paragraph', 'gallery'].includes(x.type))
    : [{ id: 'desc', type: 'paragraph', visible: true, data: { text: props.product.fullDetails?.trim() || '' } } as unknown as ProductSection]
  for (const sec of source) {
    if (sec.type === 'heading') { if (sec.data.title.trim()) open(sec.data.title.trim(), sec.id) }
    else if (sec.type === 'paragraph') { if (sec.data.text.trim()) { if (!current) open(''); current!.blocks.push({ id: sec.id, kind: 'paragraph', text: sec.data.text, format: sec.data.paragraphFormat }) } }
    else {
      const photos = photosOf(sec.data.media)
      if (photos.length) { if (!current) open(''); current!.blocks.push({ id: sec.id, kind: 'gallery', photos }) }
    }
  }
  return list.filter(c => c.title || c.blocks.length)
})
// ย่อหน้า: บรรทัดขึ้นต้น "- " ทั้งก้อน = การ์ดรายการ, ก้อนแรกของบทเป็นข้อความนำ
const parts = (text: string) => text.split(/\n\s*\n/).map(g => g.trim()).filter(Boolean).map((g) => {
  const rows = g.split('\n').map(l => l.trim()).filter(Boolean)
  return rows.every(l => /^[-•]\s/.test(l)) ? { list: rows.map(l => l.replace(/^[-•]\s*/, '')) } : { text: g }
})

// ข้อความนำใต้ชื่อสินค้าซ้ำกับย่อหน้าแรกของเนื้อหา → ไม่แสดงซ้ำ
const norm = (x: string) => x.replace(/\s+/g, ' ').trim()
const leadRepeated = computed(() => {
  const first = chapters.value.flatMap(c => c.blocks).find(b => b.kind === 'paragraph') as { text: string } | undefined
  return !!lead.value && !!first && norm(first.text).startsWith(norm(lead.value).slice(0, 40))
})
const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
const root = ref<HTMLElement | null>(null)
const coverSection = ref<HTMLElement | null>(null)
const coverFrame = ref<HTMLElement | null>(null)
watch([coverSection, coverFrame], async ([section, frame], _, onCleanup) => {
  if (!section || !frame || props.preview || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  let active = true
  let coverContext: { revert: () => void } | undefined
  onCleanup(() => {
    active = false
    coverContext?.revert()
  })

  const gsap = (await import('gsap')).default
  const { ScrollTrigger } = await import('gsap/ScrollTrigger')
  if (!active) return
  gsap.registerPlugin(ScrollTrigger)

  coverContext = gsap.context(() => {
    gsap.set(section, { minHeight: '100svh' })
    gsap.fromTo(frame, { scale: 0.55, borderRadius: 48 }, {
      scale: 1, borderRadius: 0, ease: 'none',
      scrollTrigger: { trigger: section, start: 'top top', end: '+=140%', scrub: 0.6, pin: true }
    })
  }, section)
}, { flush: 'post' })
let ctx: { revert: () => void } | undefined
onMounted(async () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !root.value) return
  const gsap = (await import('gsap')).default
  const { ScrollTrigger } = await import('gsap/ScrollTrigger')
  if (!root.value) return
  gsap.registerPlugin(ScrollTrigger)
  ctx = gsap.context(() => {
    gsap.from('.pm-rise', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, delay: 0.1 })
    gsap.from('.pm-fade', { opacity: 0, y: 24, duration: 1, ease: 'power3.out', stagger: 0.1, delay: 0.7 })
    gsap.to('.pm-hero-copy', { yPercent: -18, opacity: 0.1, scale: 0.94, ease: 'none', scrollTrigger: { trigger: '.pm-hero', start: 'top top', end: 'bottom top', scrub: true } })
    gsap.utils.toArray<HTMLElement>('.pm-chapter').forEach((el) => {
      gsap.from(el.querySelector('.pm-ch-title'), { clipPath: 'inset(0 100% 0 0)', x: -30, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 80%' } })
      gsap.from(el.querySelectorAll('.pm-block'), { opacity: 0, y: 36, duration: 0.8, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: el, start: 'top 75%' } })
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
        <p class="pm-fade mb-5 text-xs font-bold uppercase tracking-[0.18em] text-[color-mix(in_srgb,var(--pm)_75%,#0b1424)]">{{ categoryText(product.category || '') }}</p>
        <h1 class="font-black leading-[0.95] tracking-tighter">
          <span class="block overflow-hidden pb-[0.08em]"><span class="pm-rise pm-gradient block break-words text-[clamp(2.8rem,9.5vw,8.5rem)]"><FormattedText v-if="hasFormattedHeading" :text="heading" /><template v-else>{{ nameParts.brand }}</template></span></span>
          <span v-if="!hasFormattedHeading && nameParts.descriptor" class="block overflow-hidden"><span class="pm-rise mt-4 block max-w-[28ch] text-[clamp(1.1rem,2.4vw,2rem)] font-bold leading-snug text-[color-mix(in_srgb,var(--pm)_30%,#334155)]">{{ nameParts.descriptor }}</span></span>
        </h1>
        <p v-if="lead && !leadRepeated" class="pm-fade mt-6 max-w-xl text-base text-slate-600 sm:text-lg"><FormattedText :text="lead" /></p>
        <div class="pm-fade mt-9 flex flex-wrap gap-3">
          <NuxtLink to="/contact" class="pm-btn">{{ t('talkToExpert') }}<ArrowRight class="size-4" /></NuxtLink>
        </div>
      </div>
      <div class="pm-fade pointer-events-none absolute bottom-7 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-xs tracking-[0.25em] text-slate-500">
        <span class="uppercase">{{ t('scrollHint') }}</span><ArrowDown class="size-4 animate-bounce" />
      </div>
    </section>

    <!-- 2) แถบข้อความวิ่ง -->

    <!-- 3) ฉากปักหมุด: ภาพขยายเต็มจอ -->
    <section v-if="detailCover" ref="coverSection" class="relative z-10 grid w-full place-items-center px-5 pb-12 sm:px-10 lg:px-14">
      <div ref="coverFrame" class="relative aspect-[9/4] max-h-[85svh] w-full max-w-[1320px] overflow-hidden rounded-2xl">
        <FramedImage :src="detailCover" :alt="fullName" default-fit="contain" />
      </div>
    </section>

    <!-- 4) เนื้อหา: ชื่อบทติดข้างซ้าย (sticky) เนื้อหาอ่านง่ายอยู่ขวา -->
    <section class="relative z-10 mx-auto max-w-[1320px] px-5 py-20 sm:px-10 lg:px-14">
      <nav v-if="chapters.length > 1" class="mb-14 flex flex-wrap gap-2" aria-label="สารบัญ">
        <a v-for="(chapter, index) in chapters" :key="chapter.id" :href="'#' + chapter.id" class="pm-chip" @click.prevent="jump(chapter.id)"><b>{{ String(index + 1).padStart(2, '0') }}</b>{{ plainFormattedText(chapter.title) || t('productOverview') }}</a>
      </nav>
      <article v-for="(chapter, index) in chapters" :id="chapter.id" :data-block-id="chapter.headId || chapter.blocks[0]?.id" :key="chapter.id" class="pm-chapter relative grid scroll-mt-28 gap-6 border-t border-slate-900/10 py-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 lg:py-16">
        <header class="lg:sticky lg:top-28 lg:self-start">
          <span class="pm-num" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
          <h2 class="pm-ch-title text-[clamp(1.6rem,2.8vw,2.4rem)] font-black leading-[1.15] tracking-tight text-[color-mix(in_srgb,var(--pm)_32%,#0b1424)]"><FormattedText v-if="chapter.title" :text="chapter.title" /><template v-else>{{ t('productOverview') }}</template></h2>
        </header>
        <div class="min-w-0 space-y-6">
          <template v-for="block in chapter.blocks" :key="block.id">
            <div v-if="block.kind === 'paragraph'" :data-block-id="block.id" class="pm-block" :class="paragraphGapStyle(block.format) ? 'space-y-[var(--paragraph-gap)]' : 'space-y-5'" :style="paragraphGapStyle(block.format)">
              <template v-for="(part, pIndex) in parts(block.text)" :key="pIndex">
                <ul v-if="part.list" class="grid gap-3 sm:grid-cols-2">
                  <li v-for="(line, lIndex) in part.list" :key="lIndex" class="pm-tile flex gap-3 rounded-2xl p-4 text-base leading-relaxed">
                    <span class="mt-0.5 grid size-6 shrink-0 place-items-center rounded-lg bg-[color-mix(in_srgb,var(--pm)_14%,transparent)] text-[var(--pm)]"><Check class="size-3.5" stroke-width="3" /></span>
                    <span class="min-w-0 flex-1" :style="paragraphTextStyle(block.format)"><FormattedText :text="line" links /></span>
                  </li>
                </ul>
                <p v-else class="pm-prose whitespace-pre-wrap" :style="paragraphTextStyle(block.format)" :class="{ 'max-w-none': block.format?.alignment }"><FormattedText :text="part.text" links /></p>
              </template>
            </div>
            <div v-else class="pm-block"><ProductMediaFrame :photos="block.photos" :label="plainFormattedText(chapter.title) || fullName" /></div>
          </template>
        </div>
      </article>
    </section>

    <!-- 5) ปิดท้าย -->
    <section class="pm-cta relative z-10 isolate overflow-hidden px-5 py-32 text-center sm:px-10">
      <div class="pm-aura" aria-hidden="true" />
      <h2 class="pm-cta-title pm-gradient mx-auto max-w-4xl text-[clamp(2.4rem,7vw,6rem)] font-black leading-[1.02] tracking-tighter">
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
.pm-page { --pd-accent: var(--pm); }
.pm-num { display: block; margin-bottom: .5rem; font-size: clamp(3.75rem, 7vw, 6.5rem); font-weight: 900; line-height: .9; letter-spacing: -.04em; color: var(--pm); font-variant-numeric: tabular-nums; }
.pm-num::after { content: ""; display: block; width: 3rem; height: .3rem; margin-top: .9rem; border-radius: 9999px; background: linear-gradient(90deg, var(--pm), #00c864); }
.pm-chip { display: inline-flex; align-items: center; gap: .5rem; border-radius: 9999px; border: 1px solid rgb(15 23 42 / .1); background: #fff; padding: .45rem .9rem; font-size: .85rem; font-weight: 600; color: rgb(51 65 85); transition: border-color .2s, color .2s, transform .2s; }
.pm-chip b { font-size: .7rem; color: var(--pm); }
.pm-chip:hover { border-color: var(--pm); color: var(--pm); transform: translateY(-2px); }
.pm-prose { font-size: 1.0625rem; line-height: 1.95; color: rgb(51 65 85); max-width: 68ch; }
@media (min-width: 640px) { .pm-prose { font-size: 1.125rem; } }
.pm-block:first-child .pm-prose:first-child { font-size: 1.25rem; line-height: 1.8; font-weight: 500; color: #0b1424; }
@media (min-width: 640px) { .pm-block:first-child .pm-prose:first-child { font-size: 1.375rem; } }
.pm-prose a { color: var(--pm); font-weight: 700; text-underline-offset: 3px; }
.pm-tile { border: 1px solid rgb(15 23 42 / .08); background: #fff; color: rgb(30 41 59); box-shadow: 0 1px 2px rgb(15 23 42 / .04); transition: transform .2s, border-color .2s, box-shadow .2s; }
.pm-tile:hover { transform: translateY(-2px); border-color: color-mix(in srgb, var(--pm) 45%, transparent); box-shadow: 0 12px 30px -18px var(--pm); }
.pm-tile a { color: var(--pm); font-weight: 700; }
.pd-mono { font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; }
.pd-frame { padding: 1px; border-radius: 1.4rem; background: linear-gradient(140deg, color-mix(in srgb, var(--pm) 55%, transparent), rgb(148 163 184 / .25) 40%, color-mix(in srgb, #00c864 40%, transparent)); box-shadow: 0 30px 70px -40px color-mix(in srgb, var(--pm) 60%, transparent); outline: none; }
.pd-frame__inner { background: #fff; }
.pd-grid-bg { background-color: #f8fafc; background-image: radial-gradient(rgb(15 23 42 / .08) 1px, transparent 1px); background-size: 16px 16px; }
.pd-nav { position: absolute; top: 50%; z-index: 10; display: grid; width: 2.5rem; height: 2.5rem; place-items: center; border-radius: 9999px; transform: translateY(-50%); background: rgb(5 10 18 / .55); color: #fff; border: 1px solid rgb(255 255 255 / .2); backdrop-filter: blur(6px); opacity: .85; transition: opacity .2s; }
.pd-nav:hover { opacity: 1; }
.pm-page { --pm-light: color-mix(in srgb, var(--pm) 45%, white); overflow-x: clip; }
.pm-aura { position: absolute; inset: 0; z-index: -1; background: radial-gradient(60% 70% at 78% 40%, color-mix(in srgb, var(--pm) 20%, transparent), transparent 70%), radial-gradient(40% 50% at 10% 90%, color-mix(in srgb, #00c864 12%, transparent), transparent 70%); }
.pm-gradient { background: linear-gradient(100deg, color-mix(in srgb, var(--pm) 35%, #0b1424) 5%, var(--pm) 95%); -webkit-background-clip: text; background-clip: text; color: transparent; padding-bottom: .08em; }
.pm-dot { width: .5rem; height: .5rem; border-radius: 9999px; background: #3ddc8e; box-shadow: 0 0 12px #3ddc8e; }
.pm-btn { display: inline-flex; align-items: center; gap: .5rem; border-radius: 9999px; padding: .85rem 1.5rem; font-weight: 800; color: #fff; background: linear-gradient(135deg, var(--pm), color-mix(in srgb, var(--pm) 72%, #0b1424)); box-shadow: 0 14px 40px -14px var(--pm), inset 0 1px 0 rgb(255 255 255 / .25); transition: transform .25s; }
.pm-btn:hover { transform: translateY(-3px) scale(1.03); }
.pm-orb__core { position: absolute; inset: 18%; border-radius: 9999px; background: radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--pm) 60%, white), var(--pm) 40%, transparent 72%); filter: blur(30px); opacity: .4; animation: pm-breathe 6s ease-in-out infinite; }
.pm-orb__ring { position: absolute; inset: 8%; border-radius: 9999px; border: 1px dashed rgb(15 23 42 / .2); animation: pm-spin 40s linear infinite; }
.pm-orb__ring--2 { inset: 0; border-style: solid; border-color: rgb(15 23 42 / .08); animation-direction: reverse; animation-duration: 60s; }
@keyframes pm-spin { to { transform: rotate(360deg); } }
@keyframes pm-breathe { 50% { transform: scale(1.12); opacity: .8; } }
@media (max-width: 1023px) { .pm-orb { right: -30% !important; opacity: .55; } }
@media (prefers-reduced-motion: reduce) { .pm-orb__core, .pm-orb__ring { animation: none !important; } }
</style>
