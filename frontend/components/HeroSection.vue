<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ArrowDown, ArrowUpRight } from 'lucide-vue-next'
import { useLocale } from '~/composables/useLocale'

const { locale } = useLocale()

const heroCopy = computed(() => {
  if (locale.value === 'en') {
    return {
      badge: 'IGENCO CO., LTD. | ISO/IEC 29110 Certified',
      title: 'IGENCO Co., Ltd.',
      tagline: 'Digital Technology for Modern Enterprises',
      subtitle: 'Developing and delivering enterprise software and digital solutions to support management and elevate organizational efficiency.',
      ctaProducts: 'Explore Solutions',
      ctaContact: 'Free Consultation',
      statLabels: ['Free Consultation', 'Products & Solutions', 'System Reliability', 'Support & Service']
    }
  }
  if (locale.value === 'zh') {
    return {
      badge: 'IGENCO CO., LTD. | ISO/IEC 29110 国际标准认证',
      title: 'IGENCO 有限公司',
      tagline: '面向现代企业的数字科技',
      subtitle: '开发并提供企业级软件与数字化解决方案，助力管理决策并全面提升组织工作效率。',
      ctaProducts: '浏览产品与服务',
      ctaContact: '免费咨询',
      statLabels: ['免费技术咨询', '产品与解决方案', '系统稳定性', '全天候支持']
    }
  }
  return {
    badge: 'IGENCO CO., LTD. | มาตรฐาน ISO/IEC 29110',
    title: 'บริษัท ไอเจนโก้ จำกัด',
    tagline: 'เทคโนโลยีดิจิทัล เพื่อองค์กรยุคใหม่',
    subtitle: 'พัฒนาและให้บริการซอฟต์แวร์และโซลูชันดิจิทัล เพื่อสนับสนุนการบริหารจัดการและยกระดับประสิทธิภาพการทำงานขององค์กร',
    ctaProducts: 'เลือกชมสินค้าและบริการ',
    ctaContact: 'ติดต่อขอคำปรึกษา',
    statLabels: ['บริการให้คำปรึกษาฟรี', 'ผลิตภัณฑ์และโซลูชัน', 'ความเสถียรของระบบ', 'รับเรื่องและประสานงาน']
  }
})

const stats = ref([
  { val: 0, target: 100, suffix: '%', label: 'บริการให้คำปรึกษาฟรี' },
  { val: 0, target: 50, suffix: '+', label: 'ผลิตภัณฑ์และโซลูชัน' },
  { val: 0, target: 99, suffix: '.9%', label: 'ความเสถียรของระบบ' },
  { val: 0, target: 24, suffix: '/7', label: 'รับเรื่องและประสานงาน' }
])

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

    // KPI Numbers count-up
    stats.value.forEach((s) => {
      let current = 0
      const step = Math.max(1, Math.floor(s.target / 30))
      const timer = setInterval(() => {
        current += step
        if (current >= s.target) {
          s.val = s.target
          clearInterval(timer)
        } else {
          s.val = current
        }
      }, 35)
    })
  }
})
</script>

