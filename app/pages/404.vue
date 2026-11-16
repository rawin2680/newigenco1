<script setup lang="ts">
/**
 * หน้า 404 แบบ prerender จริง
 * `nuxt generate` เขียน `404.html` เป็น SPA shell เปล่า → web server ต้องชี้มาที่ /404/index.html แทน
 */
useSeoMeta({ title: 'ไม่พบหน้าที่ต้องการ', robots: 'noindex, nofollow' })
</script>

<template>
  <IgErrorState />
</template>
