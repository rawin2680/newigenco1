<script setup lang="ts">
const { t } = useSiteText()
import { ref, onMounted, onUnmounted } from 'vue'
import { Handshake } from 'lucide-vue-next'

type LogoItem = {
  id: string
  name: string
  image: string
}

const logoPool: LogoItem[] = [
  { id: 'tat', name: 'การท่องเที่ยวแห่งประเทศไทย (ททท.)', image: '/images/clients/tat.png' },
  { id: 'tceb', name: 'TCEB', image: '/images/clients/tceb.png' },
  { id: 'sju', name: 'มหาวิทยาลัยเซนต์จอห์น', image: '/images/clients/sju.png' },
  { id: 'pcru', name: 'มหาวิทยาลัยราชภัฏเพชรบูรณ์', image: '/images/clients/pcru.png' },
  { id: 'guts', name: 'GUTS Security', image: '/images/clients/guts.png' },
  { id: 'ktbgs', name: 'KTBGS', image: '/images/clients/ktbgs.png' },
  { id: 'thairung', name: 'Thairung Group', image: '/images/clients/thairung.png' },
  { id: 'anutint', name: 'Anutint', image: '/images/clients/anutint.png' },
  { id: 'fj', name: 'FootJoy (FJ)', image: '/images/clients/fj.png' },
  { id: 'chiangmai-nightsafari', name: 'เชียงใหม่ไนท์ซาฟารี', image: '/images/clients/chiangmai-nightsafari.jpg' },
  { id: 'tla', name: 'สมาคมห้องสมุดแห่งประเทศไทยฯ', image: '/images/clients/tla.png' },
  { id: 'tsccm', name: 'สมาคมเวชบำบัดวิกฤตแห่งประเทศไทย', image: '/images/clients/tsccm.png' },
  { id: 'tsmfm', name: 'สมาคมเวชศาสตร์มารดาและทารกในครรภ์(ไทย)', image: '/images/clients/tsmfm.jpg' },
  { id: 'tpna', name: 'สมาคมพยาบาลห้องผ่าตัดแห่งประเทศไทย', image: '/images/clients/tpna.png' },
  { id: 'pmat', name: 'สมาคมการจัดการงานบุคคลแห่งประเทศไทย (PMAT)', image: '/images/clients/pmat.png' },
  { id: 'onep', name: 'สำนักงานนโยบายและแผนทรัพยากรธรรมชาติและสิ่งแวดล้อม', image: '/images/clients/onep.png' },
  { id: 'ieat', name: 'การนิคมอุตสาหกรรมแห่งประเทศไทย', image: '/images/clients/ieat.png' },
  { id: 'rtarf', name: 'กองทัพไทย', image: '/images/clients/rtarf.png' },
  { id: 'sat', name: 'การกีฬาแห่งประเทศไทย (กกท.)', image: '/images/clients/sat.png' },
  { id: 'flame', name: 'Partner Logo', image: '/images/clients/flame.png' },
  { id: 'mcru', name: 'มหาวิทยาลัยราชภัฏหมู่บ้านจอมบึง', image: '/images/clients/mcru.png' },
  { id: 'navy', name: 'กองทัพเรือ', image: '/images/clients/navy.png' },
  { id: 'ttt', name: 'TT&T Public Company Limited', image: '/images/clients/ttt.png' },
  { id: 'dpa', name: 'สถาบันคุ้มครองเงินฝาก (สคฝ.)', image: '/images/clients/dpa.png' },
  { id: 'prowaste', name: 'PROWASTE', image: '/images/clients/prowaste.png' },
  { id: 'business-coach', name: 'Business Coach & Consulting', image: '/images/clients/business-coach.png' }
]

const SLOT_COUNT = 5
const batchOffset = ref(0)
const batchCounter = ref(0)
const slots = ref<LogoItem[]>(logoPool.slice(0, SLOT_COUNT))

let swapTimer: ReturnType<typeof setInterval> | null = null

const advanceBatch = () => {
  batchOffset.value = (batchOffset.value + SLOT_COUNT) % logoPool.length
  const nextSlots: LogoItem[] = []
  for (let i = 0; i < SLOT_COUNT; i++) {
    nextSlots.push(logoPool[(batchOffset.value + i) % logoPool.length])
  }
  slots.value = nextSlots
  batchCounter.value += 1
}

onMounted(() => {
  swapTimer = setInterval(advanceBatch, 3500)
})

onUnmounted(() => {
  if (swapTimer) clearInterval(swapTimer)
})
</script>

