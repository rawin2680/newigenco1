<script setup lang="ts">
// เลือกภาษาที่กำลังแก้ไขในหน้าแอดมิน (ไทย / อังกฤษ / จีน)
// ภาษาอังกฤษ/จีนที่ยังไม่เคยบันทึก จะเริ่มจากข้อความภาษาไทยให้แปลทับได้เลย
const model = defineModel<'th' | 'en' | 'zh'>({ required: true })
defineProps<{ translated?: boolean; disabled?: boolean }>()

const langs = [
  { code: 'th', label: 'ไทย' },
  { code: 'en', label: 'English' },
  { code: 'zh', label: '中文' }
] as const
</script>

<template>
  <div class="flex flex-wrap items-center gap-2 rounded-2xl border border-sky-500/25 bg-sky-500/[0.04] px-3 py-2 text-xs">
    <span class="font-bold">ภาษาที่กำลังแก้ไข:</span>
    <div role="tablist" class="inline-flex rounded-full border border-current/15 p-0.5 font-bold">
      <button
        v-for="lang in langs"
        :key="lang.code"
        type="button"
        role="tab"
        :disabled="disabled"
        :aria-selected="model === lang.code"
        :class="['px-3 py-1 rounded-full cursor-pointer transition-colors disabled:cursor-not-allowed', model === lang.code ? 'bg-sky-600 text-white' : 'opacity-70 hover:opacity-100']"
        @click="model = lang.code"
      >
        {{ lang.label }}
      </button>
    </div>
    <span v-if="model !== 'th' && !translated" class="text-amber-700 dark:text-amber-300 font-semibold">
      ยังไม่มีฉบับแปล: แสดงข้อความภาษาไทยไว้ให้แปลทับ แล้วกดบันทึก
    </span>
    <span v-else-if="model !== 'th'" class="opacity-70">หน้าเว็บภาษานี้จะแสดงข้อความชุดนี้</span>
  </div>
</template>
