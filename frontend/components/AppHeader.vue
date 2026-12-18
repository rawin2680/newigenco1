<script setup lang="ts">
const { tr } = useSiteText()
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { Contrast, ShieldCheck, Menu, X, ArrowUpRight, ArrowRight, Home, Box, Newspaper, Mail, Building2, ChevronDown, ChevronRight } from 'lucide-vue-next'
import { useTheme } from '~/composables/useTheme'
import { useLocale, type SiteLocale } from '~/composables/useLocale'
import { useStablePublishedData } from '~/composables/useStablePublishedData'
import { useStrapiContent } from '~/composables/useStrapiContent'
import { useLiveRefresh } from '~/composables/useLiveRefresh'
import { productPath } from '~/shared/productBlocks'
import { defaultNavbarItems, isPathPublished, mergeNavbarConfig, type NavbarMenuNode } from '~/shared/navbarConfig'

const route = useRoute()
const { toggleTheme } = useTheme()
const { locale, setLocale } = useLocale()
const isMobileMenuOpen = ref(false)
const mobileOpenDropdown = ref<string | null>(null)
const mobileSubDropdown = ref<string | null>(null)
const isScrolled = ref(false)
const isHeroTop = computed(() => route.path === '/' && !isScrolled.value)

const siteLogo = useSiteLogo()
const socialLinks = await useSocialLinks()
await useSiteCoverData()

const langOptions: { code: SiteLocale; label: string }[] = [
  { code: 'th', label: 'TH' },
  { code: 'en', label: 'EN' },
  { code: 'zh', label: 'ZH' }
]
const activeLangIndex = computed(() => Math.max(0, langOptions.findIndex(l => l.code === locale.value)))

const thCopy: Record<string, string> = {
    companySub: 'บริษัท ไอเจนโก้ จำกัด',
    home: 'หน้าแรก',
    products: 'ผลิตภัณฑ์และบริการ',
    news: 'ข่าวสาร',
    about: 'เกี่ยวกับเรา',
    contact: 'ติดต่อเรา',
    allProducts: 'ดูผลิตภัณฑ์ทั้งหมด',
    catEnterprise: 'Enterprise Software',
    catService: 'Service Development',
    catEcommerce: 'B2B/B2C E-Commerce',
    aboutHistory: 'ประวัติความเป็นมา',
    aboutPolicy: 'นโยบายบริษัท',
    aboutValues: 'ค่านิยมและวัฒนธรรมองค์กร',
    aboutOrg: 'แผนผังการบริหาร',
    aboutCareers: 'สมัครงาน',
    aboutPrivacy: 'การคุ้มครองข้อมูลส่วนบุคคล',
    privacyPolicy: 'นโยบายความเป็นส่วนตัว',
    cookiePolicy: 'นโยบายการใช้คุกกี้',
    contactLocation: 'ติดต่อบริษัท (สถานที่ & แผนที่)',
    contactSales: 'ติดต่อฝ่ายขาย / นัดสาธิตระบบ',
    consult: 'สอบถาม / ขอคำปรึกษา'
}

const defaultLabelById = new Map<string, string>()
const collectDefaultLabels = (nodes: NavbarMenuNode[]) => { for (const n of nodes) { defaultLabelById.set(n.id, n.label); collectDefaultLabels(n.children || []) } }
collectDefaultLabels(defaultNavbarItems())

const headerCopy = computed(() => {
  if (locale.value === 'en') {
    return {
      companySub: 'IGENCO Co., Ltd.',
      home: 'Home',
      products: 'Products & Services',
      news: 'News',
      about: 'About Us',
      contact: 'Contact',
      allProducts: 'View All Products',
      catEnterprise: 'Enterprise Software',
      catService: 'System Dev & Consulting',
      catEcommerce: 'B2B/B2C E-Commerce',
      aboutHistory: 'Company History',
      aboutPolicy: 'Company Policy',
      aboutValues: 'Core Values & Culture',
      aboutOrg: 'Organization Chart',
      aboutCareers: 'Careers',
      aboutPrivacy: 'Privacy & Data Protection',
      privacyPolicy: 'Privacy Policy',
      cookiePolicy: 'Cookie Policy',
      contactLocation: 'Company Location & Map',
      contactSales: 'Contact Sales / Request Demo',
      consult: 'Consult Us'
    }
  }
  if (locale.value === 'zh') {
    return {
      companySub: 'IGENCO 有限公司',
      home: '首页',
      products: '产品与服务',
      news: '新闻动态',
      about: '关于我们',
      contact: '联系我们',
      allProducts: '查看全部产品',
      catEnterprise: '企业管理软件',
      catService: '系统开发与咨询',
      catEcommerce: 'B2B/B2C 电商系统',
      aboutHistory: '公司历程',
      aboutPolicy: '公司政策',
      aboutValues: '企业价值观与文化',
      aboutOrg: '组织架构',
      aboutCareers: '加入我们',
      aboutPrivacy: '个人数据保护',
      privacyPolicy: '隐私政策',
      cookiePolicy: 'Cookie 政策',
      contactLocation: '公司地址与地图',
      contactSales: '联系销售 / 预约演示',
      consult: '免费咨询'
    }
  }
  return thCopy
})

