<script setup lang="ts">
const { tr } = useSiteText()
import { ref, computed, onMounted } from 'vue'
import { ArrowDown, ArrowUpRight, Calendar, IdCard, Landmark, ShieldCheck } from 'lucide-vue-next'

defineProps<{ showProducts: boolean; showContact: boolean }>()

// ไอคอนของการ์ดตัวเลข 4 ใบ (เรียงตาม companyFacts)
const kpiIcons = [Calendar, IdCard, Landmark, ShieldCheck]
import { useLocale } from '~/composables/useLocale'
import { defaultHeroText } from '~/shared/siteCover'

const { locale } = useLocale()

// ข้อความหน้าปก: ใช้ที่ผู้ดูแลเผยแพร่ไว้ ถ้าไม่มีใช้ข้อความตั้งต้นของเว็บ (ดีไซน์/ไอคอน/แอนิเมชันไม่เปลี่ยน)
const siteCover = useSiteCover()
const holidayTheme = useSiteHolidayTheme()
const heroCopy = computed(() => {
  const text = siteCover.value?.[locale.value] ?? defaultHeroText(locale.value)
  const base = locale.value === 'en'
    ? { badge: 'IGENCO CO., LTD. | ISO/IEC 29110 Certified' }
    : locale.value === 'zh'
      ? { badge: 'IGENCO CO., LTD. | ISO/IEC 29110 国际标准认证' }
      : { badge: 'IGENCO CO., LTD. | มาตรฐาน ISO/IEC 29110' }
  return { ...base, ...text, statLabels: text.cards.map(card => card.label) }
})

const companyFacts = computed(() => (siteCover.value?.[locale.value] ?? defaultHeroText(locale.value)).cards.map(card => card.value))

// 1. Interactive Radial Spotlight Mask Coordinates
const headlineRef = ref<HTMLElement | null>(null)
const mouseX = ref(150)
const mouseY = ref(50)
const isHovering = ref(false)

// 3. Kinetic Typography 3D Micro-Tilt
const tiltX = ref(0)
const tiltY = ref(0)

let mouseRaf: number | null = null
const onMouseMove = (e: MouseEvent) => {
  if (mouseRaf) return
  mouseRaf = requestAnimationFrame(() => {
    mouseRaf = null
    if (!headlineRef.value) return
    const rect = headlineRef.value.getBoundingClientRect()
    mouseX.value = e.clientX - rect.left
    mouseY.value = e.clientY - rect.top
    isHovering.value = true

    const normX = (mouseX.value / rect.width) * 2 - 1
    const normY = (mouseY.value / rect.height) * 2 - 1
    tiltX.value = normX * 3.5
    tiltY.value = -normY * 3.5
  })
}

const onMouseLeave = () => {
  isHovering.value = false
  tiltX.value = 0
  tiltY.value = 0
}

// 3. Staggered Entrance Animation
const isEntered = ref(false)

onMounted(() => {
  if (import.meta.client) {
    setTimeout(() => {
      isEntered.value = true
    }, 60)

  }
})

// Responsive: แบ่งหัวข้อตามช่องว่าง แล้วห้ามตัดกลางคำ (กันคำไทยอย่าง "ไอเจนโก้" ถูกตัดเป็น "ไอ / เจนโก้" บนจอเล็ก)
const heroWords = (text: string) => String(text || '').split(/\s+/).filter(Boolean)
</script>