<template>
  <section id="clients" class="relative z-20 overflow-hidden reveal-init scroll-mt-24 bg-[#F8FAFC] dark:bg-[#020c08]">
    <!-- Top Dark Emerald Banner with Flowing Wave -->
    <div class="relative bg-gradient-to-br from-[#022C22] via-[#044736] to-[#021e17] pt-16 sm:pt-20 pb-28 sm:pb-32 overflow-hidden">
      <!-- Subtle Emerald Spotlights & Dot Texture -->
      <div aria-hidden="true" class="pointer-events-none absolute inset-0 overflow-hidden">
        <div class="absolute -top-24 left-1/4 w-[480px] h-[300px] rounded-full bg-[#00C864]/20 blur-[110px]" />
        <div class="absolute top-0 right-[-80px] w-[420px] h-[280px] rounded-full bg-[#00FF88]/15 blur-[100px]" />
        <svg class="absolute inset-0 w-full h-full opacity-20" viewBox="0 0 1440 320" fill="none" preserveAspectRatio="none">
          <path d="M-40 220 C 320 120, 640 280, 1020 170 C 1220 110, 1360 150, 1480 120" stroke="#00FF88" stroke-opacity="0.45" stroke-width="1.5" />
          <path d="M-40 250 C 360 150, 720 300, 1100 190 C 1280 135, 1380 170, 1480 145" stroke="#00C864" stroke-opacity="0.3" stroke-width="1" />
        </svg>
      </div>

      <!-- Heading -->
      <div class="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-10 text-center space-y-4">
        <div class="inline-flex items-center justify-center gap-3 text-xs font-mono uppercase tracking-[0.22em] text-emerald-200/90">
          <span class="w-8 h-px bg-[#00C864]/60" />
          <Handshake class="w-4 h-4 text-[#00FF88]" />
          <span>{{ t('ourClients') }}</span>
          <span class="w-8 h-px bg-[#00C864]/60" />
        </div>

        <h2 class="font-display font-black tracking-tight text-2xl sm:text-4xl lg:text-[2.6rem] text-white leading-snug">
          {{ t('trustedBy') }}
          <span class="text-[#00C864] dark:text-[#00FF88]">IGENCO</span>
        </h2>

        <div class="flex justify-center pt-1">
          <span class="w-16 h-1 rounded-full bg-gradient-to-r from-[#00C864] to-[#00FF88] shadow-[0_0_14px_rgba(0,255,136,0.5)]" />
        </div>
      </div>

      <!-- Bottom Curved Wave Transition -->
      <svg
        aria-hidden="true"
        class="pointer-events-none absolute bottom-0 inset-x-0 w-full h-14 sm:h-20 text-[#F8FAFC] dark:text-[#020c08]"
        viewBox="0 0 1440 100"
        fill="currentColor"
        preserveAspectRatio="none"
      >
        <path d="M0,45 C360,105 1080,-15 1440,55 L1440,100 L0,100 Z" />
      </svg>
    </div>

    <!-- Floating Frosted Showcase Tray Straddling the Wave -->
    <div class="relative z-20 max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 -mt-20 sm:-mt-24 pb-16 sm:pb-20">
      <div class="rounded-3xl bg-white/85 dark:bg-[#0a1914]/90 backdrop-blur-xl border border-[#00C864]/30 dark:border-[#00FF88]/25 shadow-[0_20px_50px_rgba(0,168,84,0.14)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.55)] p-4 sm:p-6">
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 items-center justify-items-center gap-4 sm:gap-5">
          <div
            v-for="(item, idx) in slots"
            :key="idx"
            class="relative w-full h-32 sm:h-36 lg:h-40 rounded-2xl bg-white border border-slate-100 shadow-[0_4px_16px_rgba(15,23,42,0.05)] p-4 flex items-center justify-center overflow-hidden"
          >
            <Transition name="blur-focus" mode="out-in">
              <img
                :key="`${item.id}-${batchCounter}`"
                :src="item.image"
                :alt="item.name"
                :title="item.name"
                class="max-h-24 sm:max-h-28 lg:max-h-32 max-w-full w-auto object-contain select-none transition-transform duration-300 hover:scale-105"
                loading="lazy"
              />
            </Transition>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* Blur-to-Focus Crossfade Transition */
.blur-focus-enter-active {
  transition:
    opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.65s cubic-bezier(0.22, 1, 0.36, 1),
    filter 0.65s cubic-bezier(0.22, 1, 0.36, 1);
}

.blur-focus-leave-active {
  transition:
    opacity 0.45s ease-in,
    transform 0.45s ease-in,
    filter 0.45s ease-in;
}

.blur-focus-enter-from {
  opacity: 0;
  transform: scale(0.92);
  filter: blur(8px);
}

.blur-focus-enter-to {
  opacity: 1;
  transform: scale(1);
  filter: blur(0px);
}

.blur-focus-leave-from {
  opacity: 1;
  transform: scale(1);
  filter: blur(0px);
}

.blur-focus-leave-to {
  opacity: 0;
  transform: scale(0.94);
  filter: blur(8px);
}
</style>
