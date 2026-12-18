<script setup lang="ts">
const { tr } = useSiteText()
import { ChevronLeft, ChevronRight, X } from 'lucide-vue-next'
import type { CoverLocale, PopupDisplay } from '~/shared/siteCover'

// Popup วันสำคัญบนหน้าแรก แสดงเมื่อมี Popup ที่เผยแพร่และอยู่ในช่วงวันที่ ปิดแล้วไม่เด้งซ้ำในเซสชันเดียวกัน
const props = defineProps<{
  popup: PopupDisplay | null
  locale: CoverLocale
  preview?: boolean
}>()

const dismissed = ref(false)
const key = computed(() => props.popup ? `igenco-popup-${props.popup.id}-${props.popup.updatedAt || ''}` : '')
const index = ref(0)
import { splitImageFrame } from '~/shared/imageFrame'
const images = computed(() => props.popup?.images ?? [])
const currentImage = computed(() => images.value[index.value])
const imageDimensions = ref<{ url: string; ratio: number }>()
// Fit the original aspect ratio inside both viewport limits and keep the controls on the image.
const imageWidth = computed(() => {
  const dimensions = imageDimensions.value
  return dimensions && dimensions.url === currentImage.value
    ? 'min(calc(100vw - 2 * var(--popup-gap)), calc(var(--popup-height) * ' + dimensions.ratio + '))'
    : undefined
})
const visible = computed(() => images.value.length > 0 && !dismissed.value)
let touchStartX: number | undefined

function measureImage(event: Event) {
  const image = event.currentTarget as HTMLImageElement
  if (image.naturalWidth && image.naturalHeight && currentImage.value) {
    imageDimensions.value = { url: currentImage.value, ratio: image.naturalWidth / image.naturalHeight }
  }
}

function move(offset: number) {
  if (images.value.length < 2) return
  index.value = (index.value + offset + images.value.length) % images.value.length
}

function onTouchEnd(event: TouchEvent) {
  const end = event.changedTouches[0]?.clientX
  if (touchStartX === undefined || end === undefined) return
  const distance = end - touchStartX
  touchStartX = undefined
  if (Math.abs(distance) >= 45) move(distance < 0 ? 1 : -1)
}
const caption = computed(() => props.popup?.title[props.locale] || props.popup?.title.th || props.popup?.title.en || props.popup?.title.zh || '')

function close() {
  dismissed.value = true
  if (!props.preview && import.meta.client && key.value) sessionStorage.setItem(key.value, '1')
}
onMounted(() => {
  if (!props.preview && key.value && sessionStorage.getItem(key.value)) dismissed.value = true
})
watch([key, () => JSON.stringify(images.value)], () => {
  index.value = 0
  dismissed.value = Boolean(import.meta.client && !props.preview && key.value && sessionStorage.getItem(key.value))
})
</script>

<template>
  <Teleport to="body" :disabled="preview">
    <div v-if="visible" class="fixed inset-0 z-[200] grid place-items-center bg-black/60 p-[var(--popup-gap)]" style="--popup-gap: clamp(8px, 1.5vmin, 20px); --popup-height: calc(100dvh - 2 * var(--popup-gap))" role="dialog" aria-modal="true" :aria-label="caption || 'Popup'" @click.self="close" @keydown.esc="close" @keydown.left.prevent="move(-1)" @keydown.right.prevent="move(1)">
      <div class="relative w-fit max-w-full touch-pan-y" @touchstart.passive="touchStartX = $event.touches[0]?.clientX" @touchend.passive="onTouchEnd" @touchcancel="touchStartX = undefined">
        <div v-if="splitImageFrame(currentImage).frame" :key="currentImage" class="relative aspect-[4/3] max-h-[var(--popup-height)] w-[min(calc(100vw-2*var(--popup-gap)),calc(var(--popup-height)*4/3))] overflow-hidden rounded-xl" role="img" :aria-label="caption || 'ภาพประกาศวันสำคัญ'">
          <FramedImage :src="currentImage" alt="" default-fit="contain" loading="eager" />
        </div>
        <img v-else :key="currentImage" :src="currentImage" :alt="caption || 'ภาพประกาศวันสำคัญ'"
          :style="{ width: imageWidth }" class="block h-auto max-h-[var(--popup-height)] w-auto max-w-[calc(100vw-2*var(--popup-gap))] rounded-xl object-contain"
          @load="measureImage">
        <button type="button" :aria-label="tr('ปิด')" class="absolute right-2 top-2 grid size-9 place-items-center rounded-full bg-black/65 text-white hover:bg-black/85" @click="close">
          <X class="size-5" aria-hidden="true" />
        </button>
        <template v-if="images.length > 1">
          <button type="button" :aria-label="tr('รูปก่อนหน้า')" class="absolute left-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-black/65 text-white hover:bg-black/85" @click="move(-1)"><ChevronLeft class="size-5" aria-hidden="true" /></button>
          <button type="button" :aria-label="tr('รูปถัดไป')" class="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-black/65 text-white hover:bg-black/85" @click="move(1)"><ChevronRight class="size-5" aria-hidden="true" /></button>
          <span class="sr-only" aria-live="polite">รูป {{ index + 1 }} / {{ tr(images.length) }}</span>
        </template>
      </div>
    </div>
  </Teleport>
</template>