<template>
  <section id="top" class="relative w-full min-h-[90vh] flex flex-col justify-center pt-32 pb-20 overflow-hidden bg-[#03261a] text-white">
    <!-- Emerald Data Center Corridor Background -->
    <img
      src="/images/hero-datacenter-bg.jpg"
      alt=""
      aria-hidden="true"
      class="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
    >
    <div
      aria-hidden="true"
      class="absolute inset-0 bg-gradient-to-r from-[#022015]/88 via-[#033222]/65 to-[#022015]/40 pointer-events-none"
    />

    <div class="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16">
      <!-- Top Interactive Kinetic Pill Badge -->
      <div
        :class="[
          'inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#063827]/75 backdrop-blur-md border border-emerald-400/30 text-xs font-semibold mb-6 w-fit shadow-md hover:scale-105 transition-all duration-700 ease-out cursor-default',
          isEntered ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
        ]"
      >
        <span class="w-2.5 h-2.5 rounded-full bg-[#00FF88] animate-ping" />
        <span class="text-emerald-100 font-mono tracking-wider">
          {{ heroCopy.badge }}
        </span>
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
        <h1 class="font-display font-black tracking-tight leading-[1.18] text-[clamp(2.3rem,5.2vw,4.5rem)] text-white">
          <span class="block">
            <span
              :class="[
                'block transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)]',
                isEntered ? 'translate-y-0 opacity-100' : 'translate-y-[0.3em] opacity-0'
              ]"
            >
              {{ heroCopy.title }}
            </span>
          </span>

          <span class="block mt-1">
            <span
              :class="[
                'relative inline-block transition-all duration-1000 delay-150 ease-[cubic-bezier(0.16,1,0.3,1)] text-[clamp(1.7rem,3.6vw,3.15rem)]',
                isEntered ? 'translate-y-0 opacity-100' : 'translate-y-[0.3em] opacity-0'
              ]"
            >
              <span class="text-emerald-300">
                {{ heroCopy.tagline }}
              </span>

              <span
                v-if="isHovering"
                aria-hidden="true"
                class="absolute inset-0 pointer-events-none bg-gradient-to-r from-emerald-200 via-[#00FF88] to-white bg-clip-text text-transparent drop-shadow-[0_0_18px_rgba(0,255,136,0.65)]"
                :style="{
                  maskImage: `radial-gradient(circle 200px at ${mouseX}px ${mouseY}px, black 30%, transparent 100%)`,
                  WebkitMaskImage: `radial-gradient(circle 200px at ${mouseX}px ${mouseY}px, black 30%, transparent 100%)`
                }"
              >
                {{ heroCopy.tagline }}
              </span>
            </span>
          </span>
        </h1>
      </div>

      <!-- Subtitle -->
      <p
        :class="[
          'text-base sm:text-lg text-emerald-50/85 max-w-2xl leading-relaxed mb-10 font-normal relative z-10 transition-all duration-1000 delay-300 ease-out',
          isEntered ? 'translate-y-0 opacity-90 filter-none' : 'translate-y-6 opacity-0 blur-sm'
        ]"
      >
        {{ heroCopy.subtitle }}
      </p>

      <!-- Action Buttons (Same structure) -->
      <div
        :class="[
          'flex flex-wrap items-center gap-4 relative z-10 transition-all duration-1000 delay-400 ease-out',
          isEntered ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
        ]"
      >
        <a
          href="#products"
          class="px-8 py-4 rounded-2xl font-bold text-sm bg-[#00C864] text-[#022C22] hover:bg-[#00FF88] hover:scale-105 active:scale-95 transition-all flex items-center gap-2 shadow-xl"
        >
          <span>{{ heroCopy.ctaProducts }}</span>
          <ArrowDown class="w-4 h-4" />
        </a>

        <a
          href="#contact"
          class="px-8 py-4 rounded-2xl font-semibold text-sm bg-white/10 hover:bg-white/20 text-white border border-white/20 backdrop-blur-md hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
        >
          <ArrowUpRight class="w-4 h-4 text-[#00FF88]" />
          <span>{{ heroCopy.ctaContact }}</span>
        </a>
      </div>

      <!-- Animated Smooth KPI Numbers Bar (Same 4-column structure) -->
      <div
        :class="[
          'bg-[#042b1c]/70 backdrop-blur-md border border-emerald-400/20 rounded-3xl p-6 sm:p-8 mt-16 grid grid-cols-2 sm:grid-cols-4 gap-6 relative z-10 hover-lift transition-all duration-1000 delay-500 ease-out shadow-xl',
          isEntered ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-8 opacity-0 scale-95'
        ]"
      >
        <div v-for="(st, idx) in stats" :key="st.label" class="space-y-1">
          <div class="text-3xl sm:text-4xl font-display font-extrabold text-[#00FF88] tracking-tight">
            {{ st.val }}{{ st.suffix }}
          </div>
          <div class="text-xs sm:text-sm text-emerald-100/75 font-medium">
            {{ heroCopy.statLabels[idx] || st.label }}
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