interface NavSubChildItem {
  name: string
  href: string
}

interface NavSubItem {
  name: string
  href: string
  desc?: string
  hasSubmenu?: boolean
  children?: NavSubChildItem[]
}

interface NavItem {
  name: string
  href: string
  sectionId: string
  icon: any
  hasDropdown?: boolean
  children?: NavSubItem[]
}

const { getProducts, getNewsArticles } = useStrapiContent()
const [publishedProducts, publishedNews] = await Promise.all([
  useStablePublishedData('shared-published-products', getProducts),
  useStablePublishedData('shared-published-news', getNewsArticles)
])
const { navbarConfig } = await useSharedNavbar()

const shortProductName = (name: string) =>
  name.replace(/\s*\([^)]*[\u0E00-\u0E7F][^)]*\)\s*/g, ' ').trim() || name

const productsByCategory = computed(() => {
  const map = new Map<string, NavSubChildItem[]>()
  for (const product of publishedProducts.value || []) {
    const href = productPath(product)
    if (!href || !isPathPublished(navbarConfig.value.items, href)) continue
    const list = map.get(product.category) ?? []
    list.push({ name: shortProductName(product.name), href })
    map.set(product.category, list)
  }
  return map
})

const iconByKey: Record<string, any> = {
  home: Home,
  products: Box,
  news: Newspaper,
  about: Building2,
  contact: Mail
}

function resolveNodeLabel(node: NavbarMenuNode): string {
  const copy = headerCopy.value as Record<string, string>
  if (node.labelKey && copy[node.labelKey]) {
    // ชื่อที่ผู้ดูแลแก้เองในหน้าจัดการเมนูต้องชนะ ถ้ายังเป็นชื่อเดิมก็ใช้ชื่อตามภาษา
    const label = node.label?.trim()
    const original = label === thCopy[node.labelKey] || label === defaultLabelById.get(node.id)
    if (label && !original) return label
    return copy[node.labelKey]
  }
  return node.label
}

