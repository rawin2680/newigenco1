<script setup lang="ts">
import { MapPin, AlertTriangle } from 'lucide-vue-next'

// ป้ายเล็กใต้ชื่อช่องในฟอร์มหลังบ้าน บอกว่าข้อมูลช่องนี้ไปขึ้นตรงไหนบนหน้าเว็บ
// places: ตำแหน่งที่แสดง, warn: ข้อความเตือนเมื่อหน้าเว็บไม่ได้ใช้ช่องนี้ (หรือใช้เฉพาะบางกรณี)
defineProps<{ places?: string[]; warn?: string }>()
</script>

<template>
  <div class="mb-1.5 flex flex-wrap items-center gap-1.5">
    <span
      v-for="place in places || []"
      :key="place"
      class="inline-flex items-center gap-1 rounded-full border border-emerald-600/20 bg-emerald-500/10 px-2 py-0.5 text-[10.5px] font-semibold text-[#007a3d] dark:text-[#5dffa8]"
    >
      <MapPin class="size-3 shrink-0" aria-hidden="true" />
      <span><span class="sr-only">แสดงที่: </span>{{ place }}</span>
    </span>
    <span
      v-if="warn"
      class="inline-flex items-center gap-1 rounded-full border border-dashed border-amber-500/50 bg-amber-400/10 px-2 py-0.5 text-[10.5px] font-semibold text-amber-700 dark:text-amber-300"
    >
      <AlertTriangle class="size-3 shrink-0" aria-hidden="true" />
      {{ warn }}
    </span>
  </div>
</template>
