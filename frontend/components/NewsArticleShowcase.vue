<script setup lang="ts">
import { ArrowRight, ChevronRight, House, Link2, UserRound, Check } from 'lucide-vue-next'
import { newsPath, resolveNewsImage, type NewsItem } from '~/composables/useNews'
import { articleBlocks } from '~/composables/articleBlocks'
import { plainFormattedText, safeNewsUrl, selectNewsBlocks, paragraphGapStyle, paragraphTextStyle, type ParagraphFormat } from '~/shared/newsBlocks'
import type { CustomPageData } from '~/shared/customPage'

// หน้าข่าวด้านใน: ธีมเดียวกับหน้าสินค้า (พื้นขาว อนุภาค 3D ฮีโร่ใหญ่ บทมีเลขชัด) ใช้ข้อมูลข่าวเดิม
const props = defineProps<{
  article?: NewsItem
  catalog?: NewsItem[]
  customPage?: Pick<CustomPageData, 'title' | 'subtitle' | 'blocks' | 'titleFormat' | 'subtitleFormat'>
  preview?: boolean
}>()
const route = useRoute()
const { t, categoryText, tr } = useSiteText()
const { newsText } = useNewsText()
const strapiUrl = useRuntimeConfig().public.strapiUrl as string
const accent = '#00a854'
const mediaUrl = (url: string) => {
  const value = safeNewsUrl(resolveNewsImage(url, strapiUrl))
  return /^(https?:\/\/|\/)/.test(value) ? value : ''
}

type Photo = { url: string; alt: string; caption: string }
type Block = { id: string; kind: 'paragraph'; text: string; format?: ParagraphFormat } | { id: string; kind: 'gallery'; photos: Photo[] }
type Chapter = { id: string; headId?: string; title: string; blocks: Block[] }
const title = computed(() => props.customPage?.title || props.article?.detailHeading?.trim() || props.article?.title || '')
const summary = computed(() => props.customPage?.subtitle ?? props.article?.summary ?? '')
const blocks = computed(() => props.customPage?.blocks ?? (props.article ? articleBlocks(props.article) : []))
const chapterTypes = ['heading', 'paragraph', 'gallery', 'image']
const content = computed(() => selectNewsBlocks(blocks.value.filter(b => chapterTypes.includes(b.type)), [], mediaUrl))
const chapters = computed(() => {
  const list: Chapter[] = []
  let current: Chapter | undefined
  const open = (title: string, headId?: string) => { current = { id: 'c' + list.length, headId, title, blocks: [] }; list.push(current) }
  for (const b of content.value) {
    if (!b.visible) continue
    if (b.type === 'heading') { if (b.data.title.trim()) open(b.data.title.trim(), b.id) }
    else if (b.type === 'paragraph') { if (b.data.text.trim()) { if (!current) open(''); current!.blocks.push({ id: b.id, kind: 'paragraph', text: b.data.text, format: b.data.paragraphFormat }) } }
    else {
      const photos = (b.data.media || []).map(m => ({ url: mediaUrl(m.url), alt: m.alt || '', caption: m.caption || '' })).filter(m => m.url)
      if (photos.length) { if (!current) open(''); current!.blocks.push({ id: b.id, kind: 'gallery', photos }) }
    }
  }
  return list.filter(c => c.title || c.blocks.length)
})
const numbered = computed(() => Boolean(props.customPage) && chapters.value.some(c => c.title))
// รูปปกแสดงเฉพาะข่าวที่ไม่มีรูปในเนื้อหา (กันรูปซ้ำด้านบน)
const cover = computed(() => chapters.value.some(c => c.blocks.some(b => b.kind === 'gallery')) ? '' : mediaUrl(props.article?.image || props.article?.coverGallery?.[0] || ''))
const parts = (text: string) => text.split(/\n\s*\n/).map(g => g.trim()).filter(Boolean).map((g) => {
  const rows = g.split('\n').map(l => l.trim()).filter(Boolean)
  return rows.every(l => /^[-•]\s/.test(l)) ? { list: rows.map(l => l.replace(/^[-•]\s*/, '')) } : { text: g }
})
const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
const latest = computed(() => (props.catalog || []).filter(i => i.documentId && i.title.trim() && i.documentId !== props.article?.documentId).slice(0, 3))
const palette = ['#2563eb', '#6d28d9', '#c2410c']

