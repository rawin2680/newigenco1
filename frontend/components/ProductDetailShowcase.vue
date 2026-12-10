<script setup lang="ts">
import { ChevronRight, House, ArrowRight, ArrowDown, Link2, Check, Sparkles, Clock3 } from 'lucide-vue-next'
import type { StrapiProductItem } from '~/types/strapi'
import type { ProductSection } from '~/shared/productBlocks'
import { resolveNewsImage } from '~/composables/useNews'
import { safeNewsUrl } from '~/shared/newsBlocks'

// หน้ารายละเอียดสินค้า (ดีไซน์แบบแพลตฟอร์ม AI): ใช้ข้อมูลเดิมทั้งหมดจากหลังบ้าน ไม่เพิ่มช่องข้อมูลใหม่
type Photo = { url: string; alt: string; caption: string }
type Block = { id: string; kind: 'paragraph'; text: string } | { id: string; kind: 'gallery'; photos: Photo[] }
type Group = { id: string; title: string; blocks: Block[] }

const props = defineProps<{
  product: StrapiProductItem
  title?: string
  sections: ProductSection[] | null
  catalog: StrapiProductItem[]
  accent?: string
  preview?: boolean
}>()

const route = useRoute()
const { t, categoryText } = useSiteText()
const productText = useProductText()
const strapiUrl = useRuntimeConfig().public.strapiUrl as string

const mediaUrl = (url: string) => {
  const value = safeNewsUrl(resolveNewsImage(url, strapiUrl))
  return /^(https?:\/\/|\/)/.test(value) ? value : ''
}
const photosOf = (media: { url: string; alt?: string; caption?: string }[] = []) =>
  media.map(item => ({ url: mediaUrl(item.url), alt: item.alt || '', caption: item.caption || '' })).filter(item => item.url)

const hero = computed(() => props.sections?.find(section => section.type === 'hero' && section.visible)?.data)
const fullName = computed(() => (props.title?.trim() || hero.value?.title?.trim() || props.product.name || '').trim())
// แยก "Regist.ai (ระบบ...)" เป็นชื่อแบรนด์ + คำอธิบาย เพื่อให้หัวเรื่องดูเด่น
const nameParts = computed(() => {
  const match = fullName.value.match(/^(.+?)\s*[（(]\s*(.+?)\s*[)）]\s*$/)
  return match ? { brand: match[1]!, descriptor: match[2]! } : { brand: fullName.value, descriptor: '' }
})
const lead = computed(() => (hero.value?.subtitle?.trim() || props.product.shortDesc?.trim() || ''))
const heroText = computed(() => hero.value?.text?.trim() || '')
const features = computed(() => (props.product.features || []).map(item => String(item).trim()).filter(Boolean).slice(0, 6))
const heroButtons = computed(() => (hero.value?.buttons || []).filter(button => button.label?.trim() && safeNewsUrl(button.url)))
const productImage = computed(() => mediaUrl(hero.value?.media?.[0]?.url || props.product.image || ''))

// รวมเนื้อหาเป็นหมวด: หัวข้อแต่ละอันเริ่มหมวดใหม่ แกลเลอรีแรกก่อนหัวข้อแรกใช้เป็นภาพเปิดตัว
const content = computed(() => {
  let showcase: Photo[] = []
  const groups: Group[] = []
  let current: Group = { id: 'overview', title: '', blocks: [] }
  const source = props.sections
    ? props.sections.filter(section => section.visible && ['heading', 'paragraph', 'gallery'].includes(section.type))
    : [{ id: 'product-description', type: 'paragraph', visible: true, data: { text: props.product.fullDetails?.trim() || '' } } as unknown as ProductSection]
  for (const section of source) {
    if (section.type === 'heading') {
      if (!section.data.title.trim()) continue
      if (current.blocks.length || current.title) groups.push(current)
      current = { id: 'section-' + section.id, title: section.data.title.trim(), blocks: [] }
    } else if (section.type === 'paragraph') {
      if (section.data.text.trim()) current.blocks.push({ id: section.id, kind: 'paragraph', text: section.data.text })
    } else {
      const photos = photosOf(section.data.media)
      if (!photos.length) continue
      if (!groups.length && !current.title && !current.blocks.length && !showcase.length) showcase = photos
      else current.blocks.push({ id: section.id, kind: 'gallery', photos })
    }
  }
  if (current.blocks.length || current.title) groups.push(current)
  return { showcase, groups }
})
const toc = computed(() => content.value.groups.map(group => ({ id: group.id, title: group.title || t('productOverview') })))

