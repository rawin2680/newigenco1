<script setup lang="ts">
import type { NuxtError } from '#app'

/**
 * error ตอน runtime (client-side nav หรือโหมด SSR)
 * ไฟล์นี้ไม่ใช่ตัวที่กลายเป็น 404.html ของ static build — ดู app/pages/404.vue
 */
const props = defineProps<{ error: NuxtError }>()
const isNotFound = computed(() => props.error?.statusCode === 404)

useSeoMeta({
  title: isNotFound.value ? 'ไม่พบหน้าที่ต้องการ' : 'เกิดข้อผิดพลาด',
  robots: 'noindex, nofollow',
})
</script>

<template>
  <NuxtLayout>
    <IgErrorState
      use-clear-error
      :code="error?.statusCode || 500"
      :title="isNotFound ? 'ไม่พบหน้าที่ต้องการ' : 'ระบบขัดข้องชั่วคราว'"
      :body="isNotFound
        ? 'ลิงก์อาจถูกย้ายหรือพิมพ์ไม่ถูกต้อง ลองกลับไปที่หน้าแรกเพื่อเริ่มใหม่'
        : 'กรุณาลองใหม่อีกครั้ง หากยังพบปัญหา รบกวนแจ้งทีมงานผ่านหน้าติดต่อ'"
    />
  </NuxtLayout>
</template>