const origin = useRequestURL().origin
const canonicalUrl = computed(() => new URL(props.article ? newsPath(props.article) : route.path, origin).href)
const shareLinks = computed(() => {
  const url = encodeURIComponent(canonicalUrl.value)
  return [
    { name: 'Facebook', label: 'f', url: 'https://www.facebook.com/sharer/sharer.php?u=' + url },
    { name: 'LINE', label: 'LINE', url: 'https://social-plugins.line.me/lineit/share?url=' + url },
    { name: 'LinkedIn', label: 'in', url: 'https://www.linkedin.com/sharing/share-offsite/?url=' + url }
  ]
})
const shareStatus = ref('')
async function copyLink() {
  try { await navigator.clipboard.writeText(canonicalUrl.value); shareStatus.value = t('linkCopied') } catch { shareStatus.value = canonicalUrl.value }
}
watch(() => route.path, () => { shareStatus.value = '' })
</script>

<template>
  <div class="nd-page no-heading-bar relative overflow-x-clip bg-[#f6f8fb] text-[#0b1424]" :class="{ 'min-h-screen': !preview }" :style="{ '--pm': accent }">
    <ProductParticleField v-if="!preview" :accent="tr(accent)" />
    <AppHeader v-if="!preview" />

    <!-- ฮีโร่: ป้ายหมวด วันที่ หัวข้อใหญ่ รูปปก -->
    <header class="relative z-10 mx-auto w-full max-w-[1180px]" :class="preview ? 'px-4 pb-4 pt-5' : 'px-5 pb-10 pt-28 sm:px-10 lg:px-14'">
      <nav v-if="!preview" :aria-label="t('breadcrumb')" class="mb-8 flex items-center gap-2 text-xs text-slate-600">
        <NuxtLink to="/" :aria-label="t('home')"><House class="size-4" /></NuxtLink><ChevronRight class="size-3 shrink-0" />
        <template v-if="article"><NuxtLink to="/news" class="whitespace-nowrap font-bold">{{ t('news') }}</NuxtLink><ChevronRight class="size-3 shrink-0" /></template>
        <span aria-current="page" class="truncate"><FormattedText :text="article?.title || title" /></span>
      </nav>
      <div v-if="article" class="nd-rise flex flex-wrap items-center gap-3 text-sm font-semibold text-slate-600">
        <span v-if="article.category.trim()" class="nd-tag">{{ categoryText(article.category) }}</span>
        <span v-if="article.date.trim()" class="nd-mono">{{ tr(article.date) }}</span>
        <span v-if="article.author?.name?.trim()" class="inline-flex items-center gap-1.5"><UserRound class="size-4" />{{ t('articleBy') }} {{ tr(article.author.name) }}</span>
      </div>
      <component :is="preview ? 'h3' : 'h1'" :class="preview ? 'text-2xl' : 'nd-rise mt-5 text-[clamp(2rem,4.6vw,3.9rem)] lg:max-w-[58%]'" class="font-black leading-[1.1] tracking-tight" :style="{ animationDelay: '.08s', ...paragraphTextStyle(customPage?.titleFormat) }"><FormattedText :text="tr(title)" /></component>
      <p v-if="summary" :class="preview ? 'mt-3 text-sm' : 'nd-rise mt-6 max-w-2xl lg:max-w-[50%] text-base sm:text-lg'" class="leading-relaxed text-slate-600" :style="{ animationDelay: '.16s', ...paragraphTextStyle(customPage?.subtitleFormat) }"><FormattedText :text="tr(summary)" :links="Boolean(customPage) && !preview" /></p>
      <div v-if="cover" class="nd-rise nd-cover mt-10" style="animation-delay:.24s">
        <div class="relative h-full w-full"><FramedImage :src="cover" :alt="tr(title)" loading="eager" /></div>
      </div>
    </header>

    <!-- เนื้อหา: ชื่อบทติดซ้าย เลขใหญ่ชัด เนื้อหาอ่านง่ายขวา -->
    <component :is="preview ? 'div' : 'main'" class="pm-chapter relative z-10 mx-auto max-w-[1180px]" :class="preview ? 'px-4 pb-4' : 'px-5 pb-16 sm:px-10 lg:px-14'">
      <nav v-if="!preview && numbered && chapters.length > 1" class="mb-12 flex flex-wrap gap-2" :aria-label="tr('สารบัญ')">
        <a v-for="(chapter, index) in chapters" :key="chapter.id" :href="'#' + chapter.id" class="nd-chip" @click.prevent="jump(chapter.id)"><b>{{ String(index + 1).padStart(2, '0') }}</b>{{ plainFormattedText(chapter.title) || t('productOverview') }}</a>
      </nav>
      <article v-for="(chapter, index) in chapters" :id="preview ? undefined : chapter.id" :data-block-id="chapter.headId || chapter.blocks[0]?.id" :key="chapter.id" class="relative grid scroll-mt-28 gap-6 border-t border-slate-900/10" :class="[preview ? 'py-4' : 'py-10 lg:gap-14 lg:py-14', numbered && !preview && 'lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]']">
        <header v-if="numbered" :class="{ 'lg:sticky lg:top-28 lg:self-start': !preview }">
          <span class="nd-num" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
          <h2 class="text-[clamp(1.5rem,2.6vw,2.2rem)] font-black leading-[1.2] tracking-tight"><FormattedText :text="chapter.title || t('productOverview')" /></h2>
        </header>
        <div class="min-w-0 space-y-6">
          <h2 v-if="!numbered && chapter.title" class="text-xl font-extrabold leading-snug text-[#0b1424] sm:text-2xl"><FormattedText :text="chapter.title" /></h2>
          <template v-for="block in chapter.blocks" :key="block.id">
            <div v-if="block.kind === 'paragraph'" :data-block-id="block.id" :class="paragraphGapStyle(block.format) ? 'space-y-[var(--paragraph-gap)]' : 'space-y-5'" :style="paragraphGapStyle(block.format)">
              <template v-for="(part, pIndex) in parts(block.text)" :key="pIndex">
                <ul v-if="part.list" class="grid gap-3 sm:grid-cols-2">
                  <li v-for="(line, lIndex) in part.list" :key="lIndex" class="nd-tile flex gap-3 rounded-2xl p-4 text-base leading-relaxed">
                    <span class="mt-0.5 grid size-6 shrink-0 place-items-center rounded-lg bg-[color-mix(in_srgb,var(--pm)_14%,transparent)] text-[var(--pm)]"><Check class="size-3.5" stroke-width="3" /></span>
                    <span class="min-w-0 flex-1" :style="paragraphTextStyle(block.format)"><FormattedText :text="tr(line)" links /></span>
                  </li>
                </ul>
                <p v-else class="nd-prose whitespace-pre-wrap" :style="paragraphTextStyle(block.format)" :class="{ 'max-w-none': block.format?.alignment }"><FormattedText :text="tr(part.text)" links /></p>
              </template>
            </div>
            <ProductMediaFrame v-else :data-block-id="block.id" :photos="block.photos" :label="plainFormattedText(chapter.title) || title" class="max-w-lg" />
          </template>
        </div>
      </article>

      <!-- แชร์ + ข่าวก่อนหน้า/ถัดไป -->
      <div v-if="article && !preview" class="flex flex-wrap items-center gap-2 border-t border-slate-900/10 pt-6">
        <span class="mr-3 text-sm font-bold">{{ t('shareArticle') }}</span>
        <button type="button" :aria-label="t('copyLink')" class="nd-share" @click="copyLink"><Link2 class="size-4" /></button>
        <a v-for="link in shareLinks" :key="link.name" :href="link.url" :aria-label="tr('แชร์ทาง') + ' ' + link.name" target="_blank" rel="noopener noreferrer" class="nd-share text-xs font-extrabold">{{ tr(link.label) }}</a>
        <span role="status" class="break-all text-xs">{{ tr(shareStatus) }}</span>
      </div>
      <nav v-if="$slots.navigation" :aria-label="t('articleNavigation')" class="nd-nav mt-8 flex flex-wrap justify-between gap-4">
        <slot name="navigation" />
      </nav>
    </component>

    <!-- ข่าวอื่นๆ -->
    <section v-if="latest.length" class="relative z-10 mx-auto max-w-[1180px] px-5 pb-24 sm:px-10 lg:px-14">
      <h2 class="mb-8 text-[clamp(1.6rem,3vw,2.4rem)] font-black tracking-tight">{{ t('latestNews') }}</h2>
      <div class="grid gap-6 md:grid-cols-3">
        <NuxtLink v-for="(item, i) in latest" :key="newsPath(item)" :to="newsPath(item)" class="nd-card group flex flex-col" :style="{ '--pm': palette[i % palette.length] }">
          <div class="relative aspect-[16/10] overflow-hidden rounded-2xl bg-slate-200">
            <FramedImage v-if="mediaUrl(item.image)" :src="mediaUrl(item.image)" img-class="transition-transform duration-500 group-hover:scale-105" />
          </div>
          <div class="mt-3 flex items-center justify-between gap-2">
            <span class="nd-num nd-num--sm">{{ String(i + 1).padStart(2, '0') }}</span>
            <span class="nd-tag">{{ newsText(item).date }}</span>
          </div>
          <h3 class="mt-2 line-clamp-3 text-base font-extrabold leading-snug"><FormattedText :text="newsText(item).title" /></h3>
          <span class="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-extrabold text-[var(--pm)]">{{ t('details') }}<ArrowRight class="size-4" /></span>
        </NuxtLink>
      </div>
    </section>

    <ContactFooter v-if="customPage && !preview" hide-inquiry />
    <footer v-else-if="!preview" class="relative z-10 border-t border-slate-900/10 bg-white">
      <div class="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-4 px-5 py-5 text-xs text-slate-600 sm:px-10 lg:px-14">
        <NuxtLink to="/" class="text-lg font-extrabold text-[#0b1424]">IGENCO</NuxtLink>
        <div class="flex flex-wrap gap-x-4 gap-y-1"><NuxtLink to="/privacy-policy">{{ t('privacyPolicyTitle') }}</NuxtLink><span>© IGENCO Co., Ltd.</span></div>
      </div>
    </footer>
  </div>
