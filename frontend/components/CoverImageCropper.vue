<script setup lang="ts">
const props = withDefaults(defineProps<{ file: File; busy: boolean; outputType?: 'image/webp' | 'image/png'; maxWidth?: number; square?: boolean; detailCover?: boolean; productCard?: boolean }>(), {
  outputType: 'image/webp',
  maxWidth: 1600
})
const emit = defineEmits<{ apply: [file: File]; cancel: [] }>()

const frame = ref<HTMLElement>()
const source = ref<HTMLImageElement>()
const previewUrl = ref('')
const x = ref(50)
const y = ref(50)
const zoom = ref(1)
const aspect = ref(props.square ? '1:1' : '16:10')
const imageSize = ref({ width: 0, height: 0 })
const encoding = ref(false)
const error = ref('')
const ratios: Record<string, number> = { '16:10': 16 / 10, '16:9': 16 / 9, '4:3': 4 / 3, '1:1': 1 }
const ratio = computed(() => props.detailCover ? 9 / 4 : ratios[aspect.value] ?? 16 / 10)
const productZoom = computed(() => props.detailCover || props.productCard)
const scale = computed(() => {
  const { width, height } = imageSize.value
  if (!productZoom.value || zoom.value >= 1 || !width || !height) return zoom.value
  const imageRatio = width / height
  const fit = Math.min(imageRatio / ratio.value, ratio.value / imageRatio) * 0.85
  return fit + (1 - fit) * zoom.value
})
const cropSize = computed(() => {
  const { width, height } = imageSize.value
  const cropWidth = Math.min(width, height * ratio.value) / scale.value
  return { width: cropWidth, height: cropWidth / ratio.value }
})
const previewStyle = computed(() => {
  if (!cropSize.value.width) return { visibility: 'hidden' as const }
  const width = imageSize.value.width / cropSize.value.width * 100
  const height = imageSize.value.height / cropSize.value.height * 100
  return { width: width + '%', height: height + '%', left: (100 - width) * x.value / 100 + '%', top: (100 - height) * y.value / 100 + '%' }
})
let drag: { pointer: number; x: number; y: number; width: number; height: number } | undefined

onMounted(() => { previewUrl.value = URL.createObjectURL(props.file) })
onBeforeUnmount(() => { if (previewUrl.value) URL.revokeObjectURL(previewUrl.value) })

const clamp = (value: number) => Math.min(100, Math.max(0, value))

function startDrag(event: PointerEvent) {
  const image = source.value
  if (!frame.value || !image?.naturalWidth || !event.isPrimary || event.button !== 0 || props.busy || encoding.value) return
  const bounds = frame.value.getBoundingClientRect()
  drag = {
    pointer: event.pointerId,
    x: event.clientX,
    y: event.clientY,
    width: bounds.width,
    height: bounds.height
  }
  frame.value.setPointerCapture(event.pointerId)
}

function stopDrag() { drag = undefined }

function resetPosition() {
  stopDrag()
  x.value = y.value = 50
  zoom.value = 1
}

function onImageLoad() {
  if (source.value) imageSize.value = { width: source.value.naturalWidth, height: source.value.naturalHeight }
}

function moveImage(event: PointerEvent) {
  if (!drag || drag.pointer !== event.pointerId) return
  const dx = event.clientX - drag.x
  const dy = event.clientY - drag.y
  const { width, height } = imageSize.value
  if (!width || !height) return
  const baseScale = Math.max(drag.width / width, drag.height / height)
  const horizontal = Math.abs(dx) >= Math.abs(dy)
  const currentOverflow = horizontal
    ? width * baseScale * scale.value - drag.width
    : height * baseScale * scale.value - drag.height
  if (!productZoom.value && zoom.value === 1 && currentOverflow <= 1) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 3) return
    zoom.value = 1.15
    if (horizontal) x.value = 50
    else y.value = 50
  }
  const overflowX = width * baseScale * scale.value - drag.width
  const overflowY = height * baseScale * scale.value - drag.height
  if (Math.abs(overflowX) > 1) x.value = clamp(x.value - dx / overflowX * 100)
  if (Math.abs(overflowY) > 1) y.value = clamp(y.value - dy / overflowY * 100)
  drag.x = event.clientX
  drag.y = event.clientY
}

