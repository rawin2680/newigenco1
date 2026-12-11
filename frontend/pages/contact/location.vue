<script setup lang="ts">
import { ref, computed } from 'vue'
import AppHeader from '~/components/AppHeader.vue'
import ContactFooter from '~/components/ContactFooter.vue'
import { House, ChevronRight, Copy, Check, Navigation, ExternalLink } from 'lucide-vue-next'
import { useTheme } from '~/composables/useTheme'
import { useStrapiContent } from '~/composables/useStrapiContent'
import { useLiveRefresh } from '~/composables/useLiveRefresh'
import { mergeContactPage, telDigits } from '~/shared/contactPage'
import { mergeLocationPage } from '~/shared/locationPage'

const { t } = useSiteText()
const { locale } = useLocale()

useHead({
  title: () => locale.value === 'th'
    ? 'ตำแหน่งที่ตั้งและแผนที่สำนักงาน (Headquarters Location & Map) - บริษัท ไอเจนโก้ จำกัด (IGENCO)'
    : `${t('locCrumb')} | IGENCO`,
  meta: [
    {
      name: 'description',
      content: 'แผนที่และตำแหน่งที่ตั้งสำนักงานใหญ่ บริษัท ไอเจนโก้ จำกัด 89/35 อาคารจูเคี่ยวเล้ง ชั้น 3 ถนนวิภาวดีรังสิต แขวงสนามบิน เขตดอนเมือง กรุงเทพมหานคร โทร 0-2523-3559 หรือ 063-525-4850'
    }
  ]
})

const { showToast } = useTheme()

// ที่อยู่ ลิงก์แผนที่ เบอร์โทร และอีเมล ใช้ข้อมูลเดียวกับหน้าติดต่อเรา (แก้ได้จากแอดมิน แท็บ "หน้าติดต่อเรา")
const { getContactPage } = useStrapiContent()
const contactText = useContactText()
const { data: fetchedContact, refresh: refreshContact } = await useAsyncData('contact-page-content', getContactPage)
const { data: fetchedLocation, refresh: refreshLocation } = await useAsyncData('location-page-content', () =>
  $fetch<{ data: unknown }>('/api/location-page')
)
const contact = computed(() => contactText(fetchedContact.value || mergeContactPage(null)))
const locationContent = computed(() => mergeLocationPage(fetchedLocation.value?.data))
useLiveRefresh(async () => {
  await Promise.all([refreshContact(), refreshLocation()])
})
const companyAddress = computed(() => contact.value.address)
const googleMapsPinUrl = computed(() => contact.value.mapUrl)
const googleMapsDirectionsUrl = computed(() => contact.value.directionsUrl)

const copiedAddress = ref(false)
const copyAddress = () => {
  if (!import.meta.client) return
  navigator.clipboard.writeText(companyAddress.value)
  copiedAddress.value = true
  showToast(t('locCopied'))
  setTimeout(() => { copiedAddress.value = false }, 2500)
}
</script>