// ย่อหน้า: บรรทัดที่ขึ้นต้นด้วย "- " ทั้งก้อนจะแสดงเป็นการ์ดรายการ
const parts = (text: string) => text.split(/\n\s*\n/).map(group => group.trim()).filter(Boolean).map((group) => {
  const rows = group.split('\n').map(line => line.trim()).filter(Boolean)
  return rows.every(line => /^[-•]\s/.test(line))
    ? { list: rows.map(line => line.replace(/^[-•]\s*/, '')) }
    : { text: group }
})

const categories = computed(() => {
  const counts = new Map<string, number>()
  for (const item of props.catalog) if (item.category?.trim()) counts.set(item.category, (counts.get(item.category) || 0) + 1)
  return [...counts].map(([category, count]) => ({ category, count }))
})
const itemPath = (item: StrapiProductItem) => item.slug ? '/products/' + encodeURIComponent(item.slug) : (item.detailRoute || '/products')
const related = computed(() => props.catalog
  .filter(item => item.slug && item.name?.trim() && item.documentId !== props.product.documentId && item.slug !== props.product.slug)
  .slice(0, 3)
  .map(item => ({
    key: item.documentId || item.slug!,
    path: itemPath(item),
    image: mediaUrl(item.image || ''),
    title: props.preview ? item.name : productText({ title: item.name, desc: item.shortDesc || '', link: itemPath(item), translations: item.translations }).title
  })))
const indexPath = (category?: string) => ({ path: '/products', query: category ? { cat: category } : {} })

const style = computed(() => {
  const accent = props.accent && /^#[0-9a-f]{6}$/i.test(props.accent) ? props.accent : '#00c864'
  return { '--pd-accent': accent }
})

// แชร์
const origin = useRequestURL().origin
const canonicalUrl = computed(() => new URL(itemPath(props.product), origin).href)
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
  if (props.preview) return
  try {
    await navigator.clipboard.writeText(canonicalUrl.value)
    shareStatus.value = t('linkCopied')
  } catch {
    shareStatus.value = canonicalUrl.value
  }
}
watch(() => route.path, () => { shareStatus.value = '' })

