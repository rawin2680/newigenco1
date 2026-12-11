<script setup lang="ts">
import { ChevronRight, House, ArrowRight, UserRound, Link2, CalendarCheck, QrCode, ListOrdered } from 'lucide-vue-next'
import { newsPath, resolveNewsImage, type NewsItem } from '~/composables/useNews'
import { articleBlocks } from '~/composables/articleBlocks'
import { plainFormattedText, safeNewsUrl, selectNewsBlocks } from '~/shared/newsBlocks'

const props = defineProps<{ article: NewsItem; catalog: NewsItem[]; preview?: boolean; product?: boolean; heading?: string }>()
const route = useRoute()
const { t, categoryText } = useSiteText()
const { locale } = useLocale()
const isRegist = computed(() => props.product && props.article.slug === 'regist-ai')
const registCopy = {
  th: { summary: 'จัดการงานอบรม สัมมนา และกิจกรรม ตั้งแต่เปิดรับสมัครออนไลน์ เช็กอินด้วย QR Code ไปจนถึงจัดคิวด้วย i-Queue', details: 'ดูรายละเอียดระบบ', steps: ['ลงทะเบียนออนไลน์', 'เช็กอินด้วย QR Code', 'จัดคิวด้วย i-Queue'] },
  en: { summary: 'Manage training, seminars, and events from online registration and QR check-in to queue management with i-Queue.', details: 'Explore the system', steps: ['Online registration', 'QR check-in', 'Queue management with i-Queue'] },
  zh: { summary: '管理培训、研讨会及活动的在线报名、二维码签到和 i-Queue 排队流程。', details: '查看系统详情', steps: ['在线报名', '二维码签到', '使用 i-Queue 管理排队'] }
}
const workflowIcons = [CalendarCheck, QrCode, ListOrdered]
const { newsText } = useNewsText()
const productText = useProductText()
const relatedText = (item: NewsItem) => props.preview ? item : props.product
  ? { ...item, title: productText({ title: item.title, desc: item.summary, link: itemPath(item), translations: item.translations }).title }
  : newsText(item)
const displayHeading = computed(() => {
  const heading = props.heading?.trim() ??
    (props.article.detailHeading?.trim() || (props.product ? '' : props.article.title.trim()))
  if (!props.product || props.preview || !heading) return heading
  const localized = relatedText(props.article).title
  return localized === props.article.title ? heading : localized
})
const blocks = computed(() => articleBlocks(props.article))
const strapiUrl = useRuntimeConfig().public.strapiUrl as string
const mediaUrl = (url: string) => {
  const value = safeNewsUrl(resolveNewsImage(url, strapiUrl))
  return /^(https?:\/\/|\/)/.test(value) ? value : ''
}
const orderedBlocks = computed(() => blocks.value.filter(block => ['heading', 'paragraph', 'gallery', 'image'].includes(block.type)))
const visible = computed(() => {
  const content = selectNewsBlocks(orderedBlocks.value, [], mediaUrl)
  if (props.product || content.some(block => block.type === 'image' || block.type === 'gallery')) return content

  const urls = [...new Set([props.article.image, ...(props.article.coverGallery || [])].map(mediaUrl).filter(Boolean))]
  if (!urls.length) return content

  const cover = selectNewsBlocks([{
    id: 'article-cover',
    type: 'gallery',
    visible: true,
    data: {
      title: '', text: '', level: 'h2', url: '', columns: [], rows: [],
      media: urls.map(url => ({ url, alt: plainFormattedText(displayHeading.value), caption: '' }))
    }
  }], [], mediaUrl)
  return [...cover, ...content]
})
const counts = computed(() => {
  const counts = new Map<string, number>()
  for (const news of props.catalog) {
    if (news.category.trim()) counts.set(news.category, (counts.get(news.category) || 0) + 1)
  }
  return [...counts].map(([category, count]) => ({ category, count }))
})
const latest = computed(() => props.catalog
  .filter(item => item.documentId && item.title.trim() && item.documentId !== props.article.documentId)
  .slice(0, 3))
const indexPath = (category?: string) => ({
  path: props.product ? '/products' : '/news',
  query: category ? { cat: category } : {}
})
const itemPath = (item: NewsItem) => props.product && item.slug ? '/products/' + encodeURIComponent(item.slug) : newsPath(item)
const origin = useRequestURL().origin
const canonicalUrl = computed(() => new URL(itemPath(props.article), origin).href)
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
</script>