<template>
  <section
    id="top"
    class="relative w-full min-h-[90vh] flex flex-col justify-center pt-32 pb-20 overflow-hidden bg-[#03261a] text-white"
    :class="{ 'holiday-grayscale': holidayTheme?.grayscale }"
  >
    <!-- Emerald Data Center Corridor Background (or Holiday Theme Background) -->
    <img
      :src="holidayTheme?.backgroundImage || '/images/hero-datacenter-bg.jpg'"
      alt=""
      aria-hidden="true"
      class="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
    >
    <div
      aria-hidden="true"
      class="absolute inset-0 pointer-events-none"
      :class="holidayTheme && holidayTheme.id !== 'normal' ? 'opacity-80' : 'bg-gradient-to-r from-[#022015]/92 via-[#033222]/75 to-[#022015]/45'"
      :style="holidayTheme && holidayTheme.id !== 'normal' ? { background: holidayTheme.surfaceGradient } : undefined"
    />

    <div class="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16">
      <div
        v-if="holidayTheme && holidayTheme.id !== 'normal' && holidayTheme.bannerText"
        class="mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/25 px-4 py-1.5 text-xs sm:text-sm font-bold text-white backdrop-blur-md"
      >
        <span class="size-2 rounded-full shrink-0" :style="{ backgroundColor: holidayTheme.accentColor }" />
        <span>{{ tr(holidayTheme.bannerText) }}</span>
      </div>
      <!-- Editorial Headline with Spotlight -->
      <div
        ref="headlineRef"
        class="relative z-10 max-w-4xl mb-6 select-none cursor-default group"
        @mousemove="onMouseMove"
        @mouseleave="onMouseLeave"
        :style="{
          transform: `perspective(1000px) rotateX(${tiltY}deg) rotateY(${tiltX}deg)`,
          transition: isHovering ? 'transform 0.12s ease-out' : 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)'
        }"
      >
        <h1 class="font-display font-black tracking-tight leading-[1.18] text-[clamp(2rem,5.2vw,4.5rem)] text-white">
          <span class="block">
            <span
              :class="[
                'block transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)]',
                isEntered ? 'translate-y-0 opacity-100' : 'translate-y-[0.3em] opacity-0'
              ]"
            >
              <span class="hero-title-3d"><template v-for="(word, i) in heroWords(heroCopy.title)" :key="i"><span :class="word.length <= 14 && 'whitespace-nowrap'">{{ tr(word) }}</span>{{ ' ' }}</template></span>
            </span>
          </span>

          <span class="block mt-1">
            <span
              :class="[
                'relative inline-block transition-all duration-1000 delay-150 ease-[cubic-bezier(0.16,1,0.3,1)] text-[clamp(1.7rem,3.6vw,3.15rem)]',
                isEntered ? 'translate-y-0 opacity-100' : 'translate-y-[0.3em] opacity-0'
              ]"
            >
              <span class="hero-tagline-3d text-emerald-300"><template v-for="(word, i) in heroWords(heroCopy.tagline)" :key="i"><span :class="word.length <= 18 && 'whitespace-nowrap'">{{ tr(word) }}</span>{{ ' ' }}</template></span>

              <span
                v-if="isHovering"
                aria-hidden="true"
                class="absolute inset-0 pointer-events-none bg-gradient-to-r from-emerald-200 via-[#00FF88] to-white bg-clip-text text-transparent drop-shadow-[0_0_18px_rgba(0,255,136,0.65)]"
                :style="{
                  maskImage: `radial-gradient(circle 200px at ${mouseX}px ${mouseY}px, black 30%, transparent 100%)`,
                  WebkitMaskImage: `radial-gradient(circle 200px at ${mouseX}px ${mouseY}px, black 30%, transparent 100%)`
                }"
              >
                {{ tr(heroCopy.tagline) }}
              </span>
            </span>
          </span>
        </h1>
      </div>

      <!-- Subtitle -->
      <p
        :class="[
          'text-base sm:text-lg text-emerald-50/95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.55)] max-w-2xl leading-relaxed mb-10 font-normal relative z-10 transition-all duration-1000 delay-300 ease-out',
          isEntered ? 'translate-y-0 opacity-90 filter-none' : 'translate-y-6 opacity-0 blur-sm'
        ]"
      >
        {{ tr(heroCopy.subtitle) }}
      </p>

      <!-- Action Buttons (Same structure) -->
      <div
        :class="[
          'flex flex-wrap items-center gap-4 relative z-10 transition-all duration-1000 delay-400 ease-out',
          isEntered ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
        ]"
      >
        <a
          v-if="showProducts" href="#products"
          class="px-8 py-4 rounded-2xl font-bold text-sm bg-[#00C864] text-[#022C22] hover:bg-[#00FF88] hover:scale-105 active:scale-95 transition-all flex items-center gap-2 shadow-xl"
        >
          <span>{{ tr(heroCopy.ctaProducts) }}</span>
          <ArrowDown class="w-4 h-4" />
        </a>

        <a
          v-if="showContact" href="#contact"
          class="px-8 py-4 rounded-2xl font-semibold text-sm bg-white/10 hover:bg-white/20 text-white border border-white/20 backdrop-blur-md hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
        >
          <ArrowUpRight class="w-4 h-4 text-[#00FF88]" />
          <span>{{ tr(heroCopy.ctaContact) }}</span>
        </a>
      </div>

      <!-- การ์ดตัวเลขบริษัท 4 ใบ (แบบ A: การ์ดกระจกแยก + ไอคอน + เส้นแสงบนหัว) -->
      <div
        :class="[
          'hero-kpi-grid mt-16 relative z-10 transition-all duration-1000 delay-500 ease-out',
          isEntered ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-8 opacity-0 scale-95'
        ]"
      >
        <div v-for="(value, idx) in companyFacts" :key="idx" class="hero-kpi-card">
          <span class="hero-kpi-icon"><component :is="kpiIcons[idx % kpiIcons.length]" class="size-5" /></span>
          <div class="hero-kpi-value font-display">{{ tr(value) }}</div>
          <div class="hero-kpi-label">{{ tr(heroCopy.statLabels[idx]) }}</div>
        </div>
      </div>
    </div>
  </section>
