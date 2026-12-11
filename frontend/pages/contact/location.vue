<script setup lang="ts">
const { t } = useSiteText()
import { ref, computed } from 'vue'
import AppHeader from '~/components/AppHeader.vue'
import ContactFooter from '~/components/ContactFooter.vue'
import {
  Navigation,
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Copy,
  Check,
  Train,
  Plane,
  Bus,
  Car,
  Compass,
  FileText,
  Map,
  Download,
  ZoomIn,
  X
} from 'lucide-vue-next'
import { useTheme } from '~/composables/useTheme'
import { useStrapiContent } from '~/composables/useStrapiContent'
import { useLiveRefresh } from '~/composables/useLiveRefresh'
import { mergeContactPage, telDigits } from '~/shared/contactPage'
import { mergeLocationPage } from '~/shared/locationPage'

useHead({
  title: 'ตำแหน่งที่ตั้งและแผนที่สำนักงาน (Headquarters Location & Map) - บริษัท ไอเจนโก้ จำกัด (IGENCO)',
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
const { data: fetchedContact, refresh: refreshContact } = await useAsyncData('contact-page-content', getContactPage)
const { data: fetchedLocation, refresh: refreshLocation } = await useAsyncData('location-page-content', () =>
  $fetch<{ data: unknown }>('/api/location-page')
)
const contact = computed(() => fetchedContact.value || mergeContactPage(null))
const locationContent = computed(() => mergeLocationPage(fetchedLocation.value?.data))
useLiveRefresh(async () => {
  await Promise.all([refreshContact(), refreshLocation()])
})
const companyAddress = computed(() => contact.value.address)
// ลิงก์หมุดพิกัดบริษัท ไอเจนโก้ จำกัด บน Google Maps (จากที่ผู้ใช้ระบุ)
const googleMapsPinUrl = computed(() => contact.value.mapUrl)
// ลิงก์นำทางอัตโนมัติจากตำแหน่งปัจจุบันของผู้ใช้มายังบริษัท ไอเจนโก้ จำกัด (Turn-by-Turn Navigation)
const googleMapsDirectionsUrl = computed(() => contact.value.directionsUrl)
const mapImagePath = '/images/contact/igenco-office-map-modern.jpg'
const leftColumnBlocks = computed(() =>
  locationContent.value.blocks.filter((b) => b.id !== 'location-map-image')
)

const copiedAddress = ref(false)
const copiedPhone = ref<string | null>(null)
const activeMapTab = ref<'graphic' | 'google'>('graphic')
const isLightboxOpen = ref(false)

const copyToClipboard = (text: string, type: 'address' | 'phone') => {
  if (import.meta.client) {
    navigator.clipboard.writeText(text)
    if (type === 'address') {
      copiedAddress.value = true
      showToast('คัดลอกที่อยู่บริษัทเรียบร้อยแล้ว')
      setTimeout(() => { copiedAddress.value = false }, 2500)
    } else {
      copiedPhone.value = text
      showToast(`คัดลอกเบอร์โทร ${text} เรียบร้อยแล้ว`)
      setTimeout(() => { copiedPhone.value = null }, 2500)
    }
  }
}

const transitGuides = [
  {
    icon: Train,
    title: 'รถไฟฟ้าสายสีแดง (SRT Red Line)',
    desc: 'ลงสถานีดอนเมือง (Don Mueang Station) ต่อรถสาธารณะตามแนวถนนวิภาวดีรังสิตเพียง 5 นาที'
  },
  {
    icon: Plane,
    title: 'ใกล้สนามบินนานาชาติดอนเมือง',
    desc: 'เดินทางสะดวก อยู่ใกล้ท่าอากาศยานดอนเมือง เหมาะสำหรับการประสานงานและการเดินทางจากต่างจังหวัด'
  },
  {
    icon: Bus,
    title: 'รถโดยสารประจำทาง (ขสมก.)',
    desc: 'สาย 29, 59, 95ก, 504, 510, 555 หรือรถตู้สายรังสิต-จตุจักร วิ่งผ่านหน้าอาคาร'
  },
  {
    icon: Car,
    title: 'รถยนต์ส่วนบุคคล',
    desc: 'เดินทางบนถนนวิภาวดีรังสิต (ฝั่งขาออก มุ่งหน้าดอนเมือง/รังสิต) มีลานจอดรถรองรับผู้มาติดต่อภายในอาคาร'
  }
]

const landmarkSteps = [
  {
    step: '01',
    title: 'เดินทางบนถนนวิภาวดีรังสิต (ขาออก)',
    desc: 'มุ่งหน้าไปทางสนามบินดอนเมือง / รังสิต สังเกตป้ายบอกทางสะพานกลับรถเข้าฐานทัพอากาศ'
  },
  {
    step: '02',
    title: 'ชิดซ้ายขึ้นสะพานกลับรถ',
    desc: 'ชิดซ้ายขึ้นสะพานกลับรถเข้าฐานทัพอากาศ (Air Force Base U-Turn Bridge)'
  },
  {
    step: '03',
    title: 'ผ่านประตูทางเข้าฐานทัพอากาศ / จุดกลับรถ',
    desc: 'เลี้ยวตามแนวเส้นทางลูกศร เข้าสู่แนวกลุ่มอาคารสำนักงาน'
  },
  {
    step: '04',
    title: 'ถึงอาคารจูเคี่ยวเล้ง ชั้น 3',
    desc: 'อาคารเลขที่ 89/35 ชั้น 3 สังเกตป้ายบริษัท ไอเจนโก้ จำกัด มีที่จอดรถสำหรับผู้มาติดต่อ'
  }
]
</script>

<template>
  <div class="min-h-screen bg-[#FBFDFB] dark:bg-[#030906] text-[#0F172A] dark:text-[#F1F5F9] transition-colors selection:bg-[#00C864] selection:text-[#022C22]">
    <AppHeader />

    <main class="pt-28 pb-24 max-w-[1360px] mx-auto px-5 sm:px-10 lg:px-16">
      
      <!-- Breadcrumb Navigation -->
      <nav class="flex items-center gap-2 text-xs font-mono mb-8 opacity-75">
        <NuxtLink to="/" class="hover:text-[#00C864] dark:hover:text-[#00FF88] flex items-center gap-1">
          <ArrowLeft class="w-3.5 h-3.5" />
          <span>หน้าแรก</span>
        </NuxtLink>
        <span>/</span>
        <NuxtLink to="/contact" class="hover:text-[#00C864] dark:hover:text-[#00FF88]">ติดต่อเรา</NuxtLink>
        <span>/</span>
        <span class="text-[#00C864] dark:text-[#00FF88] font-bold">ตำแหน่งที่ตั้งสำนักงาน</span>
      </nav>

      <!-- Page Header -->
      <div class="mb-12">
        <div v-if="locationContent.badge" class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider bg-[#00C864]/10 text-[#00A854] dark:text-[#00FF88] border border-[#00C864]/20 mb-4 font-bold">
          <BrandIcon name="pin" class="w-3.5 h-3.5" />
          <span><FormattedText :text="locationContent.badge" links /></span>
        </div>
        <h1 class="font-display font-extrabold text-3xl sm:text-5xl tracking-tight leading-tight uppercase">
          <FormattedText v-if="locationContent.heading !== undefined" :text="locationContent.heading" links />
          <template v-else>
            <FormattedText :text="locationContent.headingMain" links />
            <span v-if="locationContent.headingHighlight" class="text-[#00C864] dark:text-[#00FF88] ml-2"><FormattedText :text="locationContent.headingHighlight" links /></span>
          </template>
        </h1>
        <p v-if="locationContent.intro" class="text-sm sm:text-base opacity-75 mt-3 max-w-3xl leading-relaxed">
          <FormattedText :text="locationContent.intro" links />
        </p>
      </div>

      <!-- Modern 2-Column Bento Layout -->
      <div class="mb-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <!-- Left Column: Dynamic Location Content (Editable via /admin Block Editor) -->
        <div class="lg:col-span-7 rounded-3xl bg-white dark:bg-[#071c14] border border-slate-200/90 dark:border-white/10 p-6 sm:p-10 shadow-sm">
          <NewsBlockArticle :blocks="leftColumnBlocks" />
        </div>

        <!-- Right Sticky Sidebar: Modern 3D Map + Quick Actions + Transit -->
        <aside class="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
          <!-- Interactive Map Preview Card -->
          <div class="rounded-3xl bg-white dark:bg-[#071c14] border border-slate-200/90 dark:border-white/10 p-5 sm:p-6 shadow-sm space-y-4">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2.5">
                <span class="w-8 h-8 rounded-xl bg-[#00C864]/15 text-[#00A854] dark:text-[#00FF88] flex items-center justify-center shrink-0">
                  <Map class="w-4 h-4" />
                </span>
                <div>
                  <h2 class="text-sm font-extrabold text-[#022C22] dark:text-white">แผนที่สำนักงานใหญ่</h2>
                  <p class="text-[11px] opacity-60">อาคารจูเคี่ยวเล้ง ชั้น 3 · ดอนเมือง</p>
                </div>
              </div>

              <div class="inline-flex rounded-xl bg-slate-100 dark:bg-white/5 p-1 text-[11px] font-bold shrink-0">
                <button
                  type="button"
                  :class="[
                    'px-2.5 py-1 rounded-lg transition-colors cursor-pointer',
                    activeMapTab === 'graphic'
                      ? 'bg-white dark:bg-[#00C864] text-[#022C22] shadow-sm'
                      : 'opacity-70 hover:opacity-100'
                  ]"
                  @click="activeMapTab = 'graphic'"
                >
                  แผนที่ 3D
                </button>
                <button
                  type="button"
                  :class="[
                    'px-2.5 py-1 rounded-lg transition-colors cursor-pointer',
                    activeMapTab === 'google'
                      ? 'bg-white dark:bg-[#00C864] text-[#022C22] shadow-sm'
                      : 'opacity-70 hover:opacity-100'
                  ]"
                  @click="activeMapTab = 'google'"
                >
                  Google Maps
                </button>
              </div>
            </div>

            <div v-if="activeMapTab === 'graphic'" class="group relative rounded-2xl overflow-hidden border border-slate-200/80 dark:border-white/10 bg-[#F4F9F6] dark:bg-[#04120c]">
              <img
                :src="mapImagePath"
                alt="แผนที่เส้นทาง 3D บริษัท ไอเจนโก้ จำกัด"
                class="w-full aspect-video object-cover transition-transform duration-300 group-hover:scale-[1.02] cursor-pointer"
                @click="isLightboxOpen = true"
              />
              <div class="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/65 via-black/25 to-transparent flex items-center justify-between gap-2">
                <span class="text-[11px] font-medium text-white/95">คลิกเพื่อขยายแผนที่</span>
                <div class="flex items-center gap-1.5">
                  <button
                    type="button"
                    class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/95 text-[#022C22] hover:bg-[#00C864] hover:text-white text-[11px] font-bold transition-colors cursor-pointer"
                    @click="isLightboxOpen = true"
                  >
                    <ZoomIn class="w-3.5 h-3.5" />
                    <span>ขยาย</span>
                  </button>
                  <a
                    :href="mapImagePath"
                    download="igenco-office-map-modern.jpg"
                    class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/95 text-[#022C22] hover:bg-[#00C864] hover:text-white text-[11px] font-bold transition-colors"
                    title="ดาวน์โหลดแผนที่"
                  >
                    <Download class="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>

            <div v-else class="rounded-2xl border border-[#00C864]/25 bg-gradient-to-br from-[#022C22] to-[#063829] text-white p-5 space-y-4">
              <div class="space-y-1">
                <span class="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#00FF88]">
                  <Compass class="w-3.5 h-3.5" />
                  <span>GPS Navigation</span>
                </span>
                <h3 class="text-base font-extrabold">บริษัท ไอเจนโก้ จำกัด (IGENCO)</h3>
                <p class="text-xs text-white/75 leading-relaxed">{{ companyAddress }}</p>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <a
                  :href="googleMapsDirectionsUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#00C864] hover:bg-[#00e070] text-[#022C22] font-extrabold text-xs transition-colors"
                >
                  <Navigation class="w-3.5 h-3.5" />
                  <span>เริ่มนำทางเลย</span>
                </a>
                <a
                  :href="googleMapsPinUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition-colors"
                >
                  <ExternalLink class="w-3.5 h-3.5" />
                  <span>ดูหมุดบนแผนที่</span>
                </a>
              </div>
            </div>
          </div>

          <!-- Quick Address & Contact Actions Card -->
          <div class="rounded-3xl bg-white dark:bg-[#071c14] border border-slate-200/90 dark:border-white/10 p-5 sm:p-6 shadow-sm space-y-4">
            <div class="flex items-center justify-between gap-2">
              <h2 class="text-sm font-extrabold text-[#022C22] dark:text-white">ข้อมูลติดต่อด่วน</h2>
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#00C864]/15 text-[#00A854] dark:text-[#00FF88]">
                จ.–ศ. 08:30–17:30 น.
              </span>
            </div>

            <div class="rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200/70 dark:border-white/10 p-3.5 space-y-2">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[11px] font-bold opacity-60">ที่อยู่สำนักงานใหญ่</span>
                <button
                  type="button"
                  class="inline-flex items-center gap-1 text-[11px] font-bold text-[#00A854] dark:text-[#00FF88] hover:underline cursor-pointer"
                  @click="copyToClipboard(companyAddress, 'address')"
                >
                  <Check v-if="copiedAddress" class="w-3.5 h-3.5" />
                  <Copy v-else class="w-3.5 h-3.5" />
                  <span>{{ copiedAddress ? 'คัดลอกแล้ว' : 'คัดลอกที่อยู่' }}</span>
                </button>
              </div>
              <p class="text-xs leading-relaxed font-medium">{{ companyAddress }}</p>
            </div>

            <div class="grid grid-cols-2 gap-2">
              <a
                :href="`tel:${telDigits('0-2523-3559')}`"
                class="rounded-xl border border-slate-200/80 dark:border-white/10 px-3 py-2.5 hover:border-[#00C864]/50 transition-colors"
              >
                <div class="text-[10px] opacity-60">สำนักงานใหญ่</div>
                <div class="text-xs font-extrabold text-[#00A854] dark:text-[#00FF88]">0-2523-3559</div>
              </a>
              <a
                :href="`tel:${telDigits('063-525-4850')}`"
                class="rounded-xl border border-slate-200/80 dark:border-white/10 px-3 py-2.5 hover:border-[#00C864]/50 transition-colors"
              >
                <div class="text-[10px] opacity-60">ฝ่ายขาย</div>
                <div class="text-xs font-extrabold text-[#00A854] dark:text-[#00FF88]">063-525-4850</div>
              </a>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <a
                :href="googleMapsDirectionsUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#00C864] hover:bg-[#00b057] text-[#022C22] font-extrabold text-xs transition-colors shadow-sm"
              >
                <Navigation class="w-3.5 h-3.5" />
                <span>นำทาง Google Maps</span>
              </a>
              <NuxtLink
                to="/contact"
                class="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/15 hover:bg-slate-50 dark:hover:bg-white/5 font-bold text-xs transition-colors"
              >
                <span>ติดต่อ / นัดหมาย</span>
                <ArrowRight class="w-3.5 h-3.5" />
              </NuxtLink>
            </div>
          </div>

          <!-- Transit Highlights Grid -->
          <div class="rounded-3xl bg-white dark:bg-[#071c14] border border-slate-200/90 dark:border-white/10 p-5 sm:p-6 shadow-sm space-y-3">
            <h2 class="text-sm font-extrabold text-[#022C22] dark:text-white">สรุปการเดินทาง</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div
                v-for="guide in transitGuides"
                :key="guide.title"
                class="rounded-2xl bg-slate-50/90 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 p-3 space-y-1"
              >
                <div class="flex items-center gap-1.5 text-xs font-bold text-[#00A854] dark:text-[#00FF88]">
                  <component :is="guide.icon" class="w-3.5 h-3.5 shrink-0" />
                  <span class="truncate">{{ guide.title }}</span>
                </div>
                <p class="text-[11px] opacity-75 leading-relaxed line-clamp-3">{{ guide.desc }}</p>
              </div>
            </div>
          </div>
        </aside>
      </div>

    </main>

    <!-- Lightbox Modal for Fullscreen Graphic Map -->
    <div
      v-if="isLightboxOpen"
      class="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8 animate-in fade-in duration-200"
      @click="isLightboxOpen = false"
    >
      <div
        class="relative max-w-5xl w-full max-h-[92vh] bg-white rounded-3xl overflow-hidden shadow-2xl p-4 sm:p-6 flex flex-col"
        @click.stop
      >
        <!-- Modal Top Bar -->
        <div class="flex items-center justify-between pb-4 border-b border-gray-200 text-[#022C22]">
          <div class="flex items-center gap-2.5">
            <Map class="w-5 h-5 text-[#00C864]" />
            <h3 class="font-bold text-sm sm:text-base">แผนที่เส้นทาง บริษัท ไอเจนโก้ จำกัด (อาคารจูเคี่ยวเล้ง ดอนเมือง)</h3>
          </div>
          <div class="flex items-center gap-2">
            <a
              :href="mapImagePath"
              download="igenco-office-map-modern.jpg"
              class="px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-[#00C864] hover:text-white text-xs font-bold transition-all flex items-center gap-1.5 text-gray-800"
            >
              <Download class="w-3.5 h-3.5" />
              <span>ดาวน์โหลด</span>
            </a>
            <button
              type="button"
              class="p-2 rounded-xl bg-gray-100 hover:bg-red-50 text-gray-600 hover:text-red-500 transition-colors"
              aria-label="Close Modal"
              @click="isLightboxOpen = false"
            >
              <X class="w-5 h-5" />
            </button>
          </div>
        </div>

        <!-- Modal Image -->
        <div class="flex-1 overflow-auto flex items-center justify-center py-4 bg-gray-50 rounded-2xl my-2">
          <img
            :src="mapImagePath"
            alt="แผนที่เส้นทาง บริษัท ไอเจนโก้ จำกัด"
            class="max-w-full max-h-[75vh] object-contain rounded-xl shadow-sm"
          />
        </div>

        <!-- Modal Footer -->
        <div class="pt-3 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-gray-500 gap-2">
          <span>เลขที่ 89/35 อาคารจูเคี่ยวเล้ง ชั้น 3 ถนนวิภาวดีรังสิต แขวงสนามบิน เขตดอนเมือง กทม. โทร 063-525-4850</span>
          <button
            type="button"
            class="px-4 py-1.5 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold self-end sm:self-auto transition-colors"
            @click="isLightboxOpen = false"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>

    <ContactFooter />
  </div>
</template>
