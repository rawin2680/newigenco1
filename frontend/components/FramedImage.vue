<script setup lang="ts">
const { tr } = useSiteText()
import { frameBoxStyle, splitImageFrame } from '~/shared/imageFrame'

// รูปเต็มกรอบของพ่อ (พ่อต้องเป็น relative และกำหนดสัดส่วนเอง) วางตามค่าตำแหน่งที่ผู้ดูแลตั้งไว้ท้ายลิงก์รูป
// ถ้าไม่มีค่า ก็เหมือน object-cover กึ่งกลางแบบเดิม
const emit = defineEmits<{ error: [] }>()
const props = withDefaults(defineProps<{ src?: string | null; alt?: string; imgClass?: string; loading?: 'lazy' | 'eager'; defaultFit?: 'cover' | 'contain' }>(), { alt: '', imgClass: '', loading: 'lazy', defaultFit: 'cover' })
const parsed = computed(() => splitImageFrame(props.src))
const fitClass = computed(() => (parsed.value.frame?.fit ?? props.defaultFit) === 'contain' ? 'object-contain' : 'object-cover')
const objectPosition = computed(() => parsed.value.frame ? `${parsed.value.frame.x}% ${parsed.value.frame.y}%` : '50% 50%')
</script>

<template>
  <span class="absolute inset-0 block overflow-hidden">
    <span v-if="parsed.frame" class="absolute block" :style="frameBoxStyle(parsed.frame)">
      <img :src="parsed.src" :alt="tr(alt)" draggable="false" :loading="loading" class="block h-full w-full" @error="emit('error')" :class="[fitClass, imgClass]" :style="{ objectPosition }">
    </span>
    <img v-else :src="parsed.src" :alt="tr(alt)" draggable="false" :loading="loading" @error="emit('error')" class="absolute inset-0 block h-full w-full" :class="[fitClass, imgClass]" :style="{ objectPosition }">
  </span>
</template>