function mapSubNodes(nodes?: NavbarMenuNode[]): NavSubItem[] {
  const out: NavSubItem[] = []
  for (const node of nodes || []) {
    if (!node.visible || node.pagePublished === false) continue
    if (/^\/products\/[^/?#]+$/.test(node.href)) {
      const path = node.href === '/products/igenq-portfolio' ? '/products/igenq' : node.href
      if (!publishedProductPaths.value.has(path)) continue
    }
    const savedChildren = mapSubNodes(node.children)
    let combined: NavSubItem[] = savedChildren
    if (node.categoryKey) {
      const liveProducts = productsByCategory.value.get(node.categoryKey) || []
      const configuredHrefs = new Set((node.children || []).map(c => c.href))
      const newProducts = liveProducts.filter(lp => !configuredHrefs.has(lp.href))
      combined = [...savedChildren, ...newProducts]
    }
    if (node.categoryKey && combined.length === 0) continue
    out.push({
      name: resolveNodeLabel(node),
      href: node.href,
      hasSubmenu: combined.length > 0,
      children: combined.length > 0 ? combined : undefined
    })
  }
  return out
}

const publishedProductPaths = computed(() => new Set(
  [...productsByCategory.value.values()].flat().map(product => product.href)
))

const viewAllText = computed(() => navbarConfig.value.items.find(item => item.id === 'nav-products')?.viewAllLabel || headerCopy.value.allProducts)

const newsDropdownItems = computed<NavSubItem[]>(() => {
  const items: NavSubItem[] = (publishedNews.value || [])
    .slice(0, 5)
    .map(article => ({
      name: article.title,
      href: newsPath(article)
    }))
    .filter(item => Boolean(item.href && item.name))
  if (items.length > 0 || isPathPublished(navbarConfig.value.items, '/news')) {
    items.push({
      name: locale.value === 'en' ? 'View All News' : locale.value === 'zh' ? '查看全部新闻' : 'ดูข่าวสารทั้งหมด',
      href: '/news'
    })
  }
  return items
})

const navLinks = computed<NavItem[]>(() => {
  return navbarConfig.value.items
    .filter(item => item.visible && item.pagePublished !== false)
    .map(item => {
      let children = mapSubNodes(item.children)
      if ((item.id === 'nav-news' || item.sectionId === 'news') && children.length === 0) {
        children = newsDropdownItems.value
      }
      return {
        name: resolveNodeLabel(item),
        href: item.href,
        sectionId: item.sectionId || item.id,
        icon: (item.iconKey && iconByKey[item.iconKey]) || Box,
        hasDropdown: children.length > 0,
        children: children.length > 0 ? children : undefined
      }
    })
})

// All sections on homepage in dynamic order
const homeSections = computed(() =>
  navLinks.value
    .map((item, idx) => ({ id: item.sectionId, tabIndex: idx }))
    .filter(s => ['top', 'products', 'news', 'about', 'contact'].includes(s.id))
)

// Navigation tab and dropdown state
const activeIndex = ref(0)
const activeDropdown = ref<number | null>(null)
const activeSubmenu = ref<string | null>(null)
let dropdownTimeout: any = null
let isClickScrolling = false
let clickScrollTimeout: any = null

const indexBySection = (sectionId: string) => {
  const idx = navLinks.value.findIndex(item => item.sectionId === sectionId)
  return idx >= 0 ? idx : 0
}

// Deterministically compute the active tab index based on route path & hash
const resolveActiveIndex = (): number => {
  if (!route) return 0
  const path = route.path || '/'
  const hash = route.hash || ''

  if (path.startsWith('/contact')) return indexBySection('contact')
  if (path.startsWith('/products')) return indexBySection('products')
  if (path.startsWith('/about') || path === '/careers' || path === '/privacy-policy' || path === '/cookie-policy') return indexBySection('about')
  if (path.startsWith('/news')) return indexBySection('news')

  if (path === '/') {
    if (hash === '#contact') return indexBySection('contact')
    if (hash === '#about') return indexBySection('about')
    if (hash === '#news') return indexBySection('news')
    if (hash === '#products') return indexBySection('products')
    if (hash === '#top') return indexBySection('top')
    return activeIndex.value ?? 0
  }

  return 0
}

watch(
  () => [route.path, route.hash, route.fullPath],
  () => {
    activeIndex.value = resolveActiveIndex()
    activeDropdown.value = null
    activeSubmenu.value = null
    isMobileMenuOpen.value = false
  },
  { immediate: true }
)

const isTabActive = (idx: number) => activeIndex.value === idx

const onTabEnter = (idx: number) => {
  clearTimeout(dropdownTimeout)
  const item = navLinks.value[idx]
  if (activeDropdown.value !== idx) {
    activeSubmenu.value = item?.sectionId === 'products' ? (item.children?.[0]?.name || null) : null
  }
  activeDropdown.value = item?.hasDropdown ? idx : null
}

const onTabLeave = () => {
  clearTimeout(dropdownTimeout)
  dropdownTimeout = setTimeout(() => {
    activeDropdown.value = null
    activeSubmenu.value = null
  }, 120)
}

const keepDropdownOpen = () => {
  clearTimeout(dropdownTimeout)
}

const closeAllDropdowns = () => {
  clearTimeout(dropdownTimeout)
  activeDropdown.value = null
  activeSubmenu.value = null
  isMobileMenuOpen.value = false
  if (import.meta.client && document.activeElement instanceof HTMLElement) {
    document.activeElement.blur()
  }
}

const onTabClick = (idx: number, sectionId: string, href?: string) => {
  activeIndex.value = idx
  closeAllDropdowns()

  if (import.meta.client && route.path === '/' && (!href || href === '/' || href.startsWith('/#'))) {
    isClickScrolling = true
    clearTimeout(clickScrollTimeout)
    clickScrollTimeout = setTimeout(() => {
      isClickScrolling = false
    }, 650)

    const section = document.getElementById(sectionId)
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' })
    }
  }
}

// Scroll tracking for header shadow & homepage scrollspy
let scrollRafId: number | null = null

const updateActiveSectionOnScroll = () => {
  if (!import.meta.client || route.path !== '/' || isClickScrolling) return

  const scrollY = window.scrollY
  if (scrollY < 200) {
    activeIndex.value = 0
    return
  }

  // Header offset: 240px below top of viewport
  const scrollPosition = scrollY + 240

  for (let i = homeSections.value.length - 1; i >= 0; i--) {
    const sec = homeSections.value[i]
    const el = document.getElementById(sec.id)
    if (el) {
      if (scrollPosition >= el.offsetTop) {
        activeIndex.value = sec.tabIndex
        return
      }
    }
  }

  activeIndex.value = 0
}

const onScroll = () => {
  if (typeof window !== 'undefined') {
    isScrolled.value = window.scrollY > 25
    if (route.path === '/') {
      if (scrollRafId) cancelAnimationFrame(scrollRafId)
      scrollRafId = requestAnimationFrame(updateActiveSectionOnScroll)
    }
  }
}

