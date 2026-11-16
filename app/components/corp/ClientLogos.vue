<script setup lang="ts">
const props = defineProps<{ clients: ClientLogo[], limit?: number }>()
const shown = computed(() => (props.limit ? props.clients.slice(0, props.limit) : props.clients))
</script>

<template>
  <!-- โลโก้ลูกค้าไม่รองรับธีมมืด → วางบนแผ่นขาวคงที่ทั้งสองธีม -->
  <ul class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
    <li
      v-for="c in shown"
      :key="c.name"
      class="flex h-24 items-center justify-center rounded-xl border border-line bg-white p-3"
    >
      <img v-if="c.logo" :src="c.logo.url" :alt="c.name" class="max-h-16 w-auto object-contain" loading="lazy">
      <span v-else class="text-center text-xs text-on-tile">{{ c.name }}</span>
    </li>
  </ul>
</template>
