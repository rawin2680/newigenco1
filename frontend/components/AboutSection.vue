<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  ArrowRight,
  Play,
  Calendar,
  Users,
  Award,
  Building2,
  ShieldCheck,
  X,
  CheckCircle2
} from 'lucide-vue-next'

const sectionRef = ref<HTMLElement | null>(null)
const yearsCount = ref(14)
const projectsCount = ref(100)
const isVideoModalOpen = ref(false)

let gsapCtx: gsap.Context | null = null

onMounted(() => {
  if (!import.meta.client || !sectionRef.value) return
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reducedMotion) return

  gsap.registerPlugin(ScrollTrigger)
  gsapCtx = gsap.context(() => {
    const yearsObj = { val: 0 }
    const projectsObj = { val: 0 }

    gsap.to(yearsObj, {
      val: 14,
      duration: 1.2,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: sectionRef.value,
        start: 'top 80%',
        once: true
      },
      onUpdate: () => {
        yearsCount.value = Math.round(yearsObj.val)
      }
    })

    gsap.to(projectsObj, {
      val: 100,
      duration: 1.4,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: sectionRef.value,
        start: 'top 80%',
        once: true
      },
      onUpdate: () => {
        projectsCount.value = Math.round(projectsObj.val)
      }
    })

    gsap.from('.about-stat-card', {
      y: 24,
      opacity: 0,
      duration: 0.65,
      stagger: 0.08,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: '.about-stats-grid',
        start: 'top 88%',
        once: true
      }
    })
  }, sectionRef.value)
})

onBeforeUnmount(() => {
  gsapCtx?.revert()
})
</script>

