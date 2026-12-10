<script setup lang="ts">
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'

// กรอบแสดงรูปสินค้าแบบหน้าจอแอป: ปรับสัดส่วนตามรูปจริง จึงไม่มีพื้นที่ว่างรอบรูป
const props = defineProps<{ photos: { url: string; alt: string; caption: string }[]; label?: string; eager?: boolean }>()
const current = ref(0)
const ratios = ref<Record<number, number>>({})

watch(() => props.photos.length, (len) => {
  if (current.value >= len) current.value = Math.max(0, len - 1)
})

const photo = computed(() => props.photos[current.value])
const ratio = computed(() => Math.min(4, Math.max(1.1, ratios.value[current.value] || 16 / 9)))

function measure(index: number, img: HTMLImageElement | null | undefined) {
  if (img?.naturalWidth && img.naturalHeight) ratios.value = { ...ratios.value, [index]: img.naturalWidth / img.naturalHeight }
}
const onLoad = (index: number, event: Event) => measure(index, event.target as HTMLImageElement)
// รูปที่โหลดเสร็จก่อนหน้าเว็บพร้อมใช้งานจะไม่ส่ง load อีก จึงวัดซ้ำตอนเริ่ม
const images = ref<HTMLImageElement[]>([])
onMounted(() => images.value.forEach((img, index) => img.complete && measure(index, img)))
function move(offset: number) {
  if (props.photos.length <= 1) return
  current.value = (current.value + offset + props.photos.length) % props.photos.length
}
</script>

<template>
  <figure
    v-if="photos.length"
    class="pd-frame group/frame relative"
    role="region"
    :aria-label="label || photo?.alt || 'ภาพประกอบสินค้า'"
    tabindex="0"
    @keydown.left.prevent="move(-1)"
    @keydown.right.prevent="move(1)"
  >
    <div class="pd-frame__inner overflow-hidden rounded-[1.35rem]">
      <div class="flex items-center gap-3 border-b border-slate-900/[0.06] px-4 py-2.5 dark:border-white/[0.07]">
        <span class="flex gap-1.5" aria-hidden="true">
          <i class="size-2.5 rounded-full bg-[#ff5f57]" /><i class="size-2.5 rounded-full bg-[#febc2e]" /><i class="size-2.5 rounded-full bg-[#28c840]" />
        </span>
        <span class="pd-mono min-w-0 flex-1 truncate text-[11px] text-slate-500 dark:text-slate-400">{{ photo?.caption || photo?.alt || label }}</span>
        <span v-if="photos.length > 1" aria-live="polite" class="pd-mono shrink-0 text-[11px] font-semibold text-slate-500 dark:text-slate-400">{{ String(current + 1).padStart(2, '0') }} / {{ String(photos.length).padStart(2, '0') }}</span>
      </div>
      <div class="pd-grid-bg relative transition-[aspect-ratio] duration-500 ease-out" :style="{ aspectRatio: String(ratio) }">
        <div class="absolute inset-0 flex transition-transform duration-500 ease-out" :style="{ transform: `translateX(-${current * 100}%)` }">
          <a v-for="(item, index) in photos" :key="index" :href="item.url" target="_blank" rel="noopener noreferrer" class="flex h-full w-full shrink-0 items-center justify-center" :tabindex="index === current ? 0 : -1">
            <img
              :src="item.url"
              :alt="item.alt || item.caption || 'ภาพประกอบสินค้า ' + (index + 1)"
              :loading="eager && index === 0 ? 'eager' : 'lazy'"
              ref="images"
              class="h-full w-full object-contain"
              @load="onLoad(index, $event)"
            >
          </a>
        </div>
        <template v-if="photos.length > 1">
          <button type="button" aria-label="รูปก่อนหน้า" class="pd-nav left-3" @click.stop.prevent="move(-1)"><ChevronLeft class="size-5" /></button>
          <button type="button" aria-label="รูปถัดไป" class="pd-nav right-3" @click.stop.prevent="move(1)"><ChevronRight class="size-5" /></button>
        </template>
      </div>
      <div v-if="photos.length > 1" class="flex gap-2 overflow-x-auto border-t border-slate-900/[0.06] p-2.5 dark:border-white/[0.07]">
        <button
          v-for="(item, index) in photos"
          :key="index"
          type="button"
          :aria-label="'ดูรูปที่ ' + (index + 1)"
          :aria-current="index === current"
          class="h-12 w-20 shrink-0 overflow-hidden rounded-lg border-2 bg-white transition dark:bg-white/5"
          :class="index === current ? 'border-[var(--pd-accent)] opacity-100' : 'border-transparent opacity-55 hover:opacity-90'"
          @click.stop.prevent="current = index"
        >
          <img :src="item.url" alt="" loading="lazy" class="h-full w-full object-cover">
        </button>
      </div>
    </div>
  </figure>
</template>
