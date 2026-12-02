<script setup lang="ts">
import { ArrowLeft, Building2 } from 'lucide-vue-next'
import AppHeader from '~/components/AppHeader.vue'
import ContactFooter from '~/components/ContactFooter.vue'

useHead({
  title: 'เกี่ยวกับเรา (About IGENCO) - บริษัท ไอเจนโก้ จำกัด',
  meta: [
    {
      name: 'description',
      content: 'ข้อมูลบริษัท ไอเจนโก้ จำกัด ผู้ให้บริการด้านการพัฒนาระบบงานคอมพิวเตอร์และเทคโนโลยีสารสนเทศครบวงจร มาตรฐานสากล ISO/IEC 29110 และได้รับการส่งเสริมการลงทุนจาก BOI'
    }
  ]
})
</script>

<template>
  <div class="min-h-screen flex flex-col bg-white text-[#022C22] dark:bg-[#020c08] dark:text-white transition-colors duration-300 selection:bg-[#00C864] selection:text-[#022C22]">
    <AppHeader />

    <!-- Subpage Breadcrumb Bar -->
    <div class="pt-24 sm:pt-28 pb-4 border-b border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02]">
      <div class="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
        <div class="flex items-center gap-2 text-slate-600 dark:text-emerald-200/80">
          <NuxtLink to="/#about" class="inline-flex items-center gap-1.5 hover:text-[#00C864] dark:hover:text-[#00FF88] transition-colors">
            <ArrowLeft class="w-3.5 h-3.5" />
            <span>หน้าแรก</span>
          </NuxtLink>
          <span>/</span>
          <span class="text-[#00A854] dark:text-[#00FF88] font-bold">เกี่ยวกับเรา (About Us)</span>
        </div>

        <div class="hidden sm:flex items-center gap-4 text-[11px] text-slate-500 dark:text-emerald-200/70">
          <NuxtLink to="/about/history" class="hover:text-[#00C864] dark:hover:text-[#00FF88] transition-colors">ประวัติบริษัท</NuxtLink>
          <span>•</span>
          <NuxtLink to="/about/policy" class="hover:text-[#00C864] dark:hover:text-[#00FF88] transition-colors">นโยบายบริษัท</NuxtLink>
          <span>•</span>
          <NuxtLink to="/about/values" class="hover:text-[#00C864] dark:hover:text-[#00FF88] transition-colors">ค่านิยม SMART</NuxtLink>
          <span>•</span>
          <NuxtLink to="/about/organization" class="hover:text-[#00C864] dark:hover:text-[#00FF88] transition-colors">โครงสร้างองค์กร</NuxtLink>
          <span>•</span>
          <NuxtLink to="/careers" class="hover:text-[#00C864] dark:hover:text-[#00FF88] transition-colors">สมัครงาน</NuxtLink>
        </div>
      </div>
    </div>

    <main class="flex-1 py-16 sm:py-20 px-5 sm:px-10 lg:px-16 max-w-[1440px] w-full mx-auto">
      <!-- Page Header -->
      <div class="space-y-3 mb-12">
        <div class="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-[#00C864] dark:text-[#00FF88]">
          <Building2 class="w-4 h-4" />
          <span>ABOUT IGENCO</span>
        </div>
        <h1 class="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-[#022C22] dark:text-white">
          เกี่ยวกับ บริษัท ไอเจนโก้ จำกัด
        </h1>
        <p class="text-sm sm:text-base text-slate-600 dark:text-emerald-100/75 max-w-2xl">
          พื้นที่สำหรับแสดงรายละเอียดข้อมูลองค์กร ประวัติความเป็นมา วิสัยทัศน์ และมาตรฐานการทำงานของ IGENCO
        </p>
      </div>

      <!-- Clean Placeholder Container (Ready for Future Content) -->
      <div class="rounded-3xl border border-dashed border-slate-300 dark:border-white/20 bg-slate-50/70 dark:bg-white/[0.03] min-h-[360px] flex flex-col items-center justify-center text-center p-8 sm:p-12 space-y-3">
        <div class="w-12 h-12 rounded-2xl bg-[#00C864]/10 border border-[#00C864]/25 flex items-center justify-center text-[#00C864] dark:text-[#00FF88]">
          <Building2 class="w-6 h-6" />
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-[#022C22] dark:text-white">
          โครงหน้าเกี่ยวกับเราพร้อมใช้งาน
        </h2>
        <p class="text-xs sm:text-sm text-slate-500 dark:text-emerald-100/65 max-w-md">
          หน้านี้จัดเตรียมโครงสร้างไว้สำหรับนำข้อมูลรายละเอียดบริษัทและเนื้อหาเพิ่มเติมมาใส่ในภายหลัง
        </p>
      </div>
    </main>

    <ContactFooter />
  </div>
</template>