async function applyCrop() {
  const image = source.value
  if (!image?.naturalWidth || encoding.value || props.busy) return
  encoding.value = true
  error.value = ''
  try {
    const { width, height } = cropSize.value
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.min(props.maxWidth, Math.round(width)))
    canvas.height = Math.max(1, Math.round(canvas.width / ratio.value))
    const context = canvas.getContext('2d')
    if (!context) throw new Error()
    if (productZoom.value) {
      context.fillStyle = '#f1f5f9'
      context.fillRect(0, 0, canvas.width, canvas.height)
    }
    context.drawImage(image, (image.naturalWidth - width) * x.value / 100,
      (image.naturalHeight - height) * y.value / 100, width, height, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, props.outputType, 0.9))
    if (!blob) throw new Error()
    const extension = blob.type === 'image/webp' ? 'webp' : 'png'
    emit('apply', new File([blob], 'cover-image.' + extension, { type: blob.type }))
  } catch {
    error.value = 'ปรับกรอบรูปไม่สำเร็จ ลองอีกครั้งหรือเลือกใช้รูปเดิม'
  } finally {
    encoding.value = false
  }
}
</script>

<template>
  <div class="mt-3 max-w-lg space-y-3 rounded-xl border border-current/15 p-3">
    <p class="text-xs font-semibold">{{ detailCover ? 'ลากหรือซูมเพื่อจัดรูปในกรอบหน้าสินค้า (9:4)' : square ? 'ลากหรือซูมเพื่อจัดรูปโปรไฟล์ (1:1)' : 'ลากรูปในกรอบเพื่อเลือกส่วนที่จะแสดงบนการ์ด' }}</p>
    <div class="flex flex-wrap gap-2 text-xs font-semibold">
      <button type="button" class="rounded-lg bg-emerald-700 px-3 py-2 text-white disabled:opacity-60" :disabled="busy || encoding || !imageSize.width" @click="applyCrop">{{ busy ? 'กำลังอัปโหลด…' : 'ใช้รูปที่จัดกรอบ' }}</button>
      <button type="button" class="rounded-lg border border-current/20 px-3 py-2 disabled:opacity-60" :disabled="busy || encoding" @click="resetPosition">คืนตำแหน่ง</button>
      <button v-if="!square" type="button" class="rounded-lg border border-current/20 px-3 py-2 disabled:opacity-60" :disabled="busy || encoding" @click="emit('apply', file)">ใช้รูปเดิม</button>
      <button type="button" class="rounded-lg px-3 py-2 disabled:opacity-60" :disabled="busy || encoding" @click="emit('cancel')">ยกเลิก</button>
    </div>
    <div
      ref="frame"
      class="relative touch-none cursor-grab overflow-hidden rounded-lg active:cursor-grabbing"
      :class="productZoom ? 'bg-[#f1f5f9]' : 'bg-black/10'"
      :style="{ aspectRatio: ratio }"
      @pointerdown="startDrag"
      @pointermove="moveImage"
      @lostpointercapture="stopDrag"
    >
      <img v-if="previewUrl" ref="source" :src="previewUrl" alt="ตัวอย่างรูปที่จัดกรอบ" draggable="false"
        class="pointer-events-none absolute max-w-none select-none" :style="previewStyle"
        @load="onImageLoad" @error="error = 'เปิดรูปตัวอย่างไม่ได้ กรุณาเลือกรูปใหม่'">
    </div>
    <div class="grid gap-2 text-xs sm:grid-cols-2">
      <label v-if="!square && !detailCover">สัดส่วน
        <select v-model="aspect" :disabled="busy || encoding" class="ml-2 rounded border border-current/20 px-2 py-1" @change="resetPosition">
          <option v-for="(_, name) in ratios" :key="name" :value="name">{{ name }}</option>
        </select>
      </label>
      <label>ซูม {{ Math.round(zoom * 100) }}% <input v-model.number="zoom" type="range" :min="productZoom ? 0 : 1" :max="productZoom ? 1.5 : 3" step="0.01" class="block w-full" :disabled="busy || encoding || !imageSize.width"></label>
      <label>ตำแหน่งแนวนอน <input v-model.number="x" type="range" min="0" max="100" class="block w-full" :disabled="busy || encoding"></label>
      <label>ตำแหน่งแนวตั้ง <input v-model.number="y" type="range" min="0" max="100" class="block w-full" :disabled="busy || encoding"></label>
    </div>
    <p v-if="error" role="alert" class="text-xs text-red-700 dark:text-red-300">{{ error }}</p>
  </div>
</template>
