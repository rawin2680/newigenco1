<script setup lang="ts">
const { t } = useSiteText()
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { clientLogos } from '~/shared/clientLogos'

type LogoItem = {
  id: string
  name: string
  image: string
}

const logoPool: LogoItem[] = clientLogos
// ตัวเลขนับจากรายชื่อจริง: เพิ่มลูกค้าใน shared/clientLogos.ts แล้วเลขเพิ่มเอง
const clientCount = computed(() => logoPool.length)

// แบบโมเสก: 10 ช่อง (ช่อง 0 และ 5 เป็นช่องใหญ่ มีชื่อองค์กร)
const SLOT_COUNT = Math.min(10, logoPool.length)
const BIG_SLOTS = [0, 5]
const slots = ref<LogoItem[]>(logoPool.slice(0, SLOT_COUNT))
const slotKeys = ref<number[]>(Array.from({ length: SLOT_COUNT }, () => 0))

// สลับทีละช่องเป็นโลโก้ถัดไปในคิว วนจนครบทุกองค์กร (ไม่ซ้ำกับที่โชว์อยู่)
let nextIndex = SLOT_COUNT % Math.max(1, logoPool.length)
const SWAP_ORDER = [3, 7, 0, 9, 2, 6, 5, 1, 8, 4].filter(i => i < SLOT_COUNT)
let orderPos = 0
let swapTimer: ReturnType<typeof setInterval> | null = null
const isPaused = ref(false)

const swapOne = () => {
  if (isPaused.value || logoPool.length <= SLOT_COUNT) return
  const slot = SWAP_ORDER[orderPos % SWAP_ORDER.length]
  orderPos += 1
  const shown = new Set(slots.value.map(item => item.id))
  for (let tries = 0; tries < logoPool.length; tries++) {
    const candidate = logoPool[nextIndex]
    nextIndex = (nextIndex + 1) % logoPool.length
    if (!shown.has(candidate.id)) {
      slots.value[slot] = candidate
      slotKeys.value[slot] += 1
      break
    }
  }
}

onMounted(() => {
  // Preload all logos so swaps never flash blank while decoding
  for (const item of logoPool) {
    const img = new Image()
    img.src = item.image
  }
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  swapTimer = setInterval(swapOne, 2800)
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
      <div class="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-10">
        <SectionHeading unified on-dark align="center" :eyebrow="t('ourClients')" :title-prefix="t('trustedBy')" title-highlight="IGENCO" />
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

    <!-- โมเสกโลโก้ลูกค้า (แบบ O): ช่องใหญ่ 2 + ช่องเล็ก 8 + การ์ดตัวเลข สลับโลโก้ทีละช่อง -->
    <div class="relative z-20 max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 -mt-20 sm:-mt-24 pb-16 sm:pb-20">
      <div class="kb-mosaic" @mouseenter="isPaused = true" @mouseleave="isPaused = false">
        <template v-for="(item, idx) in slots" :key="idx">
          <div class="kb-tile" :class="{ 'kb-tile--big': BIG_SLOTS.includes(idx) }" :title="item.name">
            <Transition name="blur-focus">
              <div :key="`${item.id}-${slotKeys[idx]}`" class="kb-tile-inner">
                <div class="kb-logo"><img :src="item.image" :alt="item.name" draggable="false"></div>
                <span v-if="BIG_SLOTS.includes(idx)" class="kb-name">{{ item.name }}</span>
              </div>
            </Transition>
          </div>
          <div v-if="idx === 7" class="kb-stat">
            <b>{{ clientCount }}+</b>
            <span>{{ t('hlClientsText') }}</span>
          </div>
        </template>
      </div>
    </div>
  </section>
</template>

<style scoped>
.kb-mosaic { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); grid-auto-rows: 7.5rem; grid-auto-flow: dense; gap: .9rem; }
.kb-tile { position: relative; min-width: 0; overflow: hidden; border-radius: 1.25rem; border: 1px solid #e2e8f0; background: #fff; box-shadow: 0 10px 26px rgb(15 23 42 / .07); transition: transform .3s, box-shadow .3s, border-color .3s; }
.kb-tile:hover { transform: translateY(-4px); border-color: #6eebb0; box-shadow: 0 18px 36px -14px rgb(0 168 84 / .45); }
.kb-tile--big { grid-column: span 2; grid-row: span 2; }
.kb-tile-inner { display: flex; height: 100%; flex-direction: column; align-items: center; justify-content: center; gap: .6rem; padding: .9rem; }
.kb-logo { display: flex; width: 100%; height: 4.6rem; align-items: center; justify-content: center; }
.kb-tile--big .kb-logo { height: 10rem; }
.kb-logo img { display: block; max-width: 100%; max-height: 100%; width: auto; object-fit: contain; user-select: none; }
.kb-name { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: .85rem; font-weight: 700; color: #2f5546; }
.kb-stat { grid-column: span 2; display: flex; align-items: center; gap: 1rem; min-width: 0; border-radius: 1.25rem; padding: 0 1.5rem; color: #ecfdf4; border: 1px solid rgb(110 235 176 / .28);
  background: radial-gradient(70% 110% at 105% -5%, rgb(0 230 118 / .85), transparent 58%), linear-gradient(160deg, #03261b, #063d29); box-shadow: 0 20px 40px -22px rgb(0 60 35 / .7); }
.kb-stat b { flex: none; font-size: 3rem; font-weight: 900; line-height: 1; background: linear-gradient(180deg, #fff, #6eebb0); -webkit-background-clip: text; background-clip: text; color: transparent; filter: drop-shadow(0 0 14px rgb(0 200 100 / .45)); }
.kb-stat span { font-size: .85rem; line-height: 1.45; color: rgb(232 245 238 / .8); }
:root.dark .kb-tile { border-color: rgb(110 235 176 / .18); box-shadow: none; }
@media (max-width: 1023px) {
  .kb-mosaic { grid-template-columns: repeat(4, minmax(0, 1fr)); grid-auto-rows: 6.5rem; }
  .kb-tile--big .kb-logo { height: 8rem; }
  .kb-stat { grid-column: 1 / -1; }
}
@media (max-width: 639px) {
  .kb-mosaic { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: 5.75rem; gap: .65rem; }
  .kb-tile--big .kb-logo { height: 7rem; }
  .kb-logo { height: 3.6rem; }
  .kb-stat { padding: 0 1.1rem; }
  .kb-stat b { font-size: 2.3rem; }
  .kb-stat span { font-size: .78rem; }
}
@media (prefers-reduced-motion: reduce) { .kb-tile { transition: none; } .kb-tile:hover { transform: none; } }

/* Smooth Overlap Crossfade Transition (no blank flash) */
.blur-focus-enter-active {
  transition:
    opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.65s cubic-bezier(0.22, 1, 0.36, 1),
    filter 0.65s cubic-bezier(0.22, 1, 0.36, 1);
}

.blur-focus-leave-active {
  position: absolute;
  inset: 0;
  transition:
    opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.55s cubic-bezier(0.22, 1, 0.36, 1),
    filter 0.55s cubic-bezier(0.22, 1, 0.36, 1);
}

.blur-focus-enter-from {
  opacity: 0;
  transform: scale(0.96);
  filter: blur(4px);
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
  transform: scale(0.96);
  filter: blur(4px);
}
</style>