onMounted(() => {
  if (import.meta.client) {
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
  }
})

onBeforeUnmount(() => {
  if (import.meta.client) {
    window.removeEventListener('scroll', onScroll)
    if (scrollRafId) cancelAnimationFrame(scrollRafId)
    clearTimeout(dropdownTimeout)
  }
})
</script>

<template>
  <header
    :class="[
      'fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b',
      isHeroTop
        ? 'bg-gradient-to-b from-[#021a11]/85 via-[#021a11]/45 to-transparent border-white/10 backdrop-blur-[2px] text-white'
        : isScrolled
          ? 'bg-[#F6F9F7]/95 dark:bg-[#020806]/95 border-[#00C864]/20 shadow-md shadow-[#00C864]/5 backdrop-blur-md'
          : 'bg-[#F6F9F7]/85 dark:bg-[#020806]/85 border-[#022C22]/10 dark:border-[#00FF88]/20 backdrop-blur-md'
    ]"
  >
    <div
      :class="[
        'max-w-[1440px] mx-auto px-5 max-[359px]:px-3 sm:px-10 flex items-center justify-between gap-2 transition-all duration-300',
        isScrolled ? 'h-16' : 'h-20'
      ]"
    >
      
      <!-- Logo (Direct link back to home) -->
      <NuxtLink to="/" class="flex min-w-0 items-center gap-2.5 max-[359px]:gap-1.5 group">
        <span class="relative block w-9 h-9 sm:w-10 sm:h-10 shrink-0 drop-shadow-[0_2px_10px_rgba(0,200,100,0.35)] group-hover:scale-105 transition-transform duration-200">
          <FramedImage :src="siteLogo?.image || '/images/igenco-logo-3d.png'" :alt="siteLogo?.name || 'IGENCO'" default-fit="contain" loading="eager" />
        </span>
        <span class="leading-tight">
          <span
            :class="[
              'block font-display font-extrabold text-base sm:text-lg tracking-wider',
              isHeroTop ? 'text-white' : 'text-[#022C22] dark:text-[#F4FBF7]'
            ]"
          >
            {{ siteLogo?.name || 'IGENCO' }}
          </span>
          <span
            :class="[
              'block text-[10px] sm:text-[11px] font-medium tracking-wide whitespace-nowrap',
              isHeroTop ? 'text-emerald-100/80' : 'text-[#022C22]/65 dark:text-[#F4FBF7]/65'
            ]"
          >
            {{ siteLogo?.sub[locale] || headerCopy.companySub }}
          </span>
        </span>
      </NuxtLink>

      <!-- Desktop Navigation -->
      <nav
        class="hidden lg:flex relative items-center gap-1"
        @mouseleave="onTabLeave"
        @keydown.esc="closeAllDropdowns"
      >
        <!-- Tab Items -->
        <div
          v-for="(link, idx) in navLinks"
          :key="link.sectionId"
          class="relative"
          @mouseenter="onTabEnter(idx)"
        >
          <NuxtLink
            :to="link.href"
            :class="[
              'relative z-10 flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-[13px] tracking-wide select-none cursor-pointer transition-all duration-200',
              isHeroTop
                ? isTabActive(idx)
                  ? 'font-bold text-white border-b-2 border-white'
                  : 'font-medium text-white/85 hover:text-white border-b-2 border-transparent'
                : isTabActive(idx)
                  ? 'font-bold text-[#008A45] dark:text-[#00FF88] border-b-2 border-[#00C864] dark:border-[#00FF88]'
                  : 'font-medium text-[#022C22]/80 dark:text-[#F4FBF7]/80 hover:text-[#00C864] dark:hover:text-[#00FF88] border-b-2 border-transparent'
            ]"
            @click="onTabClick(idx, link.sectionId, link.href)"
          >
            <span>{{ tr(link.name) }}</span>
            <ChevronDown
              v-if="link.hasDropdown"
              :class="[
                'w-3.5 h-3.5 transition-transform duration-200 shrink-0 opacity-75',
                activeDropdown === idx ? 'rotate-180' : ''
              ]"
            />
          </NuxtLink>

          <!-- Clean Dropdown Menu -->
          <div
            v-if="link.hasDropdown && activeDropdown === idx"
            :class="[
              'absolute top-full pt-2.5 z-50 min-w-[260px] pointer-events-auto',
              idx === navLinks.length - 1 ? 'right-0' : 'left-1/2 -translate-x-1/2'
            ]"
            @mouseenter="keepDropdownOpen"
          >
            <div class="p-2 rounded-2xl bg-white dark:bg-[#03150e] border border-black/10 dark:border-[#00C864]/30 shadow-2xl space-y-1">
              <template v-for="sub in link.children" :key="sub.name">
                <div
                  v-if="sub.hasSubmenu"
                  class="relative"
                  @mouseenter="activeSubmenu = sub.name"
                >
                  <div v-if="sub.href === '/about/pdpa'" class="flex items-stretch rounded-xl text-xs font-semibold text-[#0F172A] hover:bg-[#00C864]/10 dark:text-white dark:hover:bg-[#00FF88]/15">
                    <NuxtLink :to="sub.href" class="flex-1 rounded-l-xl px-3.5 py-2.5 hover:text-[#008A45] dark:hover:text-[#00FF88]" @click="closeAllDropdowns">
                      {{ tr(sub.name) }}
                    </NuxtLink>
                    <button
                      type="button"
                      :aria-label="tr(sub.name)"
                      :aria-expanded="activeSubmenu === sub.name"
                      class="rounded-r-xl px-3 hover:text-[#008A45] dark:hover:text-[#00FF88]"
                      @click="activeSubmenu = activeSubmenu === sub.name ? null : sub.name"
                    >
                      <ChevronRight class="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
                    </button>
                  </div>
                  <button
                    v-else
                    type="button"
                    :aria-expanded="activeSubmenu === sub.name"
                    :class="[
                      'flex w-full items-center justify-between px-3.5 py-2.5 rounded-xl text-left text-xs font-semibold transition-all cursor-pointer select-none',
                      activeSubmenu === sub.name
                        ? 'bg-[#00C864]/15 text-[#008A45] dark:text-[#00FF88]'
                        : 'text-[#0F172A] dark:text-white hover:bg-[#00C864]/10 dark:hover:bg-[#00FF88]/15'
                    ]"
                    @click="activeSubmenu = sub.name"
                    @focus="activeSubmenu = sub.name"
                  >
                    <span>{{ tr(sub.name) }}</span>
                    <ChevronRight class="w-3.5 h-3.5 opacity-60" />
                  </button>

                  <!-- Flyout Submenu (with hover bridge pl-1.5) -->
                  <div
                    v-if="activeSubmenu === sub.name"
                    class="absolute left-full top-0 z-50 pl-1.5"
                  >
                    <div class="min-w-[210px] p-2 rounded-2xl bg-white dark:bg-[#03150e] border border-black/10 dark:border-[#00C864]/30 shadow-2xl space-y-1">
                    <NuxtLink
                      v-for="child in sub.children"
                      :key="child.name"
                      :to="child.href"
                      class="block px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#0F172A] dark:text-white hover:bg-[#00C864]/10 dark:hover:bg-[#00FF88]/15 hover:text-[#008A45] dark:hover:text-[#00FF88] transition-all"
                      @click="closeAllDropdowns"
                    >
                      {{ tr(child.name) }}
                    </NuxtLink>
                    <NuxtLink
                      v-if="link.sectionId === 'products'"
                      :to="sub.href"
                      class="block rounded-xl border-t border-current/10 px-3.5 py-2.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-300"
                      @click="closeAllDropdowns"
                    >
                      {{ tr(viewAllText) }} ({{ sub.children?.length || 0 }})
                    </NuxtLink>
                    </div>
                  </div>
                </div>

                <!-- Normal Sub Item -->
                <NuxtLink
                  v-else
                  :to="sub.href"
                  class="block px-3.5 py-2.5 rounded-xl hover:bg-[#00C864]/10 dark:hover:bg-[#00FF88]/15 transition-all group"
                  @click="closeAllDropdowns"
                  @mouseenter="activeSubmenu = null"
                >
                  <div class="text-xs font-semibold text-[#0F172A] dark:text-white group-hover:text-[#008A45] dark:group-hover:text-[#00FF88] flex items-center justify-between">
                    <span>{{ tr(sub.name) }}</span>
                    <ArrowUpRight v-if="sub.desc" class="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-[#00C864] dark:text-[#00FF88]" />
                  </div>
                </NuxtLink>
              </template>

              <!-- Footer link inside Products dropdown -->
              <NuxtLink
                v-if="link.sectionId === 'products'"
                to="/products"
                class="flex items-center justify-between border-t border-black/10 dark:border-white/10 px-3.5 py-2.5 mt-1 text-xs font-bold text-[#008A45] dark:text-[#00FF88] hover:bg-[#00C864]/10 rounded-xl transition-colors"
                @mouseenter="activeSubmenu = null"
                @click="closeAllDropdowns"
              >
                <span>{{ tr(viewAllText) }} ({{ [...productsByCategory.values()].reduce((total, products) => total + products.length, 0) }})</span>
                <ArrowRight class="w-3.5 h-3.5" />
              </NuxtLink>
            </div>
          </div>
        </div>
      </nav>

      <!-- Right Controls: Language Switcher (TH | EN | ZH) + Theme Toggle -->
      <div class="hidden lg:flex items-center gap-2.5">
        <!-- Sliding Glass Pill Language Switcher -->
        <div
          role="group"
          :aria-label="tr('เลือกภาษา')"
          :class="[
            'relative inline-grid grid-cols-3 p-[3px] rounded-full border backdrop-blur-md text-[11px] font-bold transition-colors',
            isHeroTop
              ? 'bg-white/15 border-white/25 text-white/85'
              : 'bg-slate-200/65 dark:bg-white/10 border-slate-300/60 dark:border-white/15 text-slate-600 dark:text-slate-300'
          ]"
        >
          <!-- Spring-Animated Sliding Active White Pill -->
          <span
            aria-hidden="true"
            class="pointer-events-none absolute top-[3px] bottom-[3px] left-[3px] rounded-full bg-white shadow-sm"
            :style="{
              width: 'calc((100% - 6px) / 3)',
              transform: `translateX(${activeLangIndex * 100}%)`,
              transition: 'transform 0.42s cubic-bezier(0.34, 1.56, 0.64, 1)'
            }"
          />
          <button
            v-for="lang in langOptions"
            :key="lang.code"
            type="button"
            :aria-pressed="locale === lang.code"
            :class="[
              'relative z-10 w-10 py-1 rounded-full bg-transparent border-0 text-center transition-colors duration-200 cursor-pointer select-none',
              locale === lang.code
                ? 'text-[#008A45] font-extrabold'
                : isHeroTop
                  ? 'text-white/85 hover:text-white'
                  : 'text-slate-600 hover:text-[#022C22] dark:text-slate-300 dark:hover:text-white'
            ]"
            @click="setLocale(lang.code)"
          >
            {{ tr(lang.label) }}
          </button>
        </div>

        <!-- Theme Toggle (Keep!) -->
        <button
          type="button"
          aria-label="Toggle Theme"
          :class="[
            'p-2.5 rounded-full border transition-colors cursor-pointer',
            isHeroTop
              ? 'border-white/25 bg-black/25 text-white hover:bg-white/15'
              : 'border-current/15 hover:bg-[#00C864]/10 dark:hover:bg-[#00FF88]/10'
          ]"
          @click="toggleTheme"
        >
          <Contrast class="w-4 h-4" />
        </button>

        <!-- ไอคอน YouTube / Facebook (แสดงเมื่อแอดมินตั้งลิงก์ไว้) -->
        <a
          v-for="link in socialLinks"
          :key="link.key"
          :href="link.href"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="link.label"
          :title="link.label"
          :class="[
            'p-2.5 rounded-full border transition-colors',
            isHeroTop
              ? 'border-white/25 bg-black/25 text-white hover:bg-white/15'
              : 'border-current/15 hover:bg-[#00C864]/10 dark:hover:bg-[#00FF88]/10'
          ]"
        >
          <component :is="link.icon" class="w-4 h-4" aria-hidden="true" />
        </a>

        <!-- ปุ่มเข้าหลังบ้านสำหรับผู้ดูแล (ถ้าล็อกอินอยู่แล้วเข้าแดชบอร์ดตรงๆ) -->
        <NuxtLink
          to="/admin"
          :aria-label="tr('สำหรับผู้ดูแล')"
          :title="tr('สำหรับผู้ดูแล')"
          :class="[
            'inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-bold transition-colors',
            isHeroTop
              ? 'border-white/25 bg-black/25 text-white hover:bg-white/15'
              : 'border-current/15 hover:bg-[#00C864]/10 dark:hover:bg-[#00FF88]/10'
          ]"
        >
          <ShieldCheck class="w-4 h-4" aria-hidden="true" />
          <span class="hidden xl:inline">{{ tr('สำหรับผู้ดูแล') }}</span>
        </NuxtLink>
      </div>

      <!-- Mobile Controls: Language + Theme + Hamburger -->
      <div class="flex shrink-0 items-center gap-1.5 max-[359px]:gap-1 lg:hidden">
        <div
          role="group"
          :aria-label="tr('เลือกภาษา')"
          :class="[
            'relative inline-grid grid-cols-3 p-[2px] rounded-full border backdrop-blur-md text-[10px] font-bold',
            isHeroTop
              ? 'bg-white/15 border-white/25 text-white/85'
              : 'bg-slate-200/65 dark:bg-white/10 border-slate-300/60 dark:border-white/15 text-slate-600 dark:text-slate-300'
          ]"
        >
          <span
            aria-hidden="true"
            class="pointer-events-none absolute top-[2px] bottom-[2px] left-[2px] rounded-full bg-white shadow-sm"
            :style="{
              width: 'calc((100% - 4px) / 3)',
              transform: `translateX(${activeLangIndex * 100}%)`,
              transition: 'transform 0.42s cubic-bezier(0.34, 1.56, 0.64, 1)'
            }"
          />
          <button
            v-for="lang in langOptions"
            :key="lang.code"
            type="button"
            :class="[
              'relative z-10 w-8 max-[359px]:w-7 py-0.5 rounded-full bg-transparent border-0 text-center transition-colors duration-200 cursor-pointer select-none',
              locale === lang.code
                ? 'text-[#008A45] font-extrabold'
                : isHeroTop
                  ? 'text-white/85'
                  : 'text-slate-600 dark:text-slate-300'
            ]"
            @click="setLocale(lang.code)"
          >
            {{ tr(lang.label) }}
          </button>
        </div>
        <button
          type="button"
          aria-label="Toggle Theme"
          :class="[
            'p-2 max-[359px]:p-1.5 rounded-lg border',
            isHeroTop ? 'border-white/25 bg-black/25 text-white' : 'border-current/15'
          ]"
          @click="toggleTheme"
        >
          <Contrast class="w-4 h-4" />
        </button>
        <button
          type="button"
          aria-label="Open Menu"
          :class="[
            'p-2 max-[359px]:p-1.5 rounded-lg border',
            isHeroTop ? 'border-white/25 bg-black/25 text-white' : 'border-current/15 text-[#022C22] dark:text-[#F4FBF7]'
          ]"
          @click="isMobileMenuOpen = !isMobileMenuOpen"
        >
          <Menu v-if="!isMobileMenuOpen" class="w-6 h-6" />
          <X v-else class="w-6 h-6" />
        </button>
      </div>

    </div>

    <!-- Mobile Dropdown Menu -->
    <div
      v-if="isMobileMenuOpen"
      class="lg:hidden px-5 py-6 bg-[#F6F9F7] dark:bg-[#020806] border-b border-current/10 space-y-3 shadow-xl max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain"
    >
      <div v-for="link in navLinks" :key="link.name" class="border-b border-current/5 pb-2">
        <div class="flex items-center justify-between">
          <NuxtLink
            :to="link.href"
            class="flex items-center gap-2.5 text-base font-semibold text-[#022C22] dark:text-[#F4FBF7] py-1.5"
            @click="isMobileMenuOpen = false"
          >
            <component :is="link.icon" class="w-4 h-4 text-[#00C864] dark:text-[#00FF88]" />
            <span>{{ tr(link.name) }}</span>
          </NuxtLink>
          <button
            v-if="link.hasDropdown"
            type="button"
            :aria-label="`เมนูย่อย ${link.name}`"
            :aria-expanded="mobileOpenDropdown === link.name"
            class="p-2 opacity-60 hover:opacity-100"
            @click="mobileOpenDropdown === link.name ? mobileOpenDropdown = null : mobileOpenDropdown = link.name"
          >
            <ChevronDown :class="['w-4 h-4 transition-transform', mobileOpenDropdown === link.name ? 'rotate-180 text-[#00C864] dark:text-[#00FF88]' : '']" />
          </button>
        </div>

        <!-- Mobile Sublinks -->
        <div
          v-if="link.hasDropdown && mobileOpenDropdown === link.name"
          class="pl-7 pt-1 pb-2 space-y-1.5 animate-in fade-in duration-150"
        >
          <template v-for="sub in link.children" :key="sub.name">
            <!-- Normal Sublink -->
            <NuxtLink
              v-if="!sub.hasSubmenu"
              :to="sub.href"
              class="block text-xs opacity-80 hover:opacity-100 hover:text-[#00C864] dark:hover:text-[#00FF88] py-1 font-medium"
              @click="isMobileMenuOpen = false"
            >
              • {{ tr(sub.name) }}
            </NuxtLink>

            <!-- Nested Sublink (การคุ้มครองข้อมูลส่วนบุคคล) -->
            <div v-else class="pt-1">
              <div v-if="sub.href === '/about/pdpa'" class="flex min-h-10 items-center justify-between text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                <NuxtLink :to="sub.href" class="flex-1 py-2" @click="closeAllDropdowns">
                  • {{ tr(sub.name) }}
                </NuxtLink>
                <button
                  type="button"
                  :aria-label="tr(sub.name)"
                  :aria-expanded="mobileSubDropdown === sub.name"
                  class="px-2 py-2"
                  @click="mobileSubDropdown = mobileSubDropdown === sub.name ? null : sub.name"
                >
                  <ChevronDown :class="['w-3.5 h-3.5 transition-transform', mobileSubDropdown === sub.name ? 'rotate-180' : '']" aria-hidden="true" />
                </button>
              </div>
              <button
                v-else
                type="button"
                :aria-expanded="mobileSubDropdown === sub.name"
                class="flex min-h-10 w-full items-center justify-between text-left text-sm font-semibold text-emerald-800 dark:text-emerald-300"
                @click="mobileSubDropdown === sub.name ? mobileSubDropdown = null : mobileSubDropdown = sub.name"
              >
                <span>• {{ tr(sub.name) }}</span>
                <ChevronDown :class="['w-3.5 h-3.5 transition-transform', mobileSubDropdown === sub.name ? 'rotate-180' : '']" />
              </button>
              <div v-if="mobileSubDropdown === sub.name" class="pl-4 pt-1 space-y-1">
                <NuxtLink
                  v-for="child in sub.children"
                  :key="child.name"
                  :to="child.href"
                  class="block text-[11px] opacity-75 hover:opacity-100 hover:text-[#00C864] dark:hover:text-[#00FF88] py-1"
                  @click="isMobileMenuOpen = false"
                >
                  ▸ {{ tr(child.name) }}
                </NuxtLink>
                <NuxtLink v-if="link.sectionId === 'products'" :to="sub.href" class="block py-1 text-xs font-semibold" @click="closeAllDropdowns">
                  {{ tr('ดูทั้งหมดในหมวด') }}
                </NuxtLink>
              </div>
            </div>
          </template>
        </div>
      </div>

      <!-- Mobile CTA Button -->
      <NuxtLink
        to="/#contact"
        class="block w-full py-3 text-center rounded-xl font-bold text-sm uppercase bg-[#00C864] text-[#022C22] dark:bg-[#00FF88] dark:text-[#020806] shadow-md mt-4"
        @click="isMobileMenuOpen = false"
      >
        {{ tr('สอบถาม / ขอคำปรึกษา') }}
      </NuxtLink>
      <div v-if="socialLinks.length" class="mt-3 flex items-center justify-center gap-3">
        <a
          v-for="link in socialLinks"
          :key="link.key"
          :href="link.href"
          target="_blank"
          rel="noopener noreferrer"
          class="flex items-center gap-2 rounded-xl border border-current/15 px-4 py-2.5 text-sm font-bold"
        >
          <component :is="link.icon" class="w-4 h-4" aria-hidden="true" />
          {{ link.label }}
        </a>
      </div>
      <NuxtLink
        to="/admin"
        class="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-current/15 py-3 text-sm font-bold"
        @click="isMobileMenuOpen = false"
      >
        <ShieldCheck class="w-4 h-4" aria-hidden="true" />
        {{ tr('สำหรับผู้ดูแล') }}
      </NuxtLink>
    </div>
  </header>