<template>
  <div class="lc-page no-heading-bar relative min-h-screen overflow-x-clip bg-[#f6f8fb] text-[#0b1424]">
    <ProductParticleField accent="#00a854" />
    <AppHeader />

    <header class="relative z-10 mx-auto w-full max-w-[1180px] px-5 pb-10 pt-28 sm:px-10 lg:px-14">
      <nav aria-label="breadcrumb" class="mb-8 flex items-center gap-2 text-xs text-slate-600">
        <NuxtLink to="/" aria-label="Home"><House class="size-4" /></NuxtLink><ChevronRight class="size-3 shrink-0" />
        <NuxtLink to="/contact" class="font-bold">{{ t('contactUs') }}</NuxtLink><ChevronRight class="size-3 shrink-0" />
        <span aria-current="page">{{ t('locCrumb') }}</span>
      </nav>
      <span v-if="locationContent.badge" class="lc-rise lc-tag"><FormattedText :text="locationContent.badge" links /></span>
      <h1 class="lc-rise mt-5 text-[clamp(2.1rem,4.6vw,3.9rem)] font-black leading-[1.1] tracking-tight lg:max-w-[60%]" style="animation-delay:.08s">
        <FormattedText :text="locationContent.headingMain" links /><template v-if="locationContent.headingHighlight"><br><span class="text-[#00a854]"><FormattedText :text="locationContent.headingHighlight" links /></span></template>
      </h1>
      <p v-if="locationContent.intro" class="lc-rise mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg lg:max-w-[50%]" style="animation-delay:.16s">
        <FormattedText :text="locationContent.intro" links />
      </p>
    </header>

    <main class="relative z-10 mx-auto max-w-[1180px] space-y-6 px-5 pb-20 pt-4 sm:px-10 lg:px-14">
      <div class="grid items-stretch gap-6 lg:grid-cols-12">
        <!-- ที่อยู่ + ปุ่มนำทาง -->
        <section class="lc-card lg:col-span-7">
          <span class="lc-num">01</span>
          <div class="lc-card-h">{{ t('locAddress') }}</div>
          <p class="text-lg font-bold leading-relaxed sm:text-xl">{{ companyAddress }}</p>
          <div class="mt-6 flex flex-wrap gap-3">
            <a v-if="googleMapsDirectionsUrl" :href="googleMapsDirectionsUrl" target="_blank" rel="noopener" class="lc-btn lc-btn--solid"><Navigation class="size-4" />{{ t('locNavigate') }}</a>
            <a v-if="googleMapsPinUrl" :href="googleMapsPinUrl" target="_blank" rel="noopener" class="lc-btn"><ExternalLink class="size-4" />{{ t('locOpenMap') }}</a>
            <button type="button" class="lc-btn" @click="copyAddress">
              <Check v-if="copiedAddress" class="size-4 text-[#00a854]" /><Copy v-else class="size-4" />{{ t('locCopyAddress') }}
            </button>
          </div>
        </section>

        <!-- เบอร์โทร + เวลาทำการ -->
        <section class="lc-card lg:col-span-5">
          <span class="lc-num">02</span>
          <div class="lc-card-h">{{ contact.phonesLabel }}</div>
          <div v-for="phone in contact.phones" :key="phone.number + phone.label" class="lc-line">
            <div class="flex min-w-0 items-center gap-2">
              <span class="lc-mono font-bold">{{ phone.number }}</span>
              <span v-if="phone.label" class="text-xs text-slate-500">({{ phone.label }})</span>
            </div>
            <a :href="'tel:' + telDigits(phone.number)" class="lc-call">{{ t('locCall') }}</a>
          </div>
          <div class="mt-4 flex items-start gap-3 rounded-2xl bg-[#00a854]/[0.07] p-4">
            <BrandIcon name="clock" class="mt-0.5 size-4 shrink-0 text-[#00a854]" />
            <div class="text-xs leading-relaxed">
              <b class="block">{{ contact.officeHoursTitle }}</b>
              <span class="text-slate-600"><FormattedText :text="contact.officeHours" links /></span>
            </div>
          </div>
        </section>
      </div>

      <!-- เนื้อหาหน้า (แก้ได้จากแอดมิน บล็อกเอดิเตอร์) -->
      <section class="lc-card lc-body">
        <NewsBlockArticle :blocks="locationContent.blocks" />
      </section>
    </main>

    <div class="relative z-10"><ContactFooter /></div>
  </div>
</template>

<style>
@media (max-width: 1023px) { .lc-page canvas { opacity: .3; } }
.lc-rise { animation: lc-rise .9s cubic-bezier(.2, .8, .2, 1) both; }
@keyframes lc-rise { from { opacity: 0; transform: translateY(28px); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { .lc-rise { animation: none; } }
.lc-mono { font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; }
.lc-tag { display: inline-block; border-radius: 9999px; border: 1px solid rgb(0 168 84 / .3); background: rgb(0 168 84 / .08); padding: .3rem .85rem; font-size: .75rem; font-weight: 800; letter-spacing: .04em; color: #00a854; }
.lc-card { position: relative; border-radius: 1.8rem; border: 1px solid rgb(15 23 42 / .08); background: rgb(255 255 255 / .96); padding: 1.8rem; box-shadow: 0 24px 50px -38px rgb(0 168 84 / .7); }
@media (min-width: 640px) { .lc-card { padding: 2.2rem; } .lc-body { padding: 2.8rem; } }
.lc-card-h { margin-bottom: .8rem; font-size: .8rem; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: #0b1424; }
.lc-num { display: block; margin-bottom: .6rem; font-size: clamp(2.6rem, 4.4vw, 3.8rem); font-weight: 900; line-height: .9; letter-spacing: -.04em; color: #00a854; font-variant-numeric: tabular-nums; }
.lc-num::after { content: ""; display: block; width: 2.6rem; height: .28rem; margin-top: .7rem; border-radius: 9999px; background: linear-gradient(90deg, #00a854, #00c864); }
.lc-line { display: flex; align-items: center; justify-content: space-between; gap: .75rem; margin-top: .5rem; padding: .7rem .9rem; border-radius: 1rem; border: 1px solid rgb(15 23 42 / .08); background: #f6f8fb; }
.lc-call { border-radius: .6rem; background: rgb(0 168 84 / .12); padding: .25rem .7rem; font-size: .75rem; font-weight: 800; color: #00a854; transition: background .2s, color .2s; }
.lc-call:hover { background: #00a854; color: #fff; }
.lc-btn { display: inline-flex; align-items: center; gap: .5rem; border-radius: 1rem; border: 1px solid rgb(15 23 42 / .12); background: #fff; padding: .8rem 1.2rem; font-size: .88rem; font-weight: 800; color: #0b1424; cursor: pointer; transition: transform .2s, border-color .2s, color .2s; }
.lc-btn:hover { transform: translateY(-2px); border-color: #00a854; color: #00a854; }
.lc-btn--solid { background: #00a854; border-color: #00a854; color: #fff; box-shadow: 0 18px 36px -18px rgb(0 168 84 / .8); }
.lc-btn--solid:hover { color: #fff; opacity: .93; }
</style>
