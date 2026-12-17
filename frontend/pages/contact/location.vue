<script setup lang="ts">
import { ref, computed } from 'vue'
import AppHeader from '~/components/AppHeader.vue'
import ContactFooter from '~/components/ContactFooter.vue'
import { House, ChevronRight, Copy, Check, Navigation, ExternalLink, MapPin, Phone, Clock, Mail, Maximize2, Minimize2, Car, TrainFront, Plane, Bus, ParkingSquare } from 'lucide-vue-next'
import { useTheme } from '~/composables/useTheme'
import { useStrapiContent } from '~/composables/useStrapiContent'
import { useLiveRefresh } from '~/composables/useLiveRefresh'
import { mergeContactPage, telDigits } from '~/shared/contactPage'
import { mergeLocationPage } from '~/shared/locationPage'
import { paragraphTextStyle } from '~/shared/newsBlocks'

const { t, tr, trDeep } = useSiteText()
const { locale } = useLocale()

useHead({
  title: () => locale.value === 'th'
    ? 'ตำแหน่งที่ตั้งและแผนที่สำนักงาน (Headquarters Location & Map) - บริษัท ไอเจนโก้ จำกัด (IGENCO)'
    : `${t('locCrumb')} | IGENCO`,
  meta: [
    {
      name: 'description',
      content: computed(() => tr('แผนที่และตำแหน่งที่ตั้งสำนักงานใหญ่ บริษัท ไอเจนโก้ จำกัด 89/35 อาคารจูเคี่ยวเล้ง ชั้น 3 ถนนวิภาวดีรังสิต แขวงสนามบิน เขตดอนเมือง กรุงเทพมหานคร โทร 0-2523-3559 หรือ 063-525-4850'))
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
const locationContent = computed(() => trDeep(mergeLocationPage(fetchedLocation.value?.data)))
useLiveRefresh(async () => {
  await Promise.all([refreshContact(), refreshLocation()])
})
const companyAddress = computed(() => contact.value.address)
const googleMapsPinUrl = computed(() => contact.value.mapUrl)
const googleMapsDirectionsUrl = computed(() => contact.value.directionsUrl)

// แผนที่ฝัง: ดึงพิกัดจากลิงก์นำทางของหน้าติดต่อ ถ้าไม่มีใช้ที่อยู่ค้นหา
const mapEmbedUrl = computed(() => {
  const m = /([-\d.]+),\s*([-\d.]+)\s*$/.exec(googleMapsDirectionsUrl.value || '')
  const q = m ? `${m[1]},${m[2]}` : companyAddress.value
  return q ? `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=16&output=embed` : ''
})
// ข้อความตัวอย่าง ยังไม่มีช่องกรอกในแอดมิน: ซ่อนไว้จนกว่าจะมีข้อมูลจริง (เปลี่ยนเป็น true เพื่อดูตัวอย่าง)
const showSamples = false
const mapTab = ref<'map' | 'sat'>('map')
const mapBig = ref(false)
const mapSrc = computed(() => mapEmbedUrl.value ? mapEmbedUrl.value + (mapTab.value === 'sat' ? '&t=k' : '') : '')
// ตัวอย่างข้อความ (ยังไม่มีข้อมูลจริงในระบบ) ต้องกรอกจากแอดมิน ถ้าว่างให้ซ่อนทั้งส่วน
const driveSteps = [
  { title: 'ขั้นตอนที่ 1', text: 'ตัวอย่าง: อธิบายเส้นทางขับรถจากทางหลัก' },
  { title: 'ขั้นตอนที่ 2', text: 'ตัวอย่าง: จุดกลับรถหรือสะพานที่ต้องใช้' },
  { title: 'ขั้นตอนที่ 3', text: 'ตัวอย่าง: ทางเข้าอาคาร' },
  { title: 'ขั้นตอนที่ 4', text: 'ตัวอย่าง: จุดจอดรถผู้มาติดต่อ' }
]
const transitCards = [
  { icon: TrainFront, title: 'รถไฟ', text: 'ชื่อสถานี · ระยะเดิน' },
  { icon: Plane, title: 'สนามบิน', text: 'ระยะทาง · เวลาเดินทาง' },
  { icon: Bus, title: 'รถเมล์', text: 'สายรถที่ผ่านหน้าอาคาร' },
  { icon: ParkingSquare, title: 'ที่จอดรถ', text: 'จำนวนที่จอด · ค่าบริการ' }
]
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

    <main class="relative z-10 mx-auto w-full max-w-[1280px] px-5 pb-20 pt-28 sm:px-10 lg:px-14">
      <nav aria-label="breadcrumb" class="mb-8 flex items-center gap-2 text-xs text-slate-600">
        <NuxtLink to="/" aria-label="Home"><House class="size-4" /></NuxtLink><ChevronRight class="size-3 shrink-0" />
        <NuxtLink to="/contact" class="font-bold">{{ t('contactUs') }}</NuxtLink><ChevronRight class="size-3 shrink-0" />
        <span aria-current="page">{{ t('locCrumb') }}</span>
      </nav>

      <div class="lc-grid">
        <!-- ซ้าย: ข้อมูลและเส้นทาง -->
        <div class="min-w-0 space-y-6">
          <div>
            <span v-if="locationContent.badge" class="lc-rise lc-tag"><FormattedText :text="tr(locationContent.badge)" links /></span>
            <h1 class="lc-rise mt-5 text-[clamp(2rem,4vw,3.4rem)] font-black leading-[1.1] tracking-tight" :style="{ animationDelay: '.08s', ...paragraphTextStyle(locationContent.headingFormat) }">
              <FormattedText v-if="locationContent.heading !== undefined" :text="tr(locationContent.heading)" links />
              <template v-else><FormattedText :text="tr(locationContent.headingMain)" links /><template v-if="locationContent.headingHighlight"><br><span class="text-[#00a854]"><FormattedText :text="tr(locationContent.headingHighlight)" links /></span></template></template>
            </h1>
            <p v-if="locationContent.intro" class="lc-rise mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg" :style="{ animationDelay: '.16s', ...paragraphTextStyle(locationContent.introFormat) }">
              <FormattedText :text="tr(locationContent.intro)" links />
            </p>
          </div>

          <section class="lc-card">
            <h2 class="lc-h">{{ tr('ข้อมูลสำนักงานใหญ่') }}</h2>
            <div class="lc-info">
              <span class="lc-ico lc-ico--sm"><MapPin class="size-5" /></span>
              <div><div class="lc-lab">{{ t('locAddress') }}</div><p class="font-bold leading-relaxed">{{ tr(companyAddress) }}</p></div>
            </div>
            <div class="lc-info">
              <span class="lc-ico lc-ico--sm"><Phone class="size-5" /></span>
              <div><div class="lc-lab">{{ tr(contact.phonesLabel) }}</div>
                <p v-for="phone in contact.phones" :key="phone.number + phone.label" class="lc-mono font-bold">{{ tr(phone.number) }}<span v-if="phone.label" class="ml-2 text-xs font-normal text-slate-500">({{ tr(phone.label) }})</span></p>
              </div>
            </div>
            <div class="lc-info">
              <span class="lc-ico lc-ico--sm"><Clock class="size-5" /></span>
              <div><div class="lc-lab">{{ tr(contact.officeHoursTitle) }}</div><p class="font-bold leading-relaxed"><FormattedText :text="tr(contact.officeHours)" links /></p></div>
            </div>
          </section>

          <section v-if="showSamples" class="lc-card">
            <h2 class="lc-h"><Car class="size-5 text-[#00a854]" />{{ tr('เส้นทางขับรถทีละขั้น') }} <span class="lc-sample">{{ tr('ตัวอย่าง · กรอกในแอดมิน') }}</span></h2>
            <ol class="lc-steps">
              <li v-for="(st, i) in driveSteps" :key="i" class="lc-step">
                <span class="lc-stepnum">{{ String(i + 1).padStart(2, '0') }}</span>
                <p><b>{{ tr(st.title) }}:</b> <span class="text-slate-500">{{ tr(st.text) }}</span></p>
              </li>
            </ol>
          </section>

          <section v-if="showSamples" class="lc-card">
            <h2 class="lc-h">{{ tr('การเดินทางสาธารณะและที่จอดรถ') }} <span class="lc-sample">{{ tr('ตัวอย่าง · กรอกในแอดมิน') }}</span></h2>
            <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div v-for="c in transitCards" :key="c.title" class="lc-mini">
                <component :is="c.icon" class="mb-3 size-7 text-[#00a854]" />
                <div class="font-extrabold">{{ tr(c.title) }}</div>
                <p class="mt-1 text-xs leading-snug text-slate-500">{{ tr(c.text) }}</p>
              </div>
            </div>
          </section>
        </div>

        <!-- ขวา: แผนที่ใหญ่ + ติดต่อด่วน -->
        <aside class="lc-side">
          <section class="lc-card lc-mapcard">
            <div class="lc-mapbox" :class="{ 'is-big': mapBig }">
              <iframe v-if="mapSrc" :key="mapSrc" :src="mapSrc" :title="t('locAddress')" class="lc-iframe" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen />
              <span class="lc-mapph" aria-hidden="true"><MapPin class="size-10" /></span>
              <div class="lc-seg">
                <button type="button" :class="{ on: mapTab === 'map' }" @click="mapTab = 'map'">{{ tr('แผนที่') }}</button>
                <button type="button" :class="{ on: mapTab === 'sat' }" @click="mapTab = 'sat'">{{ tr('ดาวเทียม') }}</button>
              </div>
              <button type="button" class="lc-expand" @click="mapBig = !mapBig">
                <Minimize2 v-if="mapBig" class="size-4" /><Maximize2 v-else class="size-4" />{{ mapBig ? tr('ย่อ') : tr('ขยาย') }}
              </button>
            </div>
          </section>

          <section class="lc-card">
            <div class="flex items-center justify-between gap-3">
              <h2 class="lc-h !mb-0">{{ tr('ติดต่อด่วนและนำทาง') }}</h2>
              <button type="button" class="lc-btn lc-btn--sm" @click="copyAddress">
                <Check v-if="copiedAddress" class="size-4 text-[#00a854]" /><Copy v-else class="size-4" />{{ t('locCopyAddress') }}
              </button>
            </div>
            <div class="mt-4 flex flex-wrap gap-2">
              <a v-if="contact.phones[0]" :href="'tel:' + telDigits(contact.phones[0].number)" class="lc-btn lc-btn--sm"><Phone class="size-4" />{{ tr(contact.phones[0].number) }}</a>
              <a v-if="contact.emails[0]" :href="'mailto:' + contact.emails[0].address" class="lc-btn lc-btn--sm"><Mail class="size-4" />{{ tr(contact.emails[0].address) }}</a>
            </div>
            <a v-if="googleMapsDirectionsUrl || googleMapsPinUrl" :href="googleMapsDirectionsUrl || googleMapsPinUrl" target="_blank" rel="noopener" class="lc-btn lc-btn--solid mt-4 w-full justify-center"><Navigation class="size-4" />{{ t('locNavigate') }}<ExternalLink class="size-4" /></a>
          </section>

          <section v-if="showSamples" class="lc-card">
            <h2 class="lc-h">{{ tr('การเชื่อมต่อการเดินทาง') }} <span class="lc-sample">{{ tr('ตัวอย่าง · กรอกในแอดมิน') }}</span></h2>
            <div class="grid grid-cols-2 gap-3">
              <div v-for="c in transitCards" :key="'t' + c.title" class="lc-mini lc-mini--row">
                <component :is="c.icon" class="size-5 shrink-0 text-[#00a854]" />
                <div><div class="text-sm font-extrabold">{{ tr(c.title) }}</div><p class="text-xs text-slate-500">{{ tr('ระยะทาง · เวลา') }}</p></div>
              </div>
            </div>
          </section>
        </aside>
      </div>

      <section v-if="locationContent.blocks && locationContent.blocks.length" class="lc-card lc-body mt-6">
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
.lc-ico { display: inline-flex; width: 3.4rem; height: 3.4rem; align-items: center; justify-content: center; border-radius: 1.1rem; background: linear-gradient(135deg, rgb(0 168 84 / .16), rgb(0 200 100 / .08)); border: 1px solid rgb(0 168 84 / .25); color: #00a854; margin-bottom: 1.1rem; }
.lc-ico--sm { width: 2.6rem; height: 2.6rem; border-radius: .9rem; margin-bottom: 0; flex-shrink: 0; }
.lc-col { display: flex; flex-direction: column; }
.lc-actions { display: flex; flex-wrap: wrap; gap: .6rem; margin-top: auto; padding-top: 1.4rem; }
.lc-split { display: grid; gap: 2rem; }
@media (min-width: 1024px) { .lc-split { grid-template-columns: 1.15fr 1fr; gap: 0; padding: 0; } .lc-split-l { padding: 2.4rem; } .lc-split-r { padding: 2.4rem; border-left: 1px solid rgb(15 23 42 / .08); } }
.lc-split-r { display: flex; flex-direction: column; gap: .2rem; justify-content: center; }
.lc-row { display: flex; align-items: center; gap: .9rem; padding: 1rem 0; border-bottom: 1px solid rgb(15 23 42 / .07); }
.lc-row:last-child { border-bottom: 0; }
.lc-map { position: relative; display: block; margin-top: 1.2rem; height: 11rem; overflow: hidden; border-radius: 1.3rem; border: 1px solid rgb(15 23 42 / .08); }
.lc-map img { width: 100%; height: 100%; object-fit: cover; transition: transform .5s; }
.lc-map:hover img { transform: scale(1.05); }
.lc-map-pill { position: absolute; right: .8rem; bottom: .8rem; display: inline-flex; align-items: center; gap: .35rem; border-radius: 9999px; background: #fff; padding: .35rem .8rem; font-size: .72rem; font-weight: 800; box-shadow: 0 8px 20px -8px rgb(15 23 42 / .4); }
.lc-mapcard { padding: 0; overflow: hidden; }
.lc-mapbox { position: relative; height: 22rem; background: linear-gradient(135deg, #e8f4ee, #dcebe3); }
@media (min-width: 1024px) { .lc-mapbox { height: 32rem; } }
.lc-iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; z-index: 1; }
.lc-mapph { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: rgb(0 168 84 / .5); background-image: linear-gradient(rgb(0 168 84 / .07) 1px, transparent 1px), linear-gradient(90deg, rgb(0 168 84 / .07) 1px, transparent 1px); background-size: 36px 36px; }
.lc-mapbar { display: flex; flex-direction: column; gap: 1.2rem; padding: 1.5rem; }
@media (min-width: 1024px) { .lc-mapbar { flex-direction: row; align-items: center; justify-content: space-between; padding: 1.8rem 2.2rem; } }

.lc-grid { display: grid; gap: 1.5rem; }
@media (min-width: 1024px) { .lc-grid { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); gap: 2rem; align-items: start; } }
.lc-side { display: flex; flex-direction: column; gap: 1.2rem; }
@media (min-width: 1024px) { .lc-side { position: sticky; top: 6rem; } }
.lc-h { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem; margin-bottom: 1rem; font-size: 1.05rem; font-weight: 900; padding-left: .7rem; border-left: 4px solid #00a854; line-height: 1.2; }
.lc-sample { border-radius: 9999px; border: 1px dashed #b7791f; background: #fff8e6; padding: .1rem .55rem; font-size: .65rem; font-weight: 800; color: #b7791f; }
.lc-info { display: flex; gap: .9rem; align-items: flex-start; padding: .7rem 0; }
.lc-lab { font-size: .72rem; font-weight: 700; color: #64748b; }
.lc-steps { display: flex; flex-direction: column; gap: .7rem; }
.lc-step { display: flex; align-items: center; gap: .8rem; font-size: .92rem; }
.lc-stepnum { display: inline-flex; width: 2rem; height: 2rem; flex-shrink: 0; align-items: center; justify-content: center; border-radius: .6rem; background: #00a854; color: #fff; font-size: .78rem; font-weight: 800; }
.lc-mini { border-radius: 1rem; border: 1px solid rgb(15 23 42 / .08); background: #f6f8fb; padding: 1rem; }
.lc-mini--row { display: flex; align-items: center; gap: .7rem; padding: .8rem; }
.lc-btn--sm { padding: .5rem .85rem; font-size: .8rem; border-radius: .8rem; }
.lc-seg { position: absolute; left: 1rem; top: 1rem; z-index: 3; display: inline-flex; border-radius: 9999px; background: #fff; padding: .2rem; box-shadow: 0 8px 20px -8px rgb(15 23 42 / .4); }
.lc-seg button { border-radius: 9999px; padding: .3rem .85rem; font-size: .75rem; font-weight: 800; color: #475569; }
.lc-seg button.on { background: #00a854; color: #fff; }
.lc-expand { position: absolute; right: 1rem; top: 1rem; z-index: 3; display: inline-flex; align-items: center; gap: .35rem; border-radius: .8rem; background: #fff; padding: .4rem .8rem; font-size: .75rem; font-weight: 800; box-shadow: 0 8px 20px -8px rgb(15 23 42 / .4); }
.lc-mapbox { height: 22rem; transition: height .4s; }
@media (min-width: 1024px) { .lc-mapbox { height: 26rem; } .lc-mapbox.is-big { height: 42rem; } }
</style>