</template>

<style>
.hero-kpi-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1rem; }
.hero-kpi-card { position: relative; min-width: 0; overflow: hidden; border-radius: 1.4rem; border: 1px solid rgb(110 235 176 / .18); padding: 1.4rem 1.4rem 1.3rem;
  background: linear-gradient(160deg, rgb(6 61 41 / .72), rgb(2 24 16 / .72)); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
  box-shadow: 0 20px 40px -24px rgb(0 0 0 / .6), inset 0 1px 0 rgb(255 255 255 / .06); transition: transform .3s, border-color .3s; }
.hero-kpi-card:hover { transform: translateY(-4px); border-color: rgb(0 255 136 / .4); }
.hero-kpi-card::before { content: ""; position: absolute; left: 1.4rem; right: 1.4rem; top: 0; height: 2px; background: linear-gradient(90deg, transparent, #00ff88, transparent); opacity: .8; }
.hero-kpi-card::after { content: ""; position: absolute; right: -30%; top: -60%; width: 70%; height: 140%; background: radial-gradient(closest-side, rgb(0 255 136 / .16), transparent); pointer-events: none; }
.hero-kpi-icon { display: grid; width: 2.6rem; height: 2.6rem; place-items: center; margin-bottom: 1rem; border-radius: .9rem; border: 1px solid rgb(0 255 136 / .3); background: rgb(0 255 136 / .12); color: #6effb6; }
.hero-kpi-value { font-size: clamp(1.3rem, 2.3vw, 2rem); font-weight: 900; line-height: 1.15; letter-spacing: -.02em; color: #fff; overflow-wrap: anywhere; }
.hero-kpi-label { margin-top: .35rem; font-size: .85rem; line-height: 1.45; color: rgb(209 250 229 / .72); }
@media (max-width: 899px) {
  .hero-kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .75rem; }
}
@media (max-width: 767px) {
  .hero-kpi-card { padding: 1.1rem 1rem 1rem; border-radius: 1.2rem; }
  .hero-kpi-icon { width: 2.3rem; height: 2.3rem; margin-bottom: .75rem; }
  .hero-kpi-label { font-size: .78rem; }
}
@media (prefers-reduced-motion: reduce) { .hero-kpi-card { transition: none; } .hero-kpi-card:hover { transform: none; } }
</style>
