<script setup lang="ts">
import { ArrowLeft, ArrowRight, Cpu, Layers, Code2, ShoppingBag } from 'lucide-vue-next'
import AppHeader from '~/components/AppHeader.vue'
import ContactFooter from '~/components/ContactFooter.vue'
import { useStrapiContent } from '~/composables/useStrapiContent'
import { useStablePublishedData } from '~/composables/useStablePublishedData'
import { useLiveRefresh } from '~/composables/useLiveRefresh'
import { productCardFormatting, productPath } from '~/shared/productBlocks'
import { isPathPublished, mergeNavbarConfig } from '~/shared/navbarConfig'
import { mergeCustomPage } from '~/shared/customPage'
import { localizedPageContent } from '~/shared/contentTranslations'

const CATEGORY_BY_SLUG: Record<string, { name: string; defaultTitle: string; defaultSubtitle: string }> = {
  'enterprise-software': {
    name: 'Enterprise Software',
    defaultTitle: 'Enterprise Software',
    defaultSubtitle: 'ซอฟต์แวร์บริหารจัดการระดับองค์กร ครอบคลุมงานทรัพยากรบุคคล ลงทะเบียน คิวอัจฉริยะ บัญชี และระบบเอกสารอิเล็กทรอนิกส์'
  },
  'service-development': {
    name: 'Service Development',
    defaultTitle: 'Service Development',
    defaultSubtitle: 'บริการออกแบบ พัฒนาซอฟต์แวร์ตามความต้องการ และจัดหาทีมผู้เชี่ยวชาญด้าน IT'
  },
  'e-commerce': {
    name: 'E-Commerce',
    defaultTitle: 'B2B/B2C E-Commerce',
    defaultSubtitle: 'โซลูชันแพลตฟอร์มขายสินค้าออนไลน์และระบบบริหารจัดการหน้าร้านครบวงจร'
  }
}

const route = useRoute()
const slug = computed(() => String(route.params.slug || '').toLowerCase())
const categoryMeta = computed(() => CATEGORY_BY_SLUG[slug.value])

if (!categoryMeta.value) {
  throw createError({ statusCode: 404, statusMessage: 'ไม่พบหมวดหมู่สินค้าที่ต้องการ' })
}

const { t, categoryText, tr } = useSiteText()
const productText = useProductText()
const { getProducts } = useStrapiContent()
const requestFetch = useRequestFetch()

const publishedProducts = await useStablePublishedData(`category-products-${slug.value}`, getProducts)

const { data: fetchedNavbar, refresh: refreshNavbar } = await useAsyncData(
  `category-navbar-${slug.value}`,
  () => requestFetch<{ data: unknown }>('/api/navbar-config')
)

const { data: fetchedPage, refresh: refreshPage } = await useAsyncData(
  `category-page-cms-${slug.value}`,
  () => requestFetch<{ data: unknown }>(`/api/custom-pages/category-${encodeURIComponent(slug.value)}`).catch(() => ({ data: null }))
)

const navbarConfig = computed(() => mergeNavbarConfig(fetchedNavbar.value?.data))
const { locale } = useLocale()
const pageContent = computed(() =>
  localizedPageContent(mergeCustomPage(fetchedPage.value?.data, categoryMeta.value?.defaultTitle || slug.value), locale.value)
)

useLiveRefresh(async () => {
  await Promise.all([refreshNavbar(), refreshPage()])
})

useSeoMeta({
  title: () => `${pageContent.value.seoTitle || categoryMeta.value?.defaultTitle} | IGENCO`,
  description: () => pageContent.value.seoDescription || categoryMeta.value?.defaultSubtitle
})

const categoryProducts = computed(() => {
  const catName = categoryMeta.value?.name
  if (!catName) return []
  return (publishedProducts.value || [])
    .filter((sp) => {
      if (sp.category !== catName) return false
      const p = productPath(sp)
      return !p || isPathPublished(navbarConfig.value.items, p)
    })
    .map((sp, idx) => ({
      id: sp.id || 3000 + idx,
      title: sp.name,
      translations: sp.translations,
      category: sp.category || catName,
      desc: sp.shortDesc || '',
      cardFormat: productCardFormatting(sp.blocks),
      badge: sp.badge || 'ENTERPRISE GRADE',
      image: sp.image,
      link: productPath(sp) || '',
      accentColor: '#00A854'
    }))
})

const categoryIcon = computed(() => {
  if (categoryMeta.value?.name === 'Service Development') return Code2
  if (categoryMeta.value?.name === 'E-Commerce') return ShoppingBag
  return Layers
})
</script>

