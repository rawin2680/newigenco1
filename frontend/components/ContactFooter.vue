<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  Send,
  Check,
  Copy,
  ArrowUpRight,
  ChevronRight,
  ChevronDown,
  Building2,
  FileText,
  Compass,
  Youtube,
  Facebook,
  ShieldCheck
} from 'lucide-vue-next'
import { useStrapiContent } from '~/composables/useStrapiContent'
import { useTheme } from '~/composables/useTheme'
import { useStablePublishedData } from '~/composables/useStablePublishedData'
import { useLiveRefresh } from '~/composables/useLiveRefresh'
import { productPath } from '~/shared/productBlocks'
import { mergeContactPage, telDigits } from '~/shared/contactPage'
import { isPathPublished, isSectionPublished, mergeNavbarConfig } from '~/shared/navbarConfig'
import { isValidSocialUrl } from '~/shared/contactPage'

// hideInquiry: ซ่อนส่วนแบบฟอร์มขอคำปรึกษาด้านบนของส่วนท้าย (ใช้ในหน้า /contact ซึ่งมีแบบฟอร์มของตัวเองแล้ว)
defineProps<{ hideInquiry?: boolean }>()

const { submitInquiry, getContactPage, getProducts } = useStrapiContent()
// ที่อยู่และเบอร์โทร ใช้ข้อมูลเดียวกับหน้าติดต่อเรา (แก้ได้จากแอดมิน แท็บ "หน้าติดต่อเรา")
const { data: fetchedContact, refresh: refreshContact } = await useAsyncData('contact-page-content', getContactPage)
const contactText = useContactText()
const contact = computed(() => contactText(fetchedContact.value || mergeContactPage(null)))
// ปุ่มโซเชียล: แสดงเฉพาะเมื่อแอดมินใส่ลิงก์ไว้และเป็นลิงก์ที่ถูกต้อง
const socialLinks = computed(() => {
  const c = contact.value
  const links: { key: string; href: string; label: string; icon: typeof Youtube }[] = []
  if (c.youtubeUrl && isValidSocialUrl('youtubeUrl', c.youtubeUrl)) links.push({ key: 'youtube', href: c.youtubeUrl, label: 'YouTube', icon: Youtube })
  if (c.facebookUrl && isValidSocialUrl('facebookUrl', c.facebookUrl)) links.push({ key: 'facebook', href: c.facebookUrl, label: 'Facebook', icon: Facebook })
  return links
})
const products = await useStablePublishedData('shared-published-products', getProducts)
const { navbarConfig } = await useSharedNavbar()