// ไฮไลต์หัวข้อที่กำลังอ่านในสารบัญ
const active = ref('')
let observer: IntersectionObserver | undefined
function observe() {
  observer?.disconnect()
  if (!import.meta.client || !('IntersectionObserver' in window)) return
  observer = new IntersectionObserver((entries) => {
    const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
    if (visible) active.value = visible.target.id
  }, { rootMargin: '-20% 0px -65% 0px' })
  for (const item of toc.value) {
    const element = document.getElementById(item.id)
    if (element) observer.observe(element)
  }
}
onMounted(() => nextTick(observe))
watch(toc, () => nextTick(observe))
onBeforeUnmount(() => observer?.disconnect())
function jump(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
const ctaTitle = computed(() => t('productCtaTitle').replace('{name}', nameParts.value.brand))
</script>

<template>
  <div class="pd-page min-h-screen bg-[#f7f9fb] text-[#0b1f1a] dark:bg-[#06100c] dark:text-[#e9f5ef]" :style="style" @click.capture="preview && $event.preventDefault()">
    <AppHeader />
    <main class="no-heading-bar mx-auto max-w-[1320px] px-4 pb-14 pt-24 sm:px-8 lg:px-12">
      <nav :aria-label="t('breadcrumb')" class="mb-5 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <NuxtLink to="/" :aria-label="t('home')" class="hover:text-[var(--pd-accent)]"><House class="size-4" /></NuxtLink><ChevronRight class="size-3 shrink-0" />
        <NuxtLink :to="indexPath()" class="inline-flex shrink-0 items-center gap-1.5 font-semibold text-slate-700 hover:text-[var(--pd-accent)] dark:text-slate-200">
          <BrandIcon name="product" class="size-4 text-emerald-600 dark:text-emerald-300" />{{ t('products') }}
        </NuxtLink>
        <ChevronRight class="size-3 shrink-0" /><span aria-current="page" class="truncate">{{ fullName }}</span>
      </nav>

      <!-- ส่วนหัวสินค้า -->
      <section class="pd-hero relative isolate overflow-hidden rounded-[2rem] px-6 py-10 text-white sm:px-10 sm:py-14 lg:px-14 lg:py-16">
        <div class="pd-hero__grid" aria-hidden="true" />
        <div class="pd-hero__glow pd-hero__glow--a" aria-hidden="true" />
        <div class="pd-hero__glow pd-hero__glow--b" aria-hidden="true" />
        <div class="relative grid items-center gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span v-if="product.category?.trim()" class="pd-chip"><span class="pd-dot" aria-hidden="true" />{{ categoryText(product.category) }}</span>
              <span v-if="product.badge?.trim()" class="pd-chip pd-mono !text-[11px] tracking-[0.14em]"><Sparkles class="size-3.5 text-[var(--pd-accent-light)]" />{{ product.badge }}</span>
            </div>
            <h1 class="mt-6 break-words font-extrabold leading-[1.05] tracking-tight">
              <span class="pd-gradient-text block text-[clamp(2.6rem,6vw,4.75rem)]"><FormattedText :text="nameParts.brand" /></span>
              <span v-if="nameParts.descriptor" class="mt-3 block text-[clamp(1.2rem,2.2vw,1.75rem)] font-bold leading-snug text-white/85">{{ nameParts.descriptor }}</span>
            </h1>
            <p v-if="lead" class="mt-5 max-w-2xl text-base leading-relaxed text-white/70 sm:text-lg"><FormattedText :text="lead" /></p>
            <p v-for="(paragraph, index) in heroText.split(/\n\s*\n/).filter(Boolean)" :key="index" class="mt-3 max-w-2xl text-sm leading-relaxed text-white/60"><FormattedText :text="paragraph" links /></p>
            <ul v-if="features.length" class="mt-7 flex flex-wrap gap-2.5">
              <li v-for="feature in features" :key="feature" class="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-2 text-sm text-white/85 backdrop-blur">
                <span class="grid size-5 place-items-center rounded-full bg-[var(--pd-accent)] text-white"><Check class="size-3" stroke-width="3" /></span>{{ feature }}
              </li>
            </ul>
            <div class="mt-9 flex flex-wrap gap-3">
              <template v-if="heroButtons.length">
                <a v-for="(button, index) in heroButtons" :key="index" :href="safeNewsUrl(button.url)" :class="index ? 'pd-btn-ghost' : 'pd-btn'">{{ button.label }}<ArrowRight v-if="!index" class="size-4" /></a>
              </template>
              <template v-else>
                <NuxtLink to="/contact" class="pd-btn">{{ t('talkToExpert') }}<ArrowRight class="size-4" /></NuxtLink>
                <a v-if="toc.length" :href="'#' + toc[0]!.id" class="pd-btn-ghost" @click.prevent="jump(toc[0]!.id)">{{ t('exploreDetails') }}<ArrowDown class="size-4" /></a>
              </template>
            </div>
          </div>

          <!-- ภาพแกนกลาง: โลโก้สินค้าล้อมด้วยวงโคจร -->
          <div class="pd-core relative mx-auto aspect-square w-full max-w-[260px] sm:max-w-[420px]" aria-hidden="true">
            <div class="pd-core__ring pd-core__ring--1"><i /></div>
            <div class="pd-core__ring pd-core__ring--2"><i /><i /></div>
            <div class="pd-core__ring pd-core__ring--3" />
            <div class="absolute inset-[27%] grid place-items-center overflow-hidden rounded-[2rem] border border-white/15 bg-white shadow-[0_0_80px_-10px_var(--pd-accent)]">
              <img v-if="productImage" :src="productImage" alt="" class="absolute inset-[12%] h-[76%] w-[76%] object-contain">
              <span v-else class="pd-gradient-text text-3xl font-black">{{ nameParts.brand.slice(0, 2) }}</span>
            </div>
            <span v-for="(item, index) in toc.slice(0, 3)" :key="item.id" class="pd-node pd-mono hidden sm:flex" :class="'pd-node--' + (index + 1)">
              <b>{{ String(index + 1).padStart(2, '0') }}</b><span class="truncate">{{ item.title }}</span>
            </span>
          </div>
        </div>
      </section>

      <div v-if="content.showcase.length" class="relative z-10 mx-auto -mt-2 max-w-5xl px-0 pt-8 sm:px-6">
        <ProductMediaFrame :photos="content.showcase" :label="fullName" eager />
      </div>

      <div class="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-12">
        <article class="no-heading-bar relative min-w-0 break-words">
          <div class="pd-rail" aria-hidden="true" />
          <section v-for="(group, gIndex) in content.groups" :id="group.id" :key="group.id" class="relative scroll-mt-28 pb-12 last:pb-4 sm:pl-16">
            <header class="mb-5 flex items-start gap-4">
              <span class="pd-index pd-mono">{{ String(gIndex + 1).padStart(2, '0') }}</span>
              <h2 class="pt-0.5 text-2xl font-extrabold leading-snug tracking-tight sm:text-[1.85rem]"><FormattedText :text="group.title || t('productOverview')" /></h2>
            </header>
            <div class="space-y-5">
              <template v-for="block in group.blocks" :key="block.id">
                <div v-if="block.kind === 'paragraph'" class="space-y-4">
                  <template v-for="(part, pIndex) in parts(block.text)" :key="pIndex">
                    <ul v-if="part.list" class="grid gap-3 sm:grid-cols-2">
                      <li v-for="(line, lIndex) in part.list" :key="lIndex" class="pd-tile flex gap-3 rounded-2xl p-4 text-[0.95rem] leading-relaxed">
                        <span class="mt-0.5 grid size-6 shrink-0 place-items-center rounded-lg bg-[color-mix(in_srgb,var(--pd-accent)_14%,transparent)] text-[var(--pd-accent-text)]"><Check class="size-3.5" stroke-width="3" /></span>
                        <span class="min-w-0"><FormattedText :text="line" links /></span>
                      </li>
                    </ul>
                    <p v-else class="whitespace-pre-wrap text-base leading-[1.9] text-slate-700 sm:text-[1.05rem] dark:text-slate-300 [&_a]:font-semibold [&_a]:text-[var(--pd-accent-text)]"><FormattedText :text="part.text" links /></p>
                  </template>
                </div>
                <ProductMediaFrame v-else :photos="block.photos" :label="group.title || fullName" />
              </template>
            </div>
          </section>

          <div class="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-900/10 pt-5 dark:border-white/10 sm:ml-16">
            <span class="mr-3 text-sm font-bold">{{ t('shareProduct') }}</span>
            <button type="button" :aria-label="t('copyLink')" class="pd-share" @click="copyLink"><Link2 class="size-4" /></button>
            <a v-for="link in shareLinks" :key="link.name" :href="link.url" :aria-label="'แชร์ทาง ' + link.name" target="_blank" rel="noopener noreferrer" class="pd-share text-xs font-extrabold">{{ link.label }}</a>
            <span role="status" class="break-all text-xs">{{ shareStatus }}</span>
          </div>
        </article>

        <aside class="space-y-5 self-start lg:sticky lg:top-24">
          <nav v-if="toc.length > 1" :aria-label="t('onThisPage')" class="pd-card hidden rounded-2xl p-5 lg:block">
            <p class="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{{ t('onThisPage') }}</p>
            <ol class="space-y-0.5">
              <li v-for="(item, index) in toc" :key="item.id">
                <a :href="'#' + item.id" class="pd-toc" :class="{ 'is-active': active === item.id }" @click.prevent="jump(item.id)">
                  <span class="pd-mono text-[11px] opacity-60">{{ String(index + 1).padStart(2, '0') }}</span><span class="line-clamp-2">{{ item.title }}</span>
                </a>
              </li>
            </ol>
          </nav>

          <nav v-if="categories.length" :aria-label="t('productCategories')" class="pd-card rounded-2xl p-5">
            <h2 class="mb-3 text-base font-extrabold">{{ t('productCategories') }}</h2>
            <NuxtLink :to="indexPath()" class="pd-cat">{{ t('all') }}<span>{{ catalog.length }}</span></NuxtLink>
            <NuxtLink v-for="entry in categories" :key="entry.category" :to="indexPath(entry.category)" class="pd-cat" :class="{ 'is-active': categoryText(entry.category) === categoryText(product.category || '') }">
              {{ categoryText(entry.category) }}<span>{{ entry.count }}</span>
            </NuxtLink>
          </nav>

          <nav v-if="related.length" :aria-label="t('relatedProducts')" class="pd-card rounded-2xl p-5">
            <h2 class="mb-2 text-base font-extrabold">{{ t('relatedProducts') }}</h2>
            <NuxtLink v-for="item in related" :key="item.key" :to="item.path" class="group flex items-center gap-3 rounded-xl p-2 transition hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.05]">
              <span class="grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-slate-900/[0.06] bg-white p-1.5 dark:border-white/10">
                <img v-if="item.image" :src="item.image" alt="" loading="lazy" class="max-h-full max-w-full object-contain">
              </span>
              <span class="line-clamp-2 flex-1 text-sm font-semibold leading-snug">{{ item.title }}</span>
              <ArrowRight class="size-4 shrink-0 text-[var(--pd-accent-text)] transition group-hover:translate-x-0.5" />
            </NuxtLink>
          </nav>
        </aside>
      </div>

      <!-- ชวนติดต่อ -->
      <section class="pd-hero relative isolate mt-14 overflow-hidden rounded-[2rem] px-6 py-12 text-white sm:px-12 sm:py-14">
        <div class="pd-hero__grid" aria-hidden="true" />
        <div class="pd-hero__glow pd-hero__glow--a" aria-hidden="true" />
        <div class="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div class="max-w-2xl">
            <p class="text-sm font-bold uppercase tracking-wider text-[var(--pd-accent-light)]">{{ t('productCtaEyebrow') }}</p>
            <h2 class="mt-3 text-[clamp(1.6rem,3vw,2.4rem)] font-extrabold leading-tight">{{ ctaTitle }}</h2>
            <p class="mt-3 text-white/70">{{ t('productCtaText') }}</p>
            <p class="mt-4 inline-flex items-center gap-2 text-sm text-white/60"><Clock3 class="size-4" />{{ t('inquiryResponse') }}</p>
          </div>
          <div class="flex shrink-0 flex-wrap gap-3">
            <NuxtLink to="/contact" class="pd-btn">{{ t('talkToExpert') }}<ArrowRight class="size-4" /></NuxtLink>
            <NuxtLink to="/products" class="pd-btn-ghost">{{ t('browseProducts') }}</NuxtLink>
          </div>
        </div>
      </section>
    </main>
    <footer class="bg-[#032a26] text-white">
      <div class="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-9 lg:px-14">
        <NuxtLink to="/" class="text-lg font-extrabold">IGENCO</NuxtLink>
        <div class="flex flex-wrap gap-x-4 gap-y-1 text-xs"><NuxtLink to="/privacy-policy">{{ t('privacyPolicyTitle') }}</NuxtLink><span>© IGENCO Co., Ltd.</span></div>
      </div>
    </footer>
  </div>
</template>

<style>
.pd-page {
  --pd-accent-light: color-mix(in srgb, var(--pd-accent) 45%, white);
  --pd-accent-text: color-mix(in srgb, var(--pd-accent) 85%, black);
  --pd-ink: color-mix(in srgb, var(--pd-accent) 12%, #050a12);
}
.dark .pd-page { --pd-accent-text: var(--pd-accent-light); }
.pd-mono { font-family: ui-monospace, 'SF Mono', 'JetBrains Mono', Menlo, Consolas, monospace; }

.pd-hero { background: radial-gradient(120% 140% at 100% 0%, color-mix(in srgb, var(--pd-accent) 38%, transparent) 0%, transparent 55%), var(--pd-ink); box-shadow: 0 40px 80px -40px color-mix(in srgb, var(--pd-accent) 55%, transparent); }
.pd-hero__grid { position: absolute; inset: 0; z-index: -1; background-image: linear-gradient(rgb(255 255 255 / 0.06) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.06) 1px, transparent 1px); background-size: 44px 44px; mask-image: radial-gradient(ellipse 80% 70% at 70% 40%, black 20%, transparent 75%); }
.pd-hero__glow { position: absolute; z-index: -1; border-radius: 9999px; filter: blur(70px); opacity: 0.55; animation: pd-float 12s ease-in-out infinite; }
.pd-hero__glow--a { width: 420px; height: 420px; right: -80px; top: -120px; background: var(--pd-accent); }
.pd-hero__glow--b { width: 320px; height: 320px; left: -120px; bottom: -160px; background: #00c864; opacity: 0.25; animation-delay: -6s; }
.pd-gradient-text { background: linear-gradient(100deg, #fff 10%, var(--pd-accent-light) 60%, #7dfcc1 100%); -webkit-background-clip: text; background-clip: text; color: transparent; }
.pd-chip { display: inline-flex; align-items: center; gap: 0.5rem; border-radius: 9999px; border: 1px solid rgb(255 255 255 / 0.14); background: rgb(255 255 255 / 0.07); padding: 0.4rem 0.85rem; font-size: 0.8rem; font-weight: 700; color: rgb(255 255 255 / 0.9); backdrop-filter: blur(8px); }
.pd-dot { width: 0.5rem; height: 0.5rem; border-radius: 9999px; background: #3ddc8e; box-shadow: 0 0 0 0 rgb(61 220 142 / 0.7); animation: pd-pulse 2.2s infinite; }
.pd-btn, .pd-btn-ghost { display: inline-flex; align-items: center; gap: 0.5rem; border-radius: 9999px; padding: 0.85rem 1.4rem; font-size: 0.95rem; font-weight: 700; transition: transform .2s, box-shadow .2s, background-color .2s; }
.pd-btn { background: linear-gradient(135deg, var(--pd-accent), color-mix(in srgb, var(--pd-accent) 55%, #00c864)); color: #fff; box-shadow: 0 10px 30px -10px var(--pd-accent), inset 0 1px 0 rgb(255 255 255 / 0.25); }
.pd-btn:hover { transform: translateY(-2px); box-shadow: 0 16px 40px -12px var(--pd-accent), inset 0 1px 0 rgb(255 255 255 / 0.25); }
.pd-btn-ghost { border: 1px solid rgb(255 255 255 / 0.2); color: #fff; background: rgb(255 255 255 / 0.04); }
.pd-btn-ghost:hover { background: rgb(255 255 255 / 0.1); }

.pd-core__ring { position: absolute; border-radius: 9999px; border: 1px solid rgb(255 255 255 / 0.12); }
.pd-core__ring--1 { inset: 14%; border-style: dashed; animation: pd-spin 26s linear infinite; }
.pd-core__ring--2 { inset: 3%; animation: pd-spin 40s linear infinite reverse; }
.pd-core__ring--3 { inset: 22%; border-color: color-mix(in srgb, var(--pd-accent) 50%, transparent); box-shadow: inset 0 0 40px color-mix(in srgb, var(--pd-accent) 30%, transparent); }
.pd-core__ring i { position: absolute; width: 10px; height: 10px; border-radius: 9999px; background: var(--pd-accent-light); box-shadow: 0 0 16px var(--pd-accent-light); top: -5px; left: calc(50% - 5px); }
.pd-core__ring i + i { top: auto; bottom: -5px; background: #7dfcc1; box-shadow: 0 0 16px #7dfcc1; }
.pd-node { position: absolute; max-width: 62%; align-items: center; gap: 0.5rem; border-radius: 0.8rem; border: 1px solid rgb(255 255 255 / 0.14); background: rgb(10 14 24 / 0.6); padding: 0.45rem 0.7rem; font-size: 11px; color: rgb(255 255 255 / 0.85); backdrop-filter: blur(10px); animation: pd-float 7s ease-in-out infinite; }
.pd-node b { color: var(--pd-accent-light); }
.pd-node--1 { top: 6%; left: -4%; }
.pd-node--2 { top: 44%; right: -6%; animation-delay: -2.5s; }
.pd-node--3 { bottom: 6%; left: 4%; animation-delay: -5s; }

.pd-frame { padding: 1px; border-radius: 1.4rem; background: linear-gradient(140deg, color-mix(in srgb, var(--pd-accent) 60%, transparent), rgb(148 163 184 / 0.2) 40%, color-mix(in srgb, #00c864 45%, transparent)); box-shadow: 0 30px 70px -35px color-mix(in srgb, var(--pd-accent) 60%, transparent); outline: none; }
.pd-frame__inner { background: #fff; }
.dark .pd-frame__inner { background: #0b1712; }
.pd-grid-bg { background-color: #f8fafc; background-image: radial-gradient(rgb(15 23 42 / 0.08) 1px, transparent 1px); background-size: 16px 16px; }
.dark .pd-grid-bg { background-color: #08120e; background-image: radial-gradient(rgb(255 255 255 / 0.07) 1px, transparent 1px); }
.pd-nav { position: absolute; top: 50%; z-index: 10; display: grid; width: 2.5rem; height: 2.5rem; place-items: center; border-radius: 9999px; transform: translateY(-50%); background: rgb(5 10 18 / 0.55); color: #fff; border: 1px solid rgb(255 255 255 / 0.2); backdrop-filter: blur(6px); opacity: 0.85; transition: opacity .2s, background-color .2s; }
.pd-nav:hover { opacity: 1; background: rgb(5 10 18 / 0.8); }

.pd-rail { position: absolute; left: 1.2rem; top: 0.5rem; bottom: 4rem; width: 1px; background: linear-gradient(to bottom, var(--pd-accent), color-mix(in srgb, #00c864 60%, transparent) 60%, transparent); opacity: 0.5; display: none; }
@media (min-width: 640px) { .pd-rail { display: block; } .pd-index { margin-left: -4rem; } }
.pd-index { position: relative; display: grid; width: 2.5rem; height: 2.5rem; flex-shrink: 0; place-items: center; border-radius: 0.85rem; font-size: 0.8rem; font-weight: 800; color: #fff; background: linear-gradient(135deg, var(--pd-accent), color-mix(in srgb, var(--pd-accent) 50%, #00c864)); box-shadow: 0 0 0 6px #f7f9fb, 0 8px 24px -8px var(--pd-accent); }
.dark .pd-index { box-shadow: 0 0 0 6px #06100c, 0 8px 24px -8px var(--pd-accent); }
.pd-tile { border: 1px solid rgb(15 23 42 / 0.07); background: #fff; box-shadow: 0 1px 2px rgb(15 23 42 / 0.04); transition: transform .2s, border-color .2s, box-shadow .2s; color: rgb(30 41 59); }
.pd-tile:hover { transform: translateY(-2px); border-color: color-mix(in srgb, var(--pd-accent) 40%, transparent); box-shadow: 0 12px 30px -18px var(--pd-accent); }
.dark .pd-tile { border-color: rgb(255 255 255 / 0.08); background: rgb(255 255 255 / 0.03); color: rgb(226 232 240); }

.pd-card { border: 1px solid rgb(15 23 42 / 0.07); background: rgb(255 255 255 / 0.85); box-shadow: 0 1px 2px rgb(15 23 42 / 0.04); backdrop-filter: blur(10px); }
.dark .pd-card { border-color: rgb(255 255 255 / 0.08); background: rgb(255 255 255 / 0.03); }
.pd-toc { display: flex; gap: 0.7rem; border-left: 2px solid transparent; padding: 0.45rem 0.6rem; font-size: 0.85rem; line-height: 1.4; color: rgb(71 85 105); transition: color .2s, border-color .2s, background-color .2s; border-radius: 0 0.5rem 0.5rem 0; }
.dark .pd-toc { color: rgb(148 163 184); }
.pd-toc:hover { color: var(--pd-accent-text); }
.pd-toc.is-active { border-color: var(--pd-accent); color: var(--pd-accent-text); background: color-mix(in srgb, var(--pd-accent) 8%, transparent); font-weight: 700; }
.pd-cat { display: flex; justify-content: space-between; gap: 0.75rem; border-radius: 0.7rem; padding: 0.55rem 0.7rem; font-size: 0.875rem; font-weight: 600; transition: background-color .2s; }
.pd-cat span { border-radius: 9999px; background: rgb(15 23 42 / 0.05); padding: 0 0.55rem; font-size: 0.75rem; line-height: 1.5rem; }
.dark .pd-cat span { background: rgb(255 255 255 / 0.08); }
.pd-cat:hover { background: rgb(15 23 42 / 0.04); }
.dark .pd-cat:hover { background: rgb(255 255 255 / 0.05); }
.pd-cat.is-active { background: color-mix(in srgb, var(--pd-accent) 12%, transparent); color: var(--pd-accent-text); }
.pd-share { display: inline-flex; width: 2.5rem; height: 2.5rem; align-items: center; justify-content: center; border-radius: 0.8rem; border: 1px solid rgb(15 23 42 / 0.1); transition: border-color .2s, color .2s; }
.dark .pd-share { border-color: rgb(255 255 255 / 0.12); }
.pd-share:hover { border-color: var(--pd-accent); color: var(--pd-accent-text); }

@keyframes pd-spin { to { transform: rotate(360deg); } }
@keyframes pd-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
@keyframes pd-pulse { 0% { box-shadow: 0 0 0 0 rgb(61 220 142 / 0.6); } 70% { box-shadow: 0 0 0 8px rgb(61 220 142 / 0); } 100% { box-shadow: 0 0 0 0 rgb(61 220 142 / 0); } }
@media (prefers-reduced-motion: reduce) {
  .pd-hero__glow, .pd-core__ring, .pd-node, .pd-dot { animation: none !important; }
}
</style>
