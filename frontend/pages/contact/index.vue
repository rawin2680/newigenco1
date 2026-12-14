<script setup lang="ts">
import { ref, computed } from 'vue'
import AppHeader from '~/components/AppHeader.vue'
import { House, ChevronRight } from 'lucide-vue-next'
import ContactFooter from '~/components/ContactFooter.vue'
import {
  Send,
  ShieldCheck,
  Check,
  Copy,
  ArrowRight,
  ArrowLeft,
  ChevronDown,
  Building2,
  Award,
  Sparkles
} from 'lucide-vue-next'
import { useStrapiContent } from '~/composables/useStrapiContent'
import { useTheme } from '~/composables/useTheme'
import { useLiveRefresh } from '~/composables/useLiveRefresh'
import { mergeContactPage, telDigits } from '~/shared/contactPage'
import { defaultContactPage } from '~/shared/contactPage'
import { isPathPublished, mergeNavbarConfig } from '~/shared/navbarConfig'
import { productPath } from '~/shared/productBlocks'
import { inlineNewsText, paragraphTextStyle } from '~/shared/newsBlocks'

const { submitInquiry, getContactPage, getProducts } = useStrapiContent()
const { showToast } = useTheme()

// เนื้อหาหน้า (แก้ได้จากแอดมิน แท็บ "หน้าติดต่อเรา") ถ้า Strapi ยังไม่มีข้อมูลจะใช้ข้อความเดิม
const { data: fetchedContent, refresh: refreshContent } = await useAsyncData('contact-page-content', getContactPage)
const { t } = useSiteText()
const contactText = useContactText()
const content = computed(() => contactText(fetchedContent.value || mergeContactPage(null)))
useLiveRefresh(async () => { await refreshContent() })
const products = await useStablePublishedData('contact-topic-products', getProducts)
const requestFetch = useRequestFetch()
const { data: navbar, refresh: refreshNavbar } = await useAsyncData('contact-topic-navbar', () =>
  requestFetch<{ data: unknown }>('/api/navbar-config')
)
useLiveRefresh(async () => { await refreshNavbar() })
const showLocation = computed(() => isPathPublished(mergeNavbarConfig(navbar.value?.data).items, '/contact/location'))
const normalizeTopic = (text: string) => text.split('(')[0]!.toLowerCase().replace(/[^a-z0-9ก-๙]/g, '')
const defaultTopics = defaultContactPage().topicOptions
const legacyProductTopics = new Set(defaultTopics.slice(1, -1).map(normalizeTopic))
const topicOptions = computed(() => {
  const config = mergeNavbarConfig(navbar.value?.data)
  const published = (products.value || []).filter(product => {
    const path = productPath(product)
    return path && isPathPublished(config.items, path)
  })
  const names = new Set(published.map(product => normalizeTopic(product.name)))
  const configured = content.value.topicOptions.filter(topic => {
    const key = normalizeTopic(topic)
    return !legacyProductTopics.has(key) || names.has(key)
  })
  const configuredNames = new Set(configured.map(normalizeTopic))
  return [...configured, ...published.map(product => product.name).filter(name => !configuredNames.has(normalizeTopic(name)))]
})
const badgeIcons = [ShieldCheck, Award, Sparkles]

useSeoMeta({
  title: () => content.value.seoTitle,
  description: () => content.value.seoDescription
})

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
  const summary = form.value.projectSummary || 'ติดต่อสอบถามทั่วไปผ่านหน้าติดต่อ'
  const fullMessage = form.value.message
    ? `${summary} | เบอร์โทร: ${form.value.phone || '-'} | ข้อความ: ${form.value.message}`
    : `${summary} | เบอร์โทร: ${form.value.phone || '-'}`

  const result = await submitInquiry({
    name: form.value.name,
    email: form.value.email,
    phone: form.value.phone,
    projectSummary: fullMessage
  })
  isSubmitting.value = false

  showToast(result.isLive ? 'ส่งข้อความสอบถามและบันทึกลงระบบเรียบร้อยแล้ว ทีมงานจะติดต่อกลับโดยเร็วที่สุด' : 'ส่งข้อความสอบถามเรียบร้อยแล้ว ทีมงาน IGENCO จะติดต่อกลับโดยเร็วที่สุด')
  form.value = { name: '', email: '', phone: '', projectSummary: '', message: '' }
}