</template>

<style>
.nd-page { --pd-accent: var(--pm); }
@media (max-width: 1023px) { .nd-page canvas { opacity: .3; } }
.nd-rise { animation: nd-rise .9s cubic-bezier(.2, .8, .2, 1) both; }
@keyframes nd-rise { from { opacity: 0; transform: translateY(28px); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { .nd-rise { animation: none; } }
.nd-mono { font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; }
.nd-tag { border-radius: 9999px; border: 1px solid color-mix(in srgb, var(--pm) 30%, transparent); background: color-mix(in srgb, var(--pm) 10%, white); padding: .3rem .8rem; font-size: .75rem; font-weight: 800; color: var(--pm); }
.nd-cover { max-width: 720px; aspect-ratio: 16 / 9; overflow: hidden; border-radius: 1.5rem; border: 1px solid rgb(15 23 42 / .08); box-shadow: 0 32px 64px -42px color-mix(in srgb, var(--pm) 60%, #0b1424); background: #e2e8f0; }
.nd-num { display: block; margin-bottom: .5rem; font-size: clamp(3.5rem, 6.5vw, 6rem); font-weight: 900; line-height: .9; letter-spacing: -.04em; color: var(--pm); font-variant-numeric: tabular-nums; }
.nd-num::after { content: ""; display: block; width: 3rem; height: .3rem; margin-top: .9rem; border-radius: 9999px; background: linear-gradient(90deg, var(--pm), #00c864); }
.nd-num--sm { margin: 0; font-size: 2.2rem; }
.nd-num--sm::after { display: none; }
.nd-chip { display: inline-flex; align-items: center; gap: .5rem; border-radius: 9999px; border: 1px solid rgb(15 23 42 / .1); background: #fff; padding: .45rem .9rem; font-size: .85rem; font-weight: 600; color: rgb(51 65 85); transition: border-color .2s, color .2s, transform .2s; }
.nd-chip b { font-size: .7rem; color: var(--pm); }
.nd-chip:hover { border-color: var(--pm); color: var(--pm); transform: translateY(-2px); }
.nd-prose { font-size: 1.0625rem; line-height: 1.95; color: rgb(51 65 85); max-width: 68ch; }
@media (min-width: 640px) { .nd-prose { font-size: 1.125rem; } }
.nd-page article > div > div:first-child > .nd-prose:first-child { font-size: 1.25rem; line-height: 1.8; font-weight: 500; color: #0b1424; }
.nd-prose a { color: var(--pm); font-weight: 700; text-underline-offset: 3px; }
.nd-tile { border: 1px solid rgb(15 23 42 / .08); background: #fff; color: rgb(30 41 59); box-shadow: 0 1px 2px rgb(15 23 42 / .04); }
.nd-share { display: inline-flex; width: 2.5rem; height: 2.5rem; align-items: center; justify-content: center; border-radius: .8rem; border: 1px solid rgb(15 23 42 / .1); background: #fff; cursor: pointer; transition: border-color .2s, color .2s; }
.nd-share:hover { border-color: var(--pm); color: var(--pm); }
.nd-nav a { max-width: 46%; border-radius: 1rem; border: 1px solid rgb(15 23 42 / .1); background: #fff; padding: .9rem 1.2rem; font-size: .9rem; font-weight: 800; transition: border-color .2s, color .2s, transform .2s; }
.nd-nav a:hover { border-color: var(--pm); color: var(--pm); transform: translateY(-2px); }
@media (max-width: 479px) { .nd-nav a { max-width: 100%; flex: 1 1 100%; } }
.nd-card { border-radius: 1.6rem; border: 1px solid rgb(15 23 42 / .08); background: rgb(255 255 255 / .96); padding: .8rem .8rem 1.2rem; box-shadow: 0 24px 50px -34px color-mix(in srgb, var(--pm) 70%, #0b1424); transition: transform .3s, box-shadow .3s; }
.nd-card:hover { transform: translateY(-6px); box-shadow: 0 30px 60px -32px var(--pm); }
.pd-mono { font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; }
.pd-frame { padding: 1px; border-radius: 1.4rem; background: linear-gradient(140deg, color-mix(in srgb, var(--pm) 55%, transparent), rgb(148 163 184 / .25) 40%, color-mix(in srgb, #00c864 40%, transparent)); box-shadow: 0 30px 70px -40px color-mix(in srgb, var(--pm) 60%, transparent); outline: none; }
.pd-frame__inner { background: #fff; }
.pd-grid-bg { background-color: #f8fafc; background-image: radial-gradient(rgb(15 23 42 / .08) 1px, transparent 1px); background-size: 16px 16px; }
.pd-nav { position: absolute; top: 50%; z-index: 10; display: grid; width: 2.5rem; height: 2.5rem; place-items: center; border-radius: 9999px; transform: translateY(-50%); background: rgb(5 10 18 / .55); color: #fff; border: 1px solid rgb(255 255 255 / .2); backdrop-filter: blur(6px); opacity: .85; transition: opacity .2s; }
.pd-nav:hover { opacity: 1; }
</style>