</template>

<style scoped>
/* 1. Glassmorphic Outer Tray */
.liquid-glass-tray {
  background: rgba(255, 255, 255, 0.65);
  backdrop-filter: blur(24px) saturate(190%);
  -webkit-backdrop-filter: blur(24px) saturate(190%);
  border: 1px solid rgba(255, 255, 255, 0.55);
  box-shadow: 
    0 10px 30px -10px rgba(0, 44, 34, 0.08),
    inset 0 1px 2px 0 rgba(255, 255, 255, 0.75),
    inset 0 -1px 2px 0 rgba(0, 44, 34, 0.04);
}

:global(.dark) .liquid-glass-tray {
  background: rgba(3, 16, 11, 0.68);
  border: 1px solid rgba(0, 255, 136, 0.16);
  box-shadow: 
    0 10px 30px -10px rgba(0, 0, 0, 0.5),
    inset 0 1px 2px 0 rgba(0, 255, 136, 0.25),
    inset 0 -1px 2px 0 rgba(0, 0, 0, 0.4);
}

/* 2. Liquid Glass Active Tab Selection Frame (Rock-solid, jitter-free) */
.nav-tab-active {
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(240, 253, 244, 0.92) 100%);
  border-color: rgba(0, 200, 100, 0.45) !important;
  box-shadow: 
    0 4px 16px -2px rgba(0, 200, 100, 0.22),
    inset 0 1.5px 2px 0 rgba(255, 255, 255, 1),
    inset 0 -1px 2px 0 rgba(0, 44, 34, 0.08);
}

:global(.dark) .nav-tab-active {
  background: linear-gradient(135deg, rgba(0, 255, 136, 0.16) 0%, rgba(2, 44, 34, 0.65) 100%);
  border-color: rgba(0, 255, 136, 0.5) !important;
  box-shadow: 
    0 4px 18px -2px rgba(0, 255, 136, 0.35),
    inset 0 1.5px 2px 0 rgba(0, 255, 136, 0.25),
    inset 0 -1px 2px 0 rgba(0, 0, 0, 0.45);
}
</style>