const solutionLinks = computed(() => {
  const links = new Map<string, { path: string; name: string; category: string }>()
  for (const product of products.value || []) {
    const path = productPath(product)
    if (path && !isPathPublished(navbarConfig.value.items, path)) continue
    const name = product.name?.trim()
    const category = product.category?.trim() || 'Enterprise Software'
    if (/^\/products\/[^/?#]+$/.test(path) && name && !links.has(path)) {
      links.set(path, { path, name, category })
    }
  }
  return [...links.values()]
})

const solutionGroups = computed(() => {
  const grouped = new Map<string, { path: string; name: string }[]>()
  for (const item of solutionLinks.value) {
    if (!grouped.has(item.category)) grouped.set(item.category, [])
    grouped.get(item.category)!.push({ path: item.path, name: item.name })
  }
  return [...grouped.entries()].map(([category, items]) => ({
    category,
    label: categoryText(category),
    items
  }))
})

const openSolutionCategory = ref<string | null>(null)
const toggleSolutionCategory = (category: string) => {
  openSolutionCategory.value = openSolutionCategory.value === category ? null : category
}
useLiveRefresh(async () => { await refreshContact() })
const { showToast } = useTheme()
const { t, categoryText, tr } = useSiteText()

const solutionOptions = computed(() => ['ปรึกษาเรื่องทั่วไป', ...solutionLinks.value.map(item => item.name)])
const showLink = (path: string) => isPathPublished(navbarConfig.value.items, path)


const form = ref({
  name: '',
  email: '',
  phone: '',
  projectSummary: '',
  message: ''
})

const isSubmitting = ref(false)

const handleSubmit = async () => {
  if (!form.value.name || !form.value.email || !form.value.projectSummary) {
    showToast(t('contactRequired'))
    return
  }

  isSubmitting.value = true
  const summary = form.value.projectSummary || 'สอบถามข้อมูลทั่วไปเกี่ยวกับโซลูชัน IGENCO'
  const fullMessage = form.value.message
    ? `${summary} | เบอร์โทร: ${form.value.phone || '-'} | ข้อความ: ${form.value.message}`
    : `${summary} | เบอร์โทร: ${form.value.phone || '-'}`

  await submitInquiry({
    name: form.value.name,
    email: form.value.email,
    phone: form.value.phone,
    projectSummary: fullMessage
  })
  isSubmitting.value = false

  showToast(t('inquirySuccess'))
  form.value = { name: '', email: '', phone: '', projectSummary: '', message: '' }
}

// ฟังก์ชันคัดลอกเบอร์โทรและอีเมลในคลิกเดียว (One-Click Copy)
const copiedPhone = ref(false)
const copiedEmail = ref(false)

const copyToClipboard = (text: string, type: 'phone' | 'email') => {
  if (import.meta.client) {
    navigator.clipboard.writeText(text)
    if (type === 'phone') {
      copiedPhone.value = true
      showToast(`${tr('คัดลอกเบอร์โทรแล้ว')}: ${text}`)
      setTimeout(() => { copiedPhone.value = false }, 2500)
    } else {
      copiedEmail.value = true
      showToast(`${tr('คัดลอกอีเมลแล้ว')}: ${text}`)
      setTimeout(() => { copiedEmail.value = false }, 2500)
    }
  }
}

const scrollToTop = () => {
  if (import.meta.client) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

// Collapsible Footer Columns (collapsed by default for a clean, compact footer)
const openFooterSections = ref<{ nav: boolean; solutions: boolean; hq: boolean }>({
  nav: false,
  solutions: false,
  hq: false
})

const toggleFooterSection = (key: 'nav' | 'solutions' | 'hq') => {
  openFooterSections.value[key] = !openFooterSections.value[key]
}
</script>

<template>
  <footer id="contact" class="relative z-10 overflow-hidden">
    
    <!-- =========================================================
         1. CONSULTATION FORM SECTION (ส่วนรับเรื่องขอคำปรึกษา)
    ========================================================== -->
    <div v-if="!hideInquiry && showLink('/contact')" class="pt-20 pb-16 px-5 sm:px-10 lg:px-16 max-w-[1440px] mx-auto">
      <div class="spatial-glass rounded-[2.5rem] p-8 sm:p-14 lg:p-16 border border-current/10 shadow-2xl relative overflow-hidden backdrop-blur-2xl">
        
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start relative z-10">
          
          <!-- Left Column: Title & Key Highlights -->
          <div class="lg:col-span-5 space-y-6 reveal-init reveal-left">
            <SectionHeading
              unified
              :eyebrow="t('inquiryBadge')"
              :title-prefix="t('inquiryPrefix')"
              :title-highlight="t('inquiryHighlight')"
              size="lg"
            />
            
            <p class="text-sm sm:text-base opacity-85 leading-relaxed">
              {{ t('inquiryIntro') }}
            </p>

            <!-- Quick Trust Badges (Unified Spatial Glass) -->
            <div class="pt-4 space-y-3">
              <div class="flex items-center gap-3.5 p-4 rounded-2xl spatial-glass border border-[#00C864]/25 dark:border-[#00FF88]/25 hover-lift">
                <div class="w-10 h-10 rounded-xl bg-[#00C864]/15 dark:bg-[#00FF88]/15 flex items-center justify-center shrink-0 text-[#00C864] dark:text-[#00FF88]">
                  <BrandIcon name="shield" class="w-5 h-5" />
                </div>
                <div class="text-xs">
                  <span class="font-bold">{{ t('inquiryStandard') }}</span>
                  <p class="opacity-75">{{ t('inquiryCertifier') }}</p>
                </div>
              </div>

              <div class="flex items-center gap-3.5 p-4 rounded-2xl spatial-glass border border-current/10 hover-lift">
                <div class="w-10 h-10 rounded-xl bg-current/5 flex items-center justify-center shrink-0 text-[#00C864] dark:text-[#00FF88]">
                  <BrandIcon name="clock" class="w-5 h-5" />
                </div>
                <div class="text-xs">
                  <span class="font-bold">{{ t('inquiryResponse') }}</span>
                  <p class="opacity-75">{{ t('inquiryHours') }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Right Column: Consultation Form (Single Column Vertical Layout) -->
          <form class="lg:col-span-7 space-y-4 reveal-init reveal-right delay-150" @submit.prevent="handleSubmit">
            <!-- 1. ชื่อผู้ติดต่อ / หน่วยงาน * -->
            <div>
              <label class="block text-xs font-semibold uppercase opacity-80 mb-1.5">{{ t('contactName') }} *</label>
              <input
                v-model="form.name"
                type="text"
                required
                :placeholder="t('contactNameHint')"
                class="w-full px-4 py-3.5 rounded-xl bg-white/80 dark:bg-black/60 border border-current/15 text-sm focus:outline-none focus:border-[#00C864] dark:focus:border-[#00FF88] focus:ring-2 focus:ring-[#00C864]/20 transition-all text-[#0A1A12] dark:text-[#F8FAFC]"
              >
            </div>

            <!-- 2. อีเมลติดต่อกลับ * -->
            <div>
              <label class="block text-xs font-semibold uppercase opacity-80 mb-1.5">{{ t('contactEmail') }} *</label>
              <input
                v-model="form.email"
                type="email"
                required
                placeholder="name@company.com"
                class="w-full px-4 py-3.5 rounded-xl bg-white/80 dark:bg-black/60 border border-current/15 text-sm focus:outline-none focus:border-[#00C864] dark:focus:border-[#00FF88] focus:ring-2 focus:ring-[#00C864]/20 transition-all text-[#0A1A12] dark:text-[#F8FAFC]"
              >
            </div>

            <!-- 3. เบอร์โทรศัพท์ติดต่อ -->
            <div>
              <label class="block text-xs font-semibold uppercase opacity-80 mb-1.5">{{ t('contactPhone') }}</label>
              <input
                v-model="form.phone"
                type="tel"
                :placeholder="t('inquiryPhoneHint')"
                class="w-full px-4 py-3.5 rounded-xl bg-white/80 dark:bg-black/60 border border-current/15 text-sm focus:outline-none focus:border-[#00C864] dark:focus:border-[#00FF88] focus:ring-2 focus:ring-[#00C864]/20 transition-all text-[#0A1A12] dark:text-[#F8FAFC]"
              >
            </div>

            <!-- 4. หัวข้อสอบถาม -->
            <div>
              <label class="block text-xs font-semibold uppercase opacity-80 mb-1.5">{{ t('inquiryTopic') }} *</label>
              <div class="relative">
                <select
                  id="projectSummaryInput"
                  v-model="form.projectSummary"
                  required
                  class="w-full px-4 py-3.5 pr-10 rounded-xl bg-white/80 dark:bg-black/60 border border-current/15 text-sm focus:outline-none focus:border-[#00C864] dark:focus:border-[#00FF88] focus:ring-2 focus:ring-[#00C864]/20 transition-all appearance-none [-webkit-appearance:none] [-moz-appearance:none] bg-none cursor-pointer text-[#0A1A12] dark:text-[#F8FAFC]"
                >
                  <option value="" disabled selected class="text-gray-400 dark:text-gray-500 bg-white dark:bg-[#0A1A12]">
                    {{ t('chooseTopic') }}
                  </option>
                  <option
                    v-for="opt in solutionOptions"
                    :key="opt"
                    :value="opt"
                    class="text-[#0A1A12] dark:text-[#F8FAFC] bg-white dark:bg-[#0A1A12] py-1.5"
                  >
                    {{ opt === 'ปรึกษาเรื่องทั่วไป' ? t('inquiryGeneral') : tr(opt) }}
                  </option>
                </select>
                <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-current opacity-60">
                  <ChevronDown class="w-4 h-4" />
                </div>
              </div>
            </div>

            <!-- 5. รายละเอียดเพิ่มเติม -->
            <div>
              <label class="block text-xs font-semibold uppercase opacity-80 mb-1.5">{{ t('contactMessage') }}</label>
              <textarea
                v-model="form.message"
                rows="4"
                :placeholder="t('contactMessageHint')"
                class="w-full px-4 py-3.5 rounded-xl bg-white/80 dark:bg-black/60 border border-current/15 text-sm focus:outline-none focus:border-[#00C864] dark:focus:border-[#00FF88] focus:ring-2 focus:ring-[#00C864]/20 transition-all text-[#0A1A12] dark:text-[#F8FAFC]"
              />
            </div>

            <!-- 6. ปุ่มส่งแบบฟอร์มสอบถาม / ขอคำปรึกษา -->
            <button
              type="submit"
              :disabled="isSubmitting"
              class="w-full py-4 rounded-xl font-bold text-sm uppercase tracking-wider bg-[#00C864] text-[#022C22] dark:bg-[#00FF88] dark:text-[#020806] hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-xl hover:shadow-[0_8px_25px_rgba(0,200,100,0.35)] disabled:opacity-50 hover:scale-[1.01] active:scale-[0.99]"
            >
              <span>{{ isSubmitting ? t('contactSending') : t('contactSubmit') }}</span>
              <Send class="w-4 h-4" />
            </button>
          </form>

        </div>
      </div>
    </div>

    <!-- =========================================================
         2. MODERN MULTI-COLUMN FOOTER (Dark-Emerald Edition)
         ข้อมูลติดต่อ IGENCO แท้ + One-Click Copy + ลิขสิทธิ์ปัจจุบัน
    ========================================================== -->
    <div class="bg-[#021811] dark:bg-[#010D09] text-white pt-16 pb-12 border-t border-[#00FF88]/20 transition-colors">
      <div class="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16">
        
        <!-- 4-Column Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-14 border-b border-white/10 reveal-init reveal-up delay-100">
          
          <!-- Column 1: Company Profile & ISO Certification (4 Cols) -->
          <div class="lg:col-span-4 space-y-5">
            <!-- Brand Logo -->
            <NuxtLink to="/" class="flex items-center gap-2.5 group">
              <span class="w-3.5 h-3.5 rounded-full bg-[#00FF88] shadow-[0_0_15px_#00FF88]" />
              <span class="font-display font-extrabold text-2xl tracking-wider text-white">
                IGENCO<span class="text-[#00FF88]">//</span>TECH
              </span>
            </NuxtLink>

            <p class="text-sm text-slate-300 leading-relaxed max-w-sm">
              {{ tr('บริษัท ไอเจนโก้ จำกัด (IGENCO.Co.,Ltd) มุ่งมั่นส่งมอบระบบซอฟต์แวร์บริหารจัดการระดับองค์กร โครงสร้างฐานข้อมูลความปลอดภัยสูง และนวัตกรรมดิจิทัลที่ขับเคลื่อนธุรกิจสู่ความสำเร็จ') }}
            </p>

            <!-- ISO Certification Badge Card -->
            <div class="p-4 rounded-2xl bg-white/5 border border-[#00FF88]/30 flex items-center gap-3.5 max-w-sm">
              <div class="w-11 h-11 rounded-xl bg-[#00FF88]/20 flex items-center justify-center shrink-0 text-[#00FF88]">
                <BrandIcon name="shield" class="w-6 h-6" />
              </div>
              <div class="text-xs">
                <div class="font-bold text-white">TÜV NORD CERTIFIED</div>
                <div class="text-[#00FF88] font-mono">ISO/IEC 29110:2011</div>
                <div class="text-[11px] text-slate-400">Software Implementation & PM</div>
              </div>
            </div>

            <!-- Tax ID -->
            <div class="text-xs font-mono text-slate-400 flex items-center gap-2">
              <FileText class="w-3.5 h-3.5 text-[#00FF88]" />
              <span>{{ tr('เลขประจำตัวผู้เสียภาษี : 0115553003741') }}</span>
            </div>
          </div>

          <!-- Column 2: Navigation Links (Essential links + Expandable More) -->
          <div class="lg:col-span-2 space-y-3">
            <h3 class="text-xs font-mono font-bold uppercase tracking-wider text-[#00FF88] pb-2 border-b border-white/10">
              {{ tr('NAVIGATION // เมนูหลัก') }}
            </h3>
            <ul class="space-y-2 text-sm text-slate-300">
              <li>
                <NuxtLink to="/" class="hover:text-[#00FF88] transition-colors flex items-center gap-1.5">
                  <ChevronRight class="w-3.5 h-3.5 text-[#00FF88]/60" />
                  <span>{{ tr('หน้าแรก') }}</span>
                </NuxtLink>
              </li>
              <li v-if="showLink('/products')">
                <NuxtLink to="/products" class="hover:text-[#00FF88] transition-colors flex items-center gap-1.5">
                  <ChevronRight class="w-3.5 h-3.5 text-[#00FF88]/60" />
                  <span>{{ tr('ผลิตภัณฑ์') }}</span>
                </NuxtLink>
              </li>
              <li v-if="showLink('/news')">
                <NuxtLink to="/news" class="hover:text-[#00FF88] transition-colors flex items-center gap-1.5">
                  <ChevronRight class="w-3.5 h-3.5 text-[#00FF88]/60" />
                  <span>{{ tr('ข่าวสาร') }}</span>
                </NuxtLink>
              </li>
              <li v-if="showLink('/contact')">
                <NuxtLink to="/contact" class="hover:text-[#00FF88] transition-colors flex items-center gap-1.5">
                  <ChevronRight class="w-3.5 h-3.5 text-[#00FF88]/60" />
                  <span>{{ tr('ติดต่อเรา') }}</span>
                </NuxtLink>
              </li>
            </ul>

            <button
              type="button"
              :aria-expanded="openFooterSections.nav"
              class="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl !bg-[#06261c] hover:!bg-[#0a3628] border border-white/15 hover:border-[#00FF88]/40 text-xs font-semibold !text-slate-200 transition-all cursor-pointer"
              @click="toggleFooterSection('nav')"
            >
              <span>{{ tr('เมนูอื่นๆ') }}</span>
              <ChevronDown
                :class="[
                  'w-3.5 h-3.5 text-[#00FF88] shrink-0 transition-transform duration-300',
                  openFooterSections.nav ? 'rotate-180' : ''
                ]"
              />
            </button>
            <ul
              v-show="openFooterSections.nav"
              class="space-y-2 text-xs sm:text-sm text-slate-300 pl-1"
            >
              <li v-if="isSectionPublished(navbarConfig.items, 'about')">
                <NuxtLink to="/#about" class="hover:text-[#00FF88] transition-colors flex items-center gap-1.5">
                  <ChevronRight class="w-3.5 h-3.5 text-[#00FF88]/60" />
                  <span>{{ tr('เกี่ยวกับเรา') }}</span>
                </NuxtLink>
              </li>
              <li>
                <NuxtLink to="/#clients" class="hover:text-[#00FF88] transition-colors flex items-center gap-1.5">
                  <ChevronRight class="w-3.5 h-3.5 text-[#00FF88]/60" />
                  <span>{{ tr('กลุ่มผู้ใช้ผลิตภัณฑ์') }}</span>
                </NuxtLink>
              </li>
              <li v-if="showLink('/contact/location')">
                <NuxtLink to="/contact/location" class="hover:text-[#00FF88] transition-colors flex items-center gap-1.5">
                  <ChevronRight class="w-3.5 h-3.5 text-[#00FF88]/60" />
                  <span>{{ tr('ตำแหน่งที่ตั้งสำนักงาน') }}</span>
                </NuxtLink>
              </li>
              <li v-if="showLink('/careers')">
                <NuxtLink to="/careers" class="hover:text-[#00FF88] transition-colors flex items-center gap-1.5">
                  <ChevronRight class="w-3.5 h-3.5 text-[#00FF88]/60" />
                  <span>{{ tr('สมัครงาน') }}</span>
                </NuxtLink>
              </li>
              <li>
                <NuxtLink to="/privacy-policy" class="hover:text-[#00FF88] transition-colors flex items-center gap-1.5">
                  <ChevronRight class="w-3.5 h-3.5 text-[#00FF88]/60" />
                  <span>{{ tr('นโยบายความเป็นส่วนตัว') }}</span>
                </NuxtLink>
              </li>
            </ul>
          </div>

          <!-- Column 3: Solutions Grouped by Category (Click category to expand sub-items) -->
          <div v-if="solutionGroups.length" class="space-y-3 lg:col-span-3">
            <h3 class="text-xs font-mono font-bold uppercase tracking-wider text-[#00FF88] pb-2 border-b border-white/10">
              {{ tr('SOLUTIONS // ผลิตภัณฑ์') }}
            </h3>
            <div class="space-y-2">
              <div
                v-for="group in solutionGroups"
                :key="group.category"
                class="rounded-xl bg-[#06261c] border border-white/15 overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  :aria-expanded="openSolutionCategory === group.category"
                  class="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs sm:text-sm font-semibold !bg-transparent hover:!bg-white/5 !text-white transition-colors cursor-pointer"
                  @click="toggleSolutionCategory(group.category)"
                >
                  <span>{{ tr(group.label) }}</span>
                  <span class="flex items-center gap-1.5 shrink-0">
                    <span class="px-1.5 py-0.5 rounded-md bg-[#00FF88]/15 text-[11px] font-mono text-[#00FF88]">{{ tr(group.items.length) }}</span>
                    <ChevronDown
                      :class="[
                        'w-4 h-4 text-[#00FF88] transition-transform duration-300',
                        openSolutionCategory === group.category ? 'rotate-180' : ''
                      ]"
                    />
                  </span>
                </button>
                <ul
                  v-show="openSolutionCategory === group.category"
                  class="px-3.5 pb-3 pt-1.5 space-y-1.5 border-t border-white/10 bg-[#031811] text-xs sm:text-sm text-slate-300"
                >
                  <li v-for="item in group.items" :key="item.path">
                    <NuxtLink
                      :to="item.path"
                      class="block py-1 hover:text-[#00FF88] transition-colors"
                    >
                      {{ tr(item.name) }}
                    </NuxtLink>
                  </li>
                </ul>
              </div>

              <NuxtLink
                to="/products"
                class="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#00C864]/15 hover:bg-[#00FF88] text-[#00FF88] hover:text-[#020806] border border-[#00FF88]/30 text-xs font-bold transition-all"
              >
                <span>{{ tr('ดูผลิตภัณฑ์ทั้งหมด') }} ({{ solutionLinks.length }} {{ tr('ระบบ') }})</span>
                <ArrowUpRight class="w-3.5 h-3.5" />
              </NuxtLink>
            </div>
          </div>

          <!-- Column 4: Contact & Location in Don Mueang (Compact Summary + Expandable Details) -->
          <div :class="solutionLinks.length ? 'lg:col-span-3' : 'lg:col-span-6'" class="space-y-3">
            <h3 class="text-xs font-mono font-bold uppercase tracking-wider text-[#00FF88] pb-2 border-b border-white/10">
              {{ tr('HEADQUARTERS // ที่ตั้งสำนักงาน') }}
            </h3>

            <div class="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
              <BrandIcon name="pin" class="w-4 h-4 text-[#00FF88] shrink-0 mt-0.5" />
              <span><FormattedText :text="tr(contact.address)" /></span>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <a
                href="mailto:sales@igenco.co.th"
                class="px-3 py-1.5 rounded-xl bg-[#06261c] hover:bg-[#00FF88] text-slate-200 hover:text-[#020806] border border-white/15 text-xs font-mono font-semibold transition-all flex items-center gap-1.5"
              >
                <BrandIcon name="mail" class="w-3.5 h-3.5 text-[#00FF88]" />
                <span>sales@igenco.co.th</span>
              </a>
              <button
                type="button"
                :title="tr('คัดลอกอีเมล')"
                class="p-1.5 rounded-xl !bg-[#06261c] hover:!bg-[#00FF88] !text-slate-200 hover:!text-[#020806] border border-white/15 transition-all text-xs cursor-pointer"
                @click="copyToClipboard('sales@igenco.co.th', 'email')"
              >
                <Check v-if="copiedEmail" class="w-3.5 h-3.5 text-[#00FF88]" />
                <Copy v-else class="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              :aria-expanded="openFooterSections.hq"
              class="w-full flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl !bg-[#06261c] hover:!bg-[#0a3628] border border-white/15 hover:border-[#00FF88]/40 text-xs font-semibold !text-slate-200 transition-all cursor-pointer"
              @click="toggleFooterSection('hq')"
            >
              <span>{{ tr('เบอร์โทรทั้งหมด &amp; แผนที่สำนักงาน') }}</span>
              <ChevronDown
                :class="[
                  'w-4 h-4 text-[#00FF88] shrink-0 transition-transform duration-300',
                  openFooterSections.hq ? 'rotate-180' : ''
                ]"
              />
            </button>

            <div v-show="openFooterSections.hq" class="space-y-3 pt-1">
              <!-- Phone Numbers with One-Click Copy -->
              <div class="flex flex-wrap items-center gap-2">
                <a
                  v-for="(phone, i) in contact.phones"
                  :key="phone.number + phone.label"
                  :href="'tel:' + telDigits(phone.number)"
                  :title="tr('โทร') + ' ' + phone.number + (phone.label ? ' (' + tr(phone.label) + ')' : '')"
                  class="px-3 py-1.5 rounded-xl bg-[#06261c] hover:bg-[#00FF88] text-slate-200 hover:text-[#020806] border border-white/15 text-xs font-mono font-semibold transition-all"
                  :class="i === 0 && 'flex items-center gap-1.5'"
                >
                  <BrandIcon name="phone" v-if="i === 0" class="w-3 h-3 text-[#00FF88]" />
                  <span>{{ tr(phone.number) }}{{ phone.label ? ' (' + tr(phone.label) + ')' : '' }}</span>
                </a>

                <button
                  type="button"
                  :title="tr('คัดลอกเบอร์โทรติดต่อทั้งหมด')"
                  class="p-1.5 rounded-xl !bg-[#06261c] hover:!bg-[#00FF88] !text-slate-200 hover:!text-[#020806] border border-white/15 transition-all text-xs cursor-pointer"
                  @click="copyToClipboard(contact.phones.map(phone => phone.number).join(', '), 'phone')"
                >
                  <Check v-if="copiedPhone" class="w-3.5 h-3.5 text-[#00FF88]" />
                  <Copy v-else class="w-3.5 h-3.5" />
                </button>
              </div>

              <NuxtLink v-if="showLink('/contact/location')"
                to="/contact/location"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#06261c] hover:bg-[#00FF88] text-slate-200 hover:text-[#020806] border border-white/15 text-xs font-semibold transition-all group"
              >
                <Compass class="w-3.5 h-3.5 text-[#00FF88] group-hover:text-[#020806]" />
                <span>{{ tr('ดูตำแหน่งที่ตั้งและแผนที่สำนักงาน') }}</span>
                <ArrowUpRight class="w-3.5 h-3.5" />
              </NuxtLink>
            </div>
          </div>

        </div>

        <!-- Bottom Line: Copyright, Status, Scroll to Top -->
        <div class="pt-8 pb-14 sm:pb-2 sm:pr-44 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400 font-mono">
          <div class="flex min-w-0 items-center gap-2 text-center sm:text-left">
            <span class="w-2 h-2 shrink-0 rounded-full bg-[#00FF88] animate-pulse" />
            <span>{{ tr('© 2026 บริษัท ไอเจนโก้ จำกัด (IGENCO.Co.,Ltd) — ALL RIGHTS RESERVED') }}</span>
          </div>

          <div class="flex shrink-0 items-center gap-4 whitespace-nowrap">
            <span v-if="socialLinks.length" class="flex items-center gap-1.5">
              <a
                v-for="link in socialLinks"
                :key="link.key"
                :href="link.href"
                target="_blank"
                rel="noopener noreferrer"
                :aria-label="link.label"
                :title="link.label"
                class="grid size-8 place-items-center rounded-lg border border-white/10 text-slate-300 transition-colors hover:border-[#00FF88]/50 hover:bg-white/10 hover:text-[#00FF88]"
              >
                <component :is="link.icon" class="size-4" aria-hidden="true" />
              </a>
            </span>
            <NuxtLink
              to="/admin"
              class="flex items-center gap-1 rounded-lg px-2 py-1.5 font-bold text-slate-400 transition-colors hover:bg-white/10 hover:text-[#00FF88]"
            >
              <ShieldCheck class="size-3.5" aria-hidden="true" />
              <span>{{ tr('สำหรับผู้ดูแล') }}</span>
            </NuxtLink>
            <span class="hidden lg:inline text-slate-500">ISO/IEC 29110 QUALITY STANDARDS</span>
            <button
              type="button"
              class="!bg-transparent hover:!bg-white/10 !text-slate-300 hover:!text-[#00FF88] px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 font-bold cursor-pointer"
              @click="scrollToTop"
            >
              <span>{{ tr('กลับขึ้นด้านบน') }}</span>
              <ArrowUpRight class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>
    </div>

  </footer>
</template>