<template>
  <div class="min-h-screen bg-[#fbfcfc] text-[#082e2b] dark:bg-[#071710] dark:text-[#edf8f2]" :class="{ 'regist-page': isRegist }" @click.capture="preview && $event.preventDefault()">
    <AppHeader />
    <main class="mx-auto max-w-[1320px] px-5 pb-12 pt-24 sm:px-9 lg:px-14">
      <nav :aria-label="t('breadcrumb')" class="mb-7 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
        <NuxtLink to="/" :aria-label="t('home')"><House class="size-4" /></NuxtLink><ChevronRight class="size-3 shrink-0" />
        <NuxtLink :to="indexPath()" class="inline-flex shrink-0 items-center gap-1.5 font-bold text-current">
          <BrandIcon :name="product ? 'product' : 'news'" class="size-4 text-emerald-700 dark:text-emerald-300" />
          {{ product ? t('products') : t('news') }}
        </NuxtLink>
        <ChevronRight class="size-3 shrink-0" /><span aria-current="page" class="truncate">{{ relatedText(article).title }}</span>
      </nav>

      <header v-if="isRegist" class="regist-hero mb-8 grid items-center gap-9 rounded-[1.75rem] px-6 py-9 sm:px-10 sm:py-12 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-14 lg:p-14">
        <div class="relative min-w-0">
          <p v-if="article.category.trim()" class="mb-4 text-sm font-bold text-[#dfceff]">{{ categoryText(article.category) }}</p>
          <h1 class="break-words text-[clamp(1.85rem,4vw,3.5rem)] font-extrabold leading-[1.23] text-white"><FormattedText :text="displayHeading || relatedText(article).title" /></h1>
          <p class="mt-5 max-w-[48ch] text-base leading-relaxed text-[#e5dcf7] sm:text-lg">{{ registCopy[locale].summary }}</p>
          <a v-if="visible.length" href="#regist-details" class="mt-7 inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#e8dbff] px-5 py-2 text-sm font-bold text-[#261741] hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
            {{ registCopy[locale].details }} <ArrowRight class="size-4" aria-hidden="true" />
          </a>
        </div>
        <ol class="regist-workflow relative space-y-3 rounded-[1.4rem] border border-white/20 p-3 sm:p-5">
          <li v-for="(step, index) in registCopy[locale].steps" :key="step" class="relative flex min-h-16 items-center gap-3 rounded-xl border border-white/15 bg-[#24173f] p-3 text-sm font-bold text-white sm:gap-4 sm:text-base">
            <span class="grid size-9 shrink-0 place-items-center rounded-lg bg-[#433066] text-[#eedfff]"><component :is="workflowIcons[index]" class="size-5" aria-hidden="true" /></span>
            <span class="flex-1">{{ step }}</span>
            <span class="pr-1 text-xs tabular-nums text-[#ddc8ff]" aria-hidden="true">0{{ index + 1 }}</span>
          </li>
        </ol>
      </header>

      <div class="grid gap-8 lg:gap-12" :class="counts.length || latest.length ? 'lg:grid-cols-[minmax(0,1fr)_minmax(245px,0.43fr)]' : 'mx-auto max-w-4xl'">
        <article :id="isRegist ? 'regist-details' : undefined" :tabindex="isRegist ? -1 : undefined" class="no-heading-bar min-w-0 space-y-7 break-words" :class="{ 'regist-article scroll-mt-28 rounded-[1.5rem] border p-4 sm:p-8': isRegist }">
          <header v-if="!isRegist && (displayHeading || article.category.trim() || article.date.trim() || article.author?.name?.trim())" class="space-y-3">
            <div v-if="article.category.trim() || article.date.trim() || article.author?.name?.trim()" class="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-slate-600 dark:text-slate-300">
              <span v-if="article.category.trim()" class="rounded-full bg-[var(--detail-accent,#00c864)] px-3 py-1 font-bold text-[var(--detail-badge-text,#052c22)]">{{ categoryText(article.category) }}</span>
              <span v-if="article.date.trim()" class="inline-flex items-center gap-1.5"><BrandIcon name="calendar" class="size-4" />{{ article.date }}</span>
              <span v-if="article.author?.name?.trim()" class="inline-flex items-center gap-1.5"><UserRound class="size-4" />{{ t('articleBy') }} {{ article.author.name }}</span>
            </div>
            <h1 v-if="displayHeading" class="text-[clamp(1.75rem,3.2vw,3rem)] font-extrabold leading-[1.18] text-[var(--detail-accent,#008A45)] dark:text-[var(--detail-accent-dark,#00FF88)]"><FormattedText :text="displayHeading" /></h1>
          </header>

          <NewsBlockArticle v-if="visible.length" :blocks="visible" />

          <div class="flex flex-wrap items-center gap-2 border-t border-current/10 pt-4">
            <span class="mr-3 text-sm font-bold">{{ product ? t('shareProduct') : t('shareArticle') }}</span>
            <button type="button" :aria-label="t('copyLink')" class="inline-flex size-10 items-center justify-center rounded-xl border border-current/10" @click="copyLink"><Link2 class="size-4" /></button>
            <a v-for="link in shareLinks" :key="link.name" :href="link.url" :aria-label="'แชร์ทาง ' + link.name" target="_blank" rel="noopener noreferrer" class="inline-flex size-10 items-center justify-center rounded-xl border border-current/10 text-xs font-extrabold">{{ link.label }}</a>
            <span role="status" class="break-all text-xs">{{ shareStatus }}</span>
          </div>
        </article>

        <aside v-if="counts.length || latest.length" class="space-y-5 self-start lg:sticky lg:top-24">
          <nav v-if="counts.length" :aria-label="product ? t('productCategories') : t('newsCategories')" class="rounded-2xl border border-current/10 bg-white p-4 shadow-sm dark:bg-white/5 sm:p-5">
            <h2 class="mb-3 border-l-4 border-[var(--detail-line,#00c864)] pl-3 text-lg font-extrabold">{{ product ? t('productCategories') : t('newsCategories') }}</h2>
            <NuxtLink :to="indexPath()" class="flex justify-between gap-3 border-t border-current/10 px-3 py-2.5 text-sm font-bold">{{ t('all') }}<span class="rounded-full bg-current/5 px-2">{{ catalog.length }}</span></NuxtLink>
            <NuxtLink v-for="entry in counts" :key="entry.category" :to="indexPath(entry.category)" class="flex justify-between gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold hover:bg-[var(--detail-soft,#10b9811a)]" :class="{ 'bg-[var(--detail-soft,#10b98126)]': categoryText(entry.category) === categoryText(article.category) }">
              {{ categoryText(entry.category) }}<span class="rounded-full bg-current/5 px-2">{{ entry.count }}</span>
            </NuxtLink>
          </nav>
          <nav v-if="latest.length" :aria-label="product ? t('relatedProducts') : t('latestNews')" class="space-y-3 rounded-2xl border border-current/10 bg-white p-4 shadow-sm dark:bg-white/5 sm:p-5">
            <h2 class="border-l-4 border-[var(--detail-line,#00c864)] pl-3 text-lg font-extrabold">{{ product ? t('relatedProducts') : t('latestNews') }}</h2>
            <NuxtLink v-for="item in latest" :key="itemPath(item)" :to="itemPath(item)" class="flex items-center gap-3 border-t border-current/10 pt-3">
              <img v-if="mediaUrl(item.image)" :src="mediaUrl(item.image)" alt="" loading="lazy" class="h-14 w-20 rounded-lg object-cover">
              <span class="flex-1 text-sm font-bold">{{ relatedText(item).title }}<span v-if="item.date" class="mt-1 block text-xs font-normal opacity-75">{{ relatedText(item).date }}</span></span>
              <ArrowRight class="size-4 shrink-0 text-[var(--detail-accent,#047857)] dark:text-[var(--detail-accent-dark,#6ee7b7)]" />
            </NuxtLink>
          </nav>
        </aside>
      </div>


      <nav v-if="$slots.navigation" :aria-label="t('articleNavigation')" class="mt-6 flex flex-wrap justify-between gap-4 border-t border-current/10 pt-4 text-sm font-bold">
        <slot name="navigation" />
      </nav>
    </main>
    <footer class="bg-[#032a26] text-white">
      <div class="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-9 lg:px-14">
        <NuxtLink to="/" class="text-lg font-extrabold">IGENCO</NuxtLink>
        <div class="flex flex-wrap gap-x-4 gap-y-1 text-xs"><NuxtLink to="/privacy-policy">{{ t('privacyPolicyTitle') }}</NuxtLink><span>© IGENCO Co., Ltd.</span></div>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.regist-page {
  background: #f7f5fc;
  color: #251b38;
}

.regist-hero {
  background:
    radial-gradient(ellipse at 93% 15%, #6843a2, transparent 55%),
    linear-gradient(125deg, #201439, #352057);
  box-shadow: 0 18px 42px -28px #352057;
}

.regist-workflow {
  background-color: #342451;
  background-image: radial-gradient(#786297 1px, transparent 1px);
  background-size: 14px 14px;
}

.regist-article {
  background: white;
  border-color: #e7e0f1;
}

.regist-article :deep(h2) {
  border-left: 0;
  padding-left: 0;
  padding-top: 1.25rem;
  border-top: 1px solid #e7e0f1;
  color: #43266b;
}

.regist-article :deep(h2 + div),
.regist-article :deep(p.whitespace-pre-wrap) {
  overflow-wrap: anywhere;
}

:global(.dark) .regist-page {
  background: #140f20;
  color: #f3edf9;
}

:global(.dark) .regist-article {
  background: #1e172d;
  border-color: #3c2d51;
}

:global(.dark) .regist-article :deep(h2) {
  border-color: #3c2d51;
  color: #dec8ff;
}
</style>
