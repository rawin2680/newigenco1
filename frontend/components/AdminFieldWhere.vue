<script setup lang="ts">
import { AlertTriangle } from 'lucide-vue-next'

// บรรทัดเล็กใต้ชื่อช่องในฟอร์มหลังบ้าน บอกว่าข้อมูลช่องนี้ไปขึ้นตรงไหนบนหน้าเว็บ
// places: ตำแหน่งที่แสดง, warn: ข้อความเตือนเมื่อหน้าเว็บไม่ได้ใช้ช่องนี้ (หรือใช้เฉพาะบางกรณี)
defineProps<{ places?: string[]; warn?: string }>()
</script>

<template>
  <p v-if="places?.length || warn" class="mb-1.5 text-xs font-normal leading-relaxed">
    <span v-if="places?.length" class="opacity-60">แสดงที่: {{ places.join(' · ') }}</span>
    <span v-if="warn" class="inline-flex items-start gap-1 text-amber-700 dark:text-amber-300" :class="places?.length ? 'ml-2' : ''">
      <AlertTriangle class="mt-0.5 size-3 shrink-0" aria-hidden="true" />{{ warn }}
    </span>
  </p>
</template>