// One-Click Copy
const copiedPhone = ref<string | null>(null)
const copiedEmail = ref<string | null>(null)

const copyToClipboard = (text: string, type: 'phone' | 'email') => {
  if (import.meta.client) {
    navigator.clipboard.writeText(text)
    if (type === 'phone') {
      copiedPhone.value = text
      showToast(`คัดลอกเบอร์โทร ${text} เรียบร้อยแล้ว`)
      setTimeout(() => { copiedPhone.value = null }, 2500)
    } else {
      copiedEmail.value = text
      showToast(`คัดลอกอีเมล ${text} เรียบร้อยแล้ว`)
      setTimeout(() => { copiedEmail.value = null }, 2500)
    }
  }
}
</script>

<template>
  <div class="ct-page no-heading-bar relative min-h-screen overflow-x-clip bg-[#f6f8fb] text-[#0b1424]">
    <ProductParticleField accent="#00a854" />
    <AppHeader />

    <header class="relative z-10 mx-auto w-full max-w-[1180px] px-5 pb-10 pt-28 sm:px-10 lg:px-14">
      <nav aria-label="breadcrumb" class="mb-8 flex items-center gap-2 text-xs text-slate-600">
        <NuxtLink to="/" aria-label="หน้าแรก"><House class="size-4" /></NuxtLink><ChevronRight class="size-3 shrink-0" />
        <span aria-current="page">{{ t('contactUs') }}</span>
      </nav>
      <span class="ct-rise ct-tag"><FormattedText :text="content.badge" /></span>
      <h1 class="ct-rise mt-5 text-[clamp(2.1rem,4.6vw,3.9rem)] font-black leading-[1.1] tracking-tight lg:max-w-[60%]" :style="{ animationDelay: '.08s', ...paragraphTextStyle(content.headingFormat) }">
        <FormattedText v-if="content.heading !== undefined" :text="content.heading" />
        <template v-else>{{ content.headingMain }}<br><span class="text-[#00a854]">{{ content.headingHighlight }}</span></template>
      </h1>
      <p class="ct-rise mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg lg:max-w-[50%]" :style="{ animationDelay: '.16s', ...paragraphTextStyle(content.introFormat) }">
        <FormattedText :text="content.intro" links />
      </p>
    </header>

    <main class="relative z-10 mx-auto max-w-[1180px] px-5 pb-20 pt-4 sm:px-10 lg:px-14">
      <div class="grid items-start gap-8 lg:grid-cols-12">
        <!-- ด้านข้าง -->
        <aside class="space-y-5 lg:col-span-5">
          <div class="ct-card">
            <div class="ct-card-h flex items-center gap-2"><BrandIcon name="phone" class="size-4 text-[#00a854]" />{{ content.channelsTitle }}</div>
            <span class="ct-label">{{ content.phonesLabel }}</span>
            <div v-for="phone in content.phones" :key="phone.number + phone.label" class="ct-line">
              <div class="flex min-w-0 items-center gap-2">
                <span class="ct-mono font-bold">{{ phone.number }}</span>
                <span v-if="phone.label" class="text-xs text-slate-500">({{ phone.label }})</span>
              </div>
              <div class="flex items-center gap-2">
                <a :href="'tel:' + telDigits(phone.number)" class="ct-call">โทร</a>
                <button type="button" :aria-label="'คัดลอกเบอร์โทร ' + phone.number" class="ct-copy" @click="copyToClipboard(telDigits(phone.number), 'phone')">
                  <Check v-if="copiedPhone === telDigits(phone.number)" class="size-3.5 text-[#00a854]" /><Copy v-else class="size-3.5" />
                </button>
              </div>
            </div>
            <span class="ct-label mt-4">{{ content.emailsLabel }}</span>
            <div v-for="email in content.emails" :key="email.address" class="ct-line">
              <div class="flex min-w-0 items-center gap-2">
                <span class="ct-mono break-all text-sm font-bold">{{ email.address }}</span>
                <span v-if="email.label" class="text-xs text-slate-500">({{ email.label }})</span>
              </div>
              <button type="button" :aria-label="'คัดลอกอีเมล ' + email.address" class="ct-copy" @click="copyToClipboard(email.address, 'email')">
                <Check v-if="copiedEmail === email.address" class="size-3.5 text-[#00a854]" /><Copy v-else class="size-3.5" />
              </button>
            </div>
            <div class="mt-4 flex items-start gap-3 rounded-2xl bg-[#00a854]/[0.07] p-4">
              <BrandIcon name="clock" class="mt-0.5 size-4 shrink-0 text-[#00a854]" />
              <div class="text-xs leading-relaxed">
                <b class="block">{{ content.officeHoursTitle }}</b>
                <span class="text-slate-600"><FormattedText :text="content.officeHours" links /></span>
              </div>
            </div>
          </div>

          <NuxtLink v-if="showLocation" to="/contact/location" class="ct-card ct-loc group flex items-center justify-between gap-4">
            <div class="flex items-center gap-4">
              <div class="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#00a854]/10 text-[#00a854] transition-transform group-hover:scale-110"><BrandIcon name="pin" class="size-6" /></div>
              <div>
                <span class="ct-mono text-[11px] font-extrabold tracking-wider text-[#00a854]">OFFICE LOCATION</span>
                <h3 class="mt-0.5 text-base font-extrabold">{{ content.locationTitle }}</h3>
                <p class="mt-0.5 text-xs text-slate-600">{{ content.locationSubtitle }}</p>
              </div>
            </div>
            <ArrowRight class="size-5 shrink-0 text-[#00a854] transition-transform group-hover:translate-x-1.5" />
          </NuxtLink>

          <div v-if="content.trustBadges.length" class="ct-card space-y-3 text-sm">
            <div v-for="(badge, i) in content.trustBadges" :key="i" class="flex items-center gap-3">
              <component :is="badgeIcons[i % badgeIcons.length]" class="size-4 shrink-0 text-[#00a854]" />
              <span><template v-for="(part, p) in inlineNewsText(badge)" :key="p"><strong v-if="part.tag === 'strong'">{{ part.text }}</strong><template v-else>{{ part.text }}</template></template></span>
            </div>
          </div>
        </aside>

        <!-- ฟอร์ม (ตรรกะเดิมทุกอย่าง) -->
        <section class="lg:col-span-7">
          <div class="ct-form">
            <span class="ct-num ct-num--sm">→</span>
            <h2 class="text-2xl font-black tracking-tight sm:text-3xl">{{ content.formTitle }}</h2>
            <p class="mt-1.5 text-sm text-slate-600"><FormattedText :text="content.formSubtitle" links /></p>

            <form class="mt-7 space-y-5" @submit.prevent="handleSubmit">
              <div class="grid gap-5 sm:grid-cols-2">
                <div>
                  <label class="ct-lab">{{ t('contactName') }} *</label>
                  <input v-model="form.name" type="text" required :placeholder="t('contactNameHint')" class="ct-in">
                </div>
                <div>
                  <label class="ct-lab">{{ t('contactEmail') }} *</label>
                  <input v-model="form.email" type="email" required placeholder="name@company.com" class="ct-in">
                </div>
              </div>
              <div class="grid gap-5 sm:grid-cols-2">
                <div>
                  <label class="ct-lab">{{ t('contactPhone') }}</label>
                  <input v-model="form.phone" type="tel" placeholder="08X-XXX-XXXX หรือ 02-XXX-XXXX" class="ct-in">
                </div>
                <div>
                  <label class="ct-lab">{{ t('contactTopic') }} *</label>
                  <div class="relative">
                    <select v-model="form.projectSummary" required class="ct-in appearance-none pr-10">
                      <option value="" disabled selected>{{ t('chooseTopic') }}</option>
                      <option v-for="opt in topicOptions" :key="opt" :value="opt">{{ opt }}</option>
                    </select>
                    <ChevronDown class="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 opacity-60" />
                  </div>
                </div>
              </div>
              <div>
                <label class="ct-lab">{{ t('contactMessage') }}</label>
                <textarea v-model="form.message" rows="5" :placeholder="t('contactMessageHint')" class="ct-in" />
              </div>
              <button type="submit" :disabled="isSubmitting" class="ct-submit">
                <span>{{ isSubmitting ? t('contactSending') : t('contactSubmit') }}</span>
                <Send class="size-4" />
              </button>
            </form>
          </div>
        </section>
      </div>
    </main>

    <!-- หน้านี้มีแบบฟอร์มขอคำปรึกษาอยู่แล้ว จึงซ่อนแบบฟอร์มซ้ำในส่วนท้าย -->
    <div class="relative z-10"><ContactFooter hide-inquiry /></div>
  </div>