<template>
  <div class="relative min-h-screen overflow-x-clip">
    <ProductParticleField accent="#00a854" />
    <AppHeader />

    <main class="relative z-10 mx-auto max-w-7xl px-4 pb-24 pt-28 sm:px-6 sm:pt-32">
      <!-- Breadcrumb -->
      <div class="mb-6 flex flex-wrap items-center gap-2 text-xs font-bold opacity-75">
        <NuxtLink to="/" class="inline-flex items-center gap-1.5 hover:text-[#00A854] dark:hover:text-[#00FF88] transition-colors">
          <ArrowLeft class="h-3.5 w-3.5" />
          {{ tr('กลับหน้าแรก') }}
        </NuxtLink>
        <span>/</span>
        <NuxtLink to="/products" class="hover:text-[#00A854] dark:hover:text-[#00FF88] transition-colors">
          {{ tr('ผลิตภัณฑ์และบริการ') }}
        </NuxtLink>
        <span>/</span>
        <span class="text-[#008A45] dark:text-[#00FF88]">{{ categoryText(categoryMeta?.name || '') }}</span>
      </div>

      <!-- Category Hero Header (Editable from Admin) -->
      <header class="mb-10 space-y-3 border-b border-current/10 pb-8">
        <div class="inline-flex items-center gap-2 rounded-full border border-[#00C864]/30 bg-[#00C864]/10 px-3.5 py-1.5 text-xs font-mono font-bold text-[#008A45] dark:text-[#00FF88]">
          <component :is="categoryIcon" class="h-3.5 w-3.5" />
          <span>{{ tr(categoryMeta?.name) }}</span>
          <span class="opacity-60">· {{ tr(categoryProducts.length) }} ระบบ</span>
        </div>
        <h1 class="font-display text-3xl font-extrabold tracking-tight text-[#022C22] dark:text-white sm:text-5xl">
          <FormattedText :text="tr(pageContent.title)" />
        </h1>
        <p class="max-w-3xl text-sm leading-relaxed opacity-75 sm:text-base">
          <FormattedText :text="pageContent.subtitle || categoryMeta?.defaultSubtitle" links />
        </p>
      </header>

      <!-- Optional CMS Content Blocks above products (if edited in Admin) -->
      <section v-if="fetchedPage?.data && pageContent.blocks.length" class="mb-10 rounded-3xl border border-current/10 bg-white/85 dark:bg-[#061811]/90 p-6 sm:p-8 shadow-sm">
        <NewsBlockArticle :blocks="pageContent.blocks" />
      </section>

      <!-- Filtered Products Grid (ONLY this category) -->
      <div v-if="categoryProducts.length" class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        <article
          v-for="(product, idx) in categoryProducts"
          :key="product.link || product.title"
          class="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#00A854]/25 bg-white/95 p-5 shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl dark:bg-[#0a1914] sm:p-6"
        >
          <div aria-hidden="true" class="pointer-events-none absolute inset-x-0 top-0 h-1 bg-[#00A854]" />
          <div aria-hidden="true" class="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[#00A854] opacity-20 blur-2xl transition-opacity duration-300 group-hover:opacity-40" />

          <div class="relative z-10 space-y-3">
            <div class="flex items-start justify-between gap-2">
              <span class="rounded-full border border-[#00A854]/25 bg-[#00A854]/10 px-2.5 py-1 text-[10px] font-mono font-bold text-[#008A45] dark:text-[#00FF88]">
                {{ categoryText(product.category) }}
              </span>
              <span class="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-mono font-extrabold text-[#008A45] dark:border-[#00FF88]/30 dark:bg-[#00FF88]/12 dark:text-[#00FF88]">
                #{{ String(idx + 1).padStart(2, '0') }}
              </span>
            </div>

            <NuxtLink
              v-if="product.link"
              :to="product.link"
              :style="{ textAlign: product.cardFormat.title?.alignment }"
              class="block text-base font-extrabold leading-snug text-[#022C22] transition-colors group-hover:text-[#00C864] dark:text-white dark:group-hover:text-[#00FF88] sm:text-lg"
            >
              <FormattedText :text="productText(product).title" />
            </NuxtLink>
            <h2 v-else :style="{ textAlign: product.cardFormat.title?.alignment }" class="text-base font-extrabold leading-snug text-[#022C22] dark:text-white sm:text-lg">
              <FormattedText :text="productText(product).title" />
            </h2>

            <p :style="{ textAlign: product.cardFormat.description?.alignment }" class="line-clamp-2 min-h-[2.5rem] text-xs leading-relaxed text-slate-600 dark:text-emerald-100/75 sm:text-sm">
              <FormattedText :text="productText(product).desc" />
            </p>
          </div>

          <NuxtLink
            v-if="product.link"
            :to="product.link"
            class="my-4 flex aspect-[16/10] items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-2.5 dark:border-white/15"
          >
            <img
              v-if="product.image"
              :src="product.image"
              :alt="tr(product.title)"
              class="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            >
            <Cpu v-else class="size-10 text-[#00C864]" />
          </NuxtLink>

          <div class="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-white/10">
            <NuxtLink
              v-if="product.link"
              :to="product.link"
              class="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-[#00A854] transition-all hover:bg-[#00C864] hover:text-white dark:border-[#00FF88]/30 dark:bg-[#00FF88]/12 dark:text-[#00FF88] dark:hover:bg-[#00FF88] dark:hover:text-[#022C22]"
            >
              <span>{{ t('details') }}</span>
              <ArrowRight class="h-3.5 w-3.5" />
            </NuxtLink>
          </div>
        </article>
      </div>

      <div v-else class="rounded-2xl border border-current/10 bg-white/80 p-10 text-center text-sm opacity-75 dark:bg-[#061811]">
        ยังไม่มีสินค้าในหมวดหมู่ {{ tr(categoryMeta?.name) }} ที่เปิดแสดงผลบนเว็บ
      </div>
    </main>

    <ContactFooter />
  </div>
</template>
