<script setup lang="ts">
import { joinImageFrame, normalizeFrame, splitImageFrame } from '~/shared/imageFrame'

// หน้าต่างตัดรูปที่เลือกจากเครื่อง (รูปในเนื้อหา โปรไฟล์ โลโก้) แนวเดียวกับหน้าต่างจัดตำแหน่ง
// ผู้ดูแลเลือกสัดส่วน จัดตำแหน่ง ซูม แล้วระบบตัดเป็นไฟล์ใหม่ส่งกลับ "ไม่เอารูปนี้" = ข้ามรูปนี้
const props = withDefaults(defineProps<{
  file: File; busy?: boolean; title?: string; ratios?: { label: string; value: number }[]
  maxWidth?: number; outputType?: 'image/webp' | 'image/png'; where?: string; frameName?: string; background?: string
}>(), { background: '#f1f5f9',
  title: 'ตัดและจัดตำแหน่งรูป', maxWidth: 1600, outputType: 'image/webp',
  where: 'ของรูปนี้ในหน้าเว็บ', frameName: 'รูปในเนื้อหา',
  ratios: () => [{ label: '16:10', value: 16 / 10 }, { label: '16:9', value: 16 / 9 }, { label: '4:3', value: 4 / 3 }, { label: '1:1', value: 1 }]
})
const emit = defineEmits<{ apply: [file: File]; cancel: [] }>()

const objectUrl = ref('')
const draft = ref('')
const ratioIndex = ref(0)
const error = ref('')
const encoding = ref(false)
const ratio = computed(() => props.ratios[ratioIndex.value]?.value ?? 16 / 10)
const ratioLabel = computed(() => props.ratios[ratioIndex.value]?.label ?? '')

watch(() => props.file, (file) => {
  if (objectUrl.value) URL.revokeObjectURL(objectUrl.value)
  objectUrl.value = URL.createObjectURL(file)
  draft.value = joinImageFrame(objectUrl.value, { x: 50, y: 50, zoom: 1, fit: 'contain' })
  ratioIndex.value = 0
  error.value = ''
}, { immediate: true })
onBeforeUnmount(() => { if (objectUrl.value) URL.revokeObjectURL(objectUrl.value) })

async function save(url: string) {
  if (encoding.value) return
  encoding.value = true
  error.value = ''
  try {
    const { src, frame: raw } = splitImageFrame(url)
    const frame = normalizeFrame(raw ?? {})
    const image = new Image()
    image.src = src
    await image.decode()
    const imgRatio = image.naturalWidth / image.naturalHeight
    const pick = frame.fit === 'contain' ? Math.min : Math.max
    const lw = frame.zoom * pick(1, imgRatio / ratio.value)
    const lh = frame.zoom * pick(1, ratio.value / imgRatio)
    const width = Math.max(1, Math.min(props.maxWidth, Math.round(image.naturalWidth / lw)))
    const height = Math.max(1, Math.round(width / ratio.value))
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d')
    if (!context) throw new Error()
    if (props.background) {
      context.fillStyle = props.background
      context.fillRect(0, 0, width, height)
    }
    const w = width * lw
    const h = height * lh
    context.drawImage(image, (width - w) * frame.x / 100, (height - h) * frame.y / 100, w, h)
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, props.outputType, 0.9))
    if (!blob) throw new Error()
    emit('apply', new File([blob], 'photo.' + (blob.type === 'image/webp' ? 'webp' : 'png'), { type: blob.type }))
  } catch {
    error.value = 'ตัดรูปไม่สำเร็จ ลองอีกครั้ง'
  } finally {
    encoding.value = false
  }
}
</script>

<template>
  <AdminImageFrameDialog open :model-value="draft" :ratio="ratio" :ratio-label="ratioLabel" :frame-name="frameName" :where="where" :title="title"
    confirm-label="ใช้รูปนี้" cancel-label="ไม่เอารูปนี้" :busy="busy || encoding" @save="save" @cancel="emit('cancel')">
    <template #extra>
      <template v-if="ratios.length > 1">
        <span class="basis-full text-center text-xs font-semibold opacity-70">สัดส่วนกรอบ</span>
        <button v-for="(r, i) in ratios" :key="r.label" type="button" class="rounded-lg px-3 py-2" :class="i === ratioIndex ? 'bg-emerald-500/20 ring-1 ring-emerald-600' : 'bg-black/5 dark:bg-white/10'" :aria-pressed="i === ratioIndex" @click="ratioIndex = i">{{ r.label }}</button>
      </template>
      <p v-if="error" role="alert" class="basis-full text-center text-xs text-red-600">{{ error }}</p>
    </template>
  </AdminImageFrameDialog>
</template>
