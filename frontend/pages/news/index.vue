<script setup lang="ts">
import { ArrowLeft, Newspaper } from 'lucide-vue-next'

useHead({
  title: 'ข่าวสารและกิจกรรมทั้งหมด | IGENCO',
  meta: [
    { name: 'description', content: 'ติดตามข่าวสาร ความเคลื่อนไหว และกิจกรรมสำคัญของบริษัท ไอเจนโก้ จำกัด (IGENCO)' }
  ]
})
</script>

<template>
  <div class="min-h-screen flex flex-col bg-white text-[#022C22] dark:bg-[#020c08] dark:text-white transition-colors duration-300">
    <AppHeader />

    <main class="flex-1 pt-28 pb-20 px-5 sm:px-10 lg:px-16 max-w-[1440px] w-full mx-auto">
      <!-- Top Breadcrumb & Back Link -->
      <div class="mb-8 flex items-center justify-between gap-4">
        <NuxtLink
          to="/#news"
          class="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-[#00C864] dark:text-emerald-200/80 dark:hover:text-[#00FF88] transition-colors"
        >
          <ArrowLeft class="w-4 h-4" />
          <span>กลับหน้าแรก</span>
        </NuxtLink>
      </div>

      <!-- Page Header -->
      <div class="space-y-3 mb-12">
        <div class="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-[#00C864] dark:text-[#00FF88]">
          <Newspaper class="w-4 h-4" />
          <span>NEWS &amp; ACTIVITIES</span>
        </div>
        <h1 class="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-[#022C22] dark:text-white">
          ข่าวสารและกิจกรรมทั้งหมด
        </h1>
        <p class="text-sm sm:text-base text-slate-600 dark:text-emerald-100/75 max-w-2xl">
          พื้นที่สำหรับแสดงรายการข่าวสาร ความเคลื่อนไหว และกิจกรรมทั้งหมดของ IGENCO
        </p>
      </div>

      <!-- Clean Placeholder Container (Ready for Future Content) -->
      <div class="rounded-3xl border border-dashed border-slate-300 dark:border-white/20 bg-slate-50/70 dark:bg-white/[0.03] min-h-[360px] flex flex-col items-center justify-center text-center p-8 sm:p-12 space-y-3">
        <div class="w-12 h-12 rounded-2xl bg-[#00C864]/10 border border-[#00C864]/25 flex items-center justify-center text-[#00C864] dark:text-[#00FF88]">
          <Newspaper class="w-6 h-6" />
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-[#022C22] dark:text-white">
          โครงหน้าข่าวสารทั้งหมดพร้อมใช้งาน
        </h2>
        <p class="text-xs sm:text-sm text-slate-500 dark:text-emerald-100/65 max-w-md">
          หน้านี้จัดเตรียมโครงสร้างไว้สำหรับนำข้อมูลข่าวสารและกิจกรรมมาแสดงเพิ่มเติมในภายหลัง
        </p>
      </div>
    </main>

    <ContactFooter />
  </div>
</template>