</template>

<style>
@media (max-width: 1023px) { .ct-page canvas { opacity: .3; } }
.ct-rise { animation: ct-rise .9s cubic-bezier(.2, .8, .2, 1) both; }
@keyframes ct-rise { from { opacity: 0; transform: translateY(28px); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { .ct-rise { animation: none; } }
.ct-mono { font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; }
.ct-tag { display: inline-block; border-radius: 9999px; border: 1px solid rgb(0 168 84 / .3); background: rgb(0 168 84 / .08); padding: .3rem .85rem; font-size: .75rem; font-weight: 800; letter-spacing: .04em; color: #00a854; }
.ct-card { position: relative; display: block; border-radius: 1.6rem; border: 1px solid rgb(15 23 42 / .08); background: rgb(255 255 255 / .96); padding: 1.5rem; box-shadow: 0 24px 50px -38px rgb(0 168 84 / .7); transition: transform .3s, box-shadow .3s, border-color .3s; }
.ct-loc { display: flex; }
a.ct-card:hover { transform: translateY(-4px); border-color: #00a854; }
.ct-card-h { margin-bottom: .8rem; font-size: .8rem; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: #0b1424; }
.ct-num { display: block; margin-bottom: .4rem; font-size: clamp(2.6rem, 4.4vw, 3.8rem); font-weight: 900; line-height: .9; letter-spacing: -.04em; color: #00a854; font-variant-numeric: tabular-nums; }
.ct-num--sm { font-size: 2.6rem; margin-bottom: .7rem; }
.ct-num::after { content: ""; display: block; width: 2.6rem; height: .28rem; margin-top: .7rem; border-radius: 9999px; background: linear-gradient(90deg, #00a854, #00c864); }
.ct-row { display: flex; flex-wrap: wrap; align-items: center; gap: .15rem .6rem; padding: .3rem 0; }
.ct-line { display: flex; align-items: center; justify-content: space-between; gap: .75rem; margin-top: .5rem; padding: .7rem .9rem; border-radius: 1rem; border: 1px solid rgb(15 23 42 / .08); background: #f6f8fb; }
.ct-label { display: block; font-size: .72rem; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: rgb(100 116 139); }
.ct-call { border-radius: .6rem; background: rgb(0 168 84 / .12); padding: .25rem .7rem; font-size: .75rem; font-weight: 800; color: #00a854; transition: background .2s, color .2s; }
.ct-call:hover { background: #00a854; color: #fff; }
.ct-copy { margin-left: auto; border-radius: .6rem; padding: .35rem; color: rgb(71 85 105); transition: background .2s, color .2s; }
.ct-copy:hover { background: rgb(15 23 42 / .07); color: #00a854; }
.ct-form { border-radius: 2rem; border: 1px solid rgb(15 23 42 / .08); background: rgb(255 255 255 / .97); padding: 2rem; box-shadow: 0 40px 80px -50px rgb(0 168 84 / .75); }
@media (min-width: 640px) { .ct-form { padding: 2.8rem; } }
.ct-lab { display: block; margin-bottom: .4rem; font-size: .72rem; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: rgb(51 65 85); }
.ct-in { width: 100%; border-radius: 1rem; border: 1px solid rgb(15 23 42 / .12); background: #f6f8fb; padding: .85rem 1rem; font-size: .92rem; color: #0b1424; transition: border-color .2s, box-shadow .2s, background .2s; }
.ct-in:focus { outline: none; border-color: #00a854; background: #fff; box-shadow: 0 0 0 4px rgb(0 168 84 / .14); }
.ct-submit { display: flex; width: 100%; align-items: center; justify-content: center; gap: .6rem; border-radius: 1rem; background: #00a854; padding: 1rem; font-size: .92rem; font-weight: 800; letter-spacing: .04em; color: #fff; cursor: pointer; box-shadow: 0 18px 36px -18px rgb(0 168 84 / .8); transition: transform .2s, opacity .2s; }
.ct-submit:hover { transform: translateY(-2px); opacity: .93; }
.ct-submit:disabled { opacity: .5; }
</style>