<template>
  <section
    id="about"
    ref="sectionRef"
    class="scroll-mt-20 py-20 sm:py-24 relative z-10 overflow-hidden bg-[#F8FAFC] text-[#022C22] dark:bg-[#020c08] dark:text-white transition-colors duration-300"
  >
    <div class="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16">
      <!-- Main 2-Column Hero Block -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <!-- Left Column: Authentic Company Copy & CTAs -->
        <div class="lg:col-span-6 space-y-6 lg:pb-14">
          <div class="inline-flex items-center gap-2.5 text-xs font-mono font-bold tracking-[0.16em] uppercase text-slate-500 dark:text-emerald-200/80">
            <span class="w-1 h-4 rounded-full bg-[#00C864] dark:bg-[#00FF88]" />
            <span>ABOUT IGENCO</span>
            <span class="opacity-40">/</span>
            <span class="text-[#00A854] dark:text-[#00FF88]">เกี่ยวกับเรา</span>
          </div>

          <h2 class="font-display font-black tracking-tight text-3xl sm:text-4xl lg:text-[2.75rem] text-[#022C22] dark:text-white leading-tight">
            บริษัท ไอเจนโก้ จำกัด
          </h2>

          <p class="text-base sm:text-lg font-medium text-slate-700 dark:text-emerald-50/90 leading-relaxed">
            ผู้ให้บริการด้านการพัฒนาระบบงานคอมพิวเตอร์และเทคโนโลยีสารสนเทศครบวงจร
            ด้วยประสบการณ์กว่า
            <span class="font-extrabold text-[#00A854] dark:text-[#00FF88]">14 ปี (ตั้งแต่ พ.ศ. 2555)</span>
            อย่างมั่นคง
          </p>

          <p class="text-sm sm:text-base text-slate-600 dark:text-emerald-100/75 leading-relaxed max-w-xl">
            เรามุ่งมั่นพัฒนา ดูแล และวางระบบอย่างครบวงจรตามมาตรฐานสากล
            <span class="font-semibold text-[#022C22] dark:text-white">ISO/IEC 29110</span>
            โดยมุ่งเน้นให้ภาครัฐ เอกชน และองค์กรต่างๆ ได้รับโซลูชันที่เชื่อถือได้ มีคุณภาพ และตอบโจทย์การใช้งานจริง
          </p>

          <!-- Action Buttons -->
          <div class="flex flex-wrap items-center gap-3.5 pt-2">
            <NuxtLink
              to="/about/history"
              class="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-bold bg-gradient-to-r from-[#00C864] to-[#00A854] hover:opacity-95 text-white dark:from-[#00C864] dark:to-[#00FF88] dark:text-[#022C22] shadow-[0_10px_25px_rgba(0,200,100,0.25)] active:scale-95 transition-all"
            >
              <span>เกี่ยวกับเราเพิ่มเติม</span>
              <ArrowRight class="w-4 h-4" />
            </NuxtLink>

            <button
              type="button"
              class="inline-flex items-center gap-2.5 px-5 py-3 rounded-full text-xs sm:text-sm font-bold bg-white hover:bg-emerald-50 text-[#022C22] border border-slate-200 hover:border-[#00C864] dark:bg-white/5 dark:hover:bg-white/10 dark:text-white dark:border-white/20 shadow-sm transition-all cursor-pointer group"
              @click="isVideoModalOpen = true"
            >
              <span class="relative flex items-center justify-center w-5 h-5">
                <span class="absolute inset-0 rounded-full bg-[#00C864]/30 animate-ping" />
                <span class="relative w-5 h-5 rounded-full bg-[#00C864] dark:bg-[#00FF88] text-white dark:text-[#022C22] flex items-center justify-center">
                  <Play class="w-2.5 h-2.5 fill-current ml-0.5" />
                </span>
              </span>
              <span>ชมวิดีโอแนะนำบริษัท</span>
            </button>
          </div>
        </div>

        <!-- Right Column: Real Team & Enterprise Work Photo (Borderless Rounded Frame, Zero AI Building) -->
        <div class="lg:col-span-6 relative">
          <div class="relative rounded-3xl overflow-hidden ring-1 ring-slate-200/90 dark:ring-white/15 shadow-[0_24px_60px_rgba(2,44,34,0.14)] bg-white dark:bg-[#072017]">
            <div class="aspect-[16/10] w-full overflow-hidden">
              <img
                src="/images/news/efms-attendees-meeting.jpg"
                alt="ทีมงานและบรรยากาศการวางระบบองค์กรของบริษัท ไอเจนโก้ จำกัด"
                class="w-full h-full object-cover brightness-[1.03] contrast-[1.02]"
                loading="lazy"
              >
            </div>
            <!-- Soft Bottom Edge Mask for Depth -->
            <div
              aria-hidden="true"
              class="pointer-events-none absolute inset-0"
              style="background: linear-gradient(to top, rgba(2, 30, 20, 0.72) 0%, rgba(2, 30, 20, 0.15) 35%, transparent 65%);"
            />
            <div class="absolute top-4 right-4 z-10 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/90 dark:bg-[#021c14]/90 backdrop-blur-md border border-emerald-200/80 dark:border-[#00FF88]/30 shadow-sm text-[11px] font-bold text-[#022C22] dark:text-[#00FF88]">
              <ShieldCheck class="w-3.5 h-3.5 text-[#00C864] dark:text-[#00FF88]" />
              <span>ISO/IEC 29110 Certified</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 4 Overlapping Glassmorphism Stat Cards -->
      <div class="about-stats-grid relative z-20 mt-8 lg:-mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <!-- Stat 1: Experience -->
        <div class="about-stat-card rounded-2xl bg-white/85 dark:bg-[#072017]/90 backdrop-blur-md border border-emerald-200/70 dark:border-[#00FF88]/25 p-5 shadow-[0_12px_32px_rgba(2,44,34,0.08)] flex items-center gap-4 hover:-translate-y-1 transition-transform">
          <div class="w-12 h-12 rounded-2xl bg-[#00C864]/12 dark:bg-[#00FF88]/15 border border-[#00C864]/25 flex items-center justify-center shrink-0 text-[#00A854] dark:text-[#00FF88]">
            <Calendar class="w-6 h-6" />
          </div>
          <div>
            <div class="text-xl sm:text-2xl font-display font-black text-[#022C22] dark:text-white tabular-nums">
              {{ yearsCount }}+ ปี
            </div>
            <div class="text-xs text-slate-600 dark:text-emerald-100/75">
              พ.ศ. 2555 – ปัจจุบัน
            </div>
          </div>
        </div>

        <!-- Stat 2: Projects -->
        <div class="about-stat-card rounded-2xl bg-white/85 dark:bg-[#072017]/90 backdrop-blur-md border border-emerald-200/70 dark:border-[#00FF88]/25 p-5 shadow-[0_12px_32px_rgba(2,44,34,0.08)] flex items-center gap-4 hover:-translate-y-1 transition-transform">
          <div class="w-12 h-12 rounded-2xl bg-[#00C864]/12 dark:bg-[#00FF88]/15 border border-[#00C864]/25 flex items-center justify-center shrink-0 text-[#00A854] dark:text-[#00FF88]">
            <Users class="w-6 h-6" />
          </div>
          <div>
            <div class="text-xl sm:text-2xl font-display font-black text-[#022C22] dark:text-white tabular-nums">
              {{ projectsCount }}+
            </div>
            <div class="text-xs text-slate-600 dark:text-emerald-100/75">
              โครงการที่ส่งมอบสำเร็จ
            </div>
          </div>
        </div>

        <!-- Stat 3: ISO/IEC 29110 -->
        <div class="about-stat-card rounded-2xl bg-white/85 dark:bg-[#072017]/90 backdrop-blur-md border border-emerald-200/70 dark:border-[#00FF88]/25 p-5 shadow-[0_12px_32px_rgba(2,44,34,0.08)] flex items-center gap-4 hover:-translate-y-1 transition-transform">
          <div class="w-12 h-12 rounded-2xl bg-[#00C864]/12 dark:bg-[#00FF88]/15 border border-[#00C864]/25 flex items-center justify-center shrink-0 text-[#00A854] dark:text-[#00FF88]">
            <Award class="w-6 h-6" />
          </div>
          <div>
            <div class="text-lg sm:text-xl font-display font-black text-[#022C22] dark:text-white">
              ISO/IEC 29110
            </div>
            <div class="text-xs text-slate-600 dark:text-emerald-100/75">
              มาตรฐานการพัฒนาซอฟต์แวร์
            </div>
          </div>
        </div>

        <!-- Stat 4: BOI THAI -->
        <div class="about-stat-card rounded-2xl bg-white/85 dark:bg-[#072017]/90 backdrop-blur-md border border-emerald-200/70 dark:border-[#00FF88]/25 p-5 shadow-[0_12px_32px_rgba(2,44,34,0.08)] flex items-center gap-4 hover:-translate-y-1 transition-transform">
          <div class="w-12 h-12 rounded-2xl bg-[#00C864]/12 dark:bg-[#00FF88]/15 border border-[#00C864]/25 flex items-center justify-center shrink-0 text-[#00A854] dark:text-[#00FF88]">
            <Building2 class="w-6 h-6" />
          </div>
          <div>
            <div class="text-lg sm:text-xl font-display font-black text-[#022C22] dark:text-white">
              BOI THAI
            </div>
            <div class="text-xs text-slate-600 dark:text-emerald-100/75">
              ส่งเสริมการลงทุน (BOI)
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Interactive Video / Company Showcase Lightbox Modal -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-250 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition duration-200 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="isVideoModalOpen"
          role="dialog"
          aria-modal="true"
          aria-label="วิดีโอแนะนำบริษัท ไอเจนโก้ จำกัด"
          class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#02120c]/80 backdrop-blur-md"
          @click.self="isVideoModalOpen = false"
        >
          <div class="relative w-full max-w-3xl rounded-3xl bg-white dark:bg-[#072017] border border-emerald-200 dark:border-[#00FF88]/30 shadow-2xl overflow-hidden">
            <div class="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-white/10">
              <div class="flex items-center gap-2.5">
                <span class="w-2.5 h-2.5 rounded-full bg-[#00C864] dark:bg-[#00FF88]" />
                <h3 class="text-sm sm:text-base font-bold text-[#022C22] dark:text-white">
                  แนะนำบริษัท ไอเจนโก้ จำกัด (IGENCO CO., LTD.)
                </h3>
              </div>
              <button
                type="button"
                aria-label="ปิดหน้าต่าง"
                class="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 dark:text-slate-300 transition-colors cursor-pointer"
                @click="isVideoModalOpen = false"
              >
                <X class="w-5 h-5" />
              </button>
            </div>

            <div class="p-6 space-y-5">
              <div class="relative aspect-video rounded-2xl overflow-hidden bg-[#022C22]">
                <img
                  src="/images/news/igenco-iso29110-ceremony.jpg"
                  alt="IGENCO ISO/IEC 29110 Showcase"
                  class="w-full h-full object-cover opacity-80"
                >
                <div class="absolute inset-0 bg-gradient-to-t from-[#022C22]/90 via-[#022C22]/40 to-transparent flex flex-col justify-end p-6 text-white">
                  <div class="text-xs font-mono uppercase tracking-wider text-[#00FF88] mb-1">
                    IGENCO CORPORATE PROFILE
                  </div>
                  <div class="text-lg sm:text-2xl font-extrabold">
                    มากกว่า 14 ปีแห่งการพัฒนาซอฟต์แวร์องค์กรมาตรฐานสากล
                  </div>
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div class="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-white/5 border border-emerald-200/70 dark:border-white/10 flex items-start gap-2">
                  <CheckCircle2 class="w-4 h-4 text-[#00C864] dark:text-[#00FF88] shrink-0 mt-0.5" />
                  <span class="text-slate-700 dark:text-emerald-100">รับรองมาตรฐาน ISO/IEC 29110 โดย TÜV NORD</span>
                </div>
                <div class="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-white/5 border border-emerald-200/70 dark:border-white/10 flex items-start gap-2">
                  <CheckCircle2 class="w-4 h-4 text-[#00C864] dark:text-[#00FF88] shrink-0 mt-0.5" />
                  <span class="text-slate-700 dark:text-emerald-100">ส่งมอบระบบให้ภาครัฐและเอกชนกว่า 100+ โครงการ</span>
                </div>
                <div class="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-white/5 border border-emerald-200/70 dark:border-white/10 flex items-start gap-2">
                  <CheckCircle2 class="w-4 h-4 text-[#00C864] dark:text-[#00FF88] shrink-0 mt-0.5" />
                  <span class="text-slate-700 dark:text-emerald-100">ได้รับการส่งเสริมการลงทุนจาก BOI ประเทศไทย</span>
                </div>
              </div>

              <div class="flex justify-end gap-3 pt-1">
                <NuxtLink
                  to="/about/history"
                  class="px-5 py-2.5 rounded-full text-xs font-bold bg-[#00C864] hover:bg-[#00A854] text-white dark:bg-[#00FF88] dark:text-[#022C22] transition-all"
                  @click="isVideoModalOpen = false"
                >
                  ดูข้อมูลบริษัทฉบับเต็ม
                </NuxtLink>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </section>
</template>
