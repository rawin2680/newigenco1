<script setup lang="ts">
withDefaults(defineProps<{ height?: number, invert?: boolean }>(), { height: 30, invert: false })
</script>

<template>
  <!--
    Logo mark ของเราเอง: วงกลมเขียวมะนาว + กรอบเอกสารที่มีกรอบ OCR ข้างใน
    (ไม่ได้ใช้ไฟล์โลโก้ของเว็บอ้างอิง — เป็นงานมีลิขสิทธิ์ของเจ้าของเว็บนั้น)
  -->
  <span class="inline-flex items-center gap-2.5">
    <svg :width="height" :height="height" viewBox="0 0 32 32" fill="none" aria-hidden="true" focusable="false">
      <circle cx="16" cy="16" r="15" fill="var(--color-lime-500)" />
      <rect x="10" y="7" width="12" height="18" rx="2.5" fill="none" stroke="#111112" stroke-width="1.9" />
      <path d="M17.5 7v3.6a1.1 1.1 0 0 0 1.1 1.1H22" stroke="#111112" stroke-width="1.9" stroke-linejoin="round" />
      <rect x="12.2" y="14.6" width="7.6" height="3.4" rx="0.7" fill="#111112" />
      <path d="M12.6 21h5" stroke="#111112" stroke-width="1.6" stroke-linecap="round" opacity=".5" />
    </svg>
    <span
      class="text-[17px] font-bold tracking-tight"
      :class="invert ? 'text-white' : 'text-fg'"
    >
      IGEN <span class="font-medium opacity-60">Platform AI</span>
    </span>
  </span>
</template>
