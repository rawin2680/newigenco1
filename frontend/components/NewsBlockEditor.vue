<script setup lang="ts" generic="T extends NewsBlock | ProductSection">
import { blankBlock, blankMedia, type NewsBlock } from '~/shared/newsBlocks'
import type { ProductSection } from '~/shared/productBlocks'
import { uploadNewsPhotos } from '~/shared/uploadNewsPhotos'
import { resolveNewsImage } from '~/composables/useNews'

const props = defineProps<{ createBlock?: (type: EditableType) => T }>()
const blocks = defineModel<T[]>({ required: true })
const emit = defineEmits<{ busy: [boolean] }>()
const strapiUrl = useRuntimeConfig().public.strapiUrl as string
const uploading = ref(false)
const { current: cropFile, index: cropIndex, files: cropFiles, start: startCrop, next: nextCrop } = useImageCropQueue()
const cropTarget = shallowRef<T | null>(null)
watch(() => uploading.value || !!cropFile.value, busy => emit('busy', busy))
const error = ref('')
const editor = ref<HTMLElement | null>(null)
const dragged = shallowRef<T | null>(null)
let scrollArea: HTMLElement | null = null
let pointerId: number | null = null
let pointerX = 0
let pointerY = 0
const target = shallowRef<{ block: T; after: boolean } | null>(null)
const types = { heading: 'หัวข้อ', paragraph: 'หัวข้อย่อย', gallery: 'รูปภาพ', image: 'รูปภาพ' } as const
type EditableType = keyof typeof types
const editable = computed(() => blocks.value.filter(block => Object.hasOwn(types, block.type)))
const field = 'w-full rounded-xl border border-current/15 bg-white dark:bg-[#041810] px-3.5 py-2.5 text-sm shadow-2xs focus:outline-none focus:border-[#00A854]'
const button = 'rounded-lg border border-current/15 bg-white dark:bg-white/5 px-3 py-2 text-xs font-bold disabled:opacity-40'

function add(type: EditableType, parent?: T) {
  const block = props.createBlock ? props.createBlock(type) : blankBlock(type) as T
  let position = blocks.value.length
  if (parent) {
    const start = blocks.value.indexOf(parent)
    const next = blocks.value.findIndex((item, index) => index > start && item.visible && item.type === 'heading')
    if (next >= 0) position = next
  }
  blocks.value.splice(position, 0, block)
  if (type !== 'gallery') {
    nextTick(() => document.getElementById('news-edit-' + block.id)?.focus())
  }
}

function move(block: T, direction: number) {
  const neighbor = editable.value[editable.value.indexOf(block) + direction]
  if (!neighbor) return
  const from = blocks.value.indexOf(block)
  const to = blocks.value.indexOf(neighbor)
  blocks.value.splice(from, 1)
  blocks.value.splice(to, 0, block)
}

function movePhoto(block: T, index: number, direction: -1 | 1) {
  const targetIndex = index + direction
  if (targetIndex < 0 || targetIndex >= block.data.media.length) return
  const media = block.data.media
  ;[media[index], media[targetIndex]] = [media[targetIndex], media[index]]
}

function markDrop() {
  target.value = null
  if (!dragged.value || !editor.value) return
  const hit = document.elementFromPoint(pointerX, pointerY)
  const card = hit?.closest<HTMLElement>('[data-news-block]')
  if (!card || !editor.value.contains(card)) return
  const block = editable.value.find(item => item.id === card.dataset.newsBlock)
  if (!block || block === dragged.value) return
  const rect = card.getBoundingClientRect()
  target.value = { block, after: pointerY >= rect.top + rect.height / 2 }
}

function scrollWhileDragging(event: WheelEvent) {
  if (!scrollArea || event.ctrlKey || !event.deltaY) return
  event.preventDefault()
  const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? scrollArea.clientHeight : 1
  scrollArea.scrollTop += event.deltaY * scale
  markDrop()
}

function startDrag(event: PointerEvent, block: T) {
  if (uploading.value || pointerId !== null || event.button !== 0) return
  const handle = event.currentTarget as HTMLElement
  event.preventDefault()
  handle.setPointerCapture(event.pointerId)
  pointerId = event.pointerId
  dragged.value = block
  scrollArea = handle.closest<HTMLElement>('[data-news-editor-scroll]')
  scrollArea?.addEventListener('scroll', markDrop, { passive: true })
  window.addEventListener('wheel', scrollWhileDragging, { passive: false, capture: true })
  moveDrag(event)
}

function moveDrag(event: PointerEvent) {
  if (event.pointerId !== pointerId) return
  pointerX = event.clientX
  pointerY = event.clientY
  markDrop()
}

function endDrag() {
  if (pointerId === null) return
  scrollArea?.removeEventListener('scroll', markDrop)
  window.removeEventListener('wheel', scrollWhileDragging, true)
  scrollArea = null
  pointerId = null
  dragged.value = null
  target.value = null
}

function dropBlock(event: PointerEvent) {
  if (event.pointerId !== pointerId) return
  moveDrag(event)
  if (dragged.value && target.value) {
    const from = blocks.value.indexOf(dragged.value)
    const reference = blocks.value.indexOf(target.value.block)
    if (from >= 0 && reference >= 0) {
      const insertion = reference + Number(target.value.after)
      const [item] = blocks.value.splice(from, 1)
      if (item) blocks.value.splice(insertion - Number(from < insertion), 0, item)
    }
  }
  endDrag()
}

onBeforeUnmount(() => {
  endDrag()
  emit('busy', false)
})

function remove(block: T) {
  const index = blocks.value.indexOf(block)
  if (index >= 0) blocks.value.splice(index, 1)
}

function addPhotos(event: Event, block: T) {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files || [])
  input.value = ''
  if (!files.length || uploading.value || cropFile.value) return
  cropTarget.value = block
  startCrop(files, selected => {
    if (blocks.value.includes(block)) void uploadPhotos(selected, block)
  })
}

async function uploadPhotos(files: File[], block: T) {
  uploading.value = true
  error.value = ''
  try {
    const failed = await uploadNewsPhotos(files, photo => {
      block.type = 'gallery'
      block.data.media = block.data.media.filter(media => media.url)
      block.data.media.push({ ...blankMedia(), ...photo })
    })
    if (failed) error.value = 'อัปโหลดไม่สำเร็จ ' + failed + ' รูป กรุณาตรวจชนิดและขนาดไฟล์'
  } finally {
    uploading.value = false
  }
}
</script>

<template>
  <div ref="editor" class="relative space-y-4" :aria-busy="uploading">
    <OperationLoadingOverlay :message="uploading ? 'กำลังอัปโหลดรูปประกอบ…' : ''" />
    <div class="flex flex-wrap items-center gap-2">
      <button type="button" class="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 transition-colors cursor-pointer" @click="add('heading')">+ เพิ่มหัวข้อ</button>
      <button type="button" :class="button" class="hover:bg-current/5 transition-colors cursor-pointer" @click="add('paragraph')">+ เพิ่มหัวข้อย่อย</button>
      <button type="button" :class="button" class="hover:bg-current/5 transition-colors cursor-pointer" @click="add('gallery')">+ เพิ่มรูปภาพ (หลายรูป)</button>
    </div>
    <p v-if="!editable.length" class="text-sm opacity-75">กดปุ่มด้านบนเพื่อเพิ่มหัวข้อ หัวข้อย่อย หรือรูปภาพ แล้วกดปุ่ม ↑ ↓ เพื่อสลับลำดับได้ทันที</p>
    <p v-if="error" role="alert" class="text-sm text-red-600">{{ error }}</p>
    <fieldset v-for="(block, index) in editable" :key="block.id" class="relative space-y-3 rounded-2xl border p-4 shadow-2xs transition-colors"
      :class="[
        block.type === 'heading'
          ? 'border-emerald-500/30 border-l-4 border-l-emerald-600 bg-emerald-50/75 dark:bg-emerald-950/35'
          : block.type === 'paragraph'
            ? 'ml-3 sm:ml-6 border-slate-300/80 dark:border-white/15 border-l-4 border-l-slate-400 dark:border-l-slate-500 bg-slate-50/90 dark:bg-white/[0.04]'
            : 'border-sky-500/30 border-l-4 border-l-sky-500 bg-sky-50/70 dark:bg-sky-950/30',
        { 'opacity-50': dragged === block }
      ]"
      :data-news-block="block.id">
      <legend
        class="rounded-full px-2.5 py-0.5 text-[11px] font-extrabold tracking-wide shadow-2xs"
        :class="block.type === 'heading'
          ? 'bg-emerald-600 text-white'
          : block.type === 'paragraph'
            ? 'bg-slate-700 text-white dark:bg-slate-600'
            : 'bg-sky-600 text-white'"
      >{{ types[block.type as EditableType] }}</legend>
      <div v-if="target?.block === block" class="pointer-events-none absolute inset-x-0 z-10 flex items-center"
        :class="target.after ? '-bottom-1' : '-top-1'">
        <span class="h-0.5 flex-1 bg-emerald-600"></span>
        <span class="rounded-full bg-emerald-700 px-2 py-0.5 text-[10px] font-bold text-white">{{ target.after ? 'วางด้านล่าง' : 'วางด้านบน' }}</span>
      </div>
      <AdminRichTextEditor v-if="block.type === 'heading'" :id="'news-edit-' + block.id" v-model="block.data.title" :rows="1" :maxlength="200" single-line aria-label="ชื่อหัวข้อ" placeholder="พิมพ์ชื่อหัวข้อ" />
      <template v-else-if="block.type === 'paragraph'">
        <AdminRichTextEditor :id="'news-edit-' + block.id" v-model="block.data.text" :rows="4" :maxlength="20000" aria-label="ข้อความ" placeholder="พิมพ์ข้อความหรือหัวข้อย่อย" list links />
        <p class="text-xs opacity-70">ใช้ **ตัวหนา** · *ตัวเอียง* · ขึ้นต้นบรรทัดด้วย - สำหรับข้อย่อย</p>
      </template>
      <template v-else>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <label class="inline-flex cursor-pointer rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 px-3 py-2 text-xs font-bold transition-colors">
            {{ uploading ? 'กำลังอัปโหลด…' : '+ เลือกรูปภาพ (เลือกได้หลายรูป)' }}
            <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" class="sr-only" :disabled="uploading || !!cropFile" @change="addPhotos($event, block)">
          </label>
          <span v-if="block.data.media.filter(m => m.url).length" class="text-xs opacity-60">
            {{ block.data.media.filter(m => m.url).length }} รูป · เลื่อนแนวนอนเพื่อดูรูปถัดไป
          </span>
        </div>
        <div v-if="cropFile && cropTarget === block">
          <p v-if="cropFiles.length > 1" class="text-xs">รูปที่ {{ cropIndex + 1 }} จาก {{ cropFiles.length }}</p>
          <CoverImageCropper :key="cropIndex" :file="cropFile" :busy="uploading" @apply="nextCrop" @cancel="nextCrop()" />
        </div>
        <div v-if="block.data.media.some(photo => photo.url)"
          role="region" aria-label="รายการรูปภาพและคำบรรยาย" tabindex="0"
          class="flex min-w-0 max-w-full snap-x snap-proximity gap-3 overflow-x-auto pb-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600">
          <template v-for="(photo, i) in block.data.media" :key="i">
            <div v-if="photo.url" class="relative min-w-0 shrink-0 snap-start rounded-xl border border-current/10 p-2 bg-white/95 dark:bg-[#041810]/80 space-y-2 shadow-2xs"
              style="flex-basis: min(100%, max(12rem, calc((100% - 0.75rem) / 2)))">
              <div class="relative">
                <img :src="resolveNewsImage(photo.url, strapiUrl)" alt="" class="h-20 w-28 rounded-lg object-cover">
                <button type="button" :disabled="uploading" :aria-label="'ลบรูป ' + (i + 1)" class="absolute -right-1 -top-1 rounded-full bg-black/80 w-5 h-5 flex items-center justify-center text-xs text-white hover:bg-red-600 transition-colors cursor-pointer" @click="block.data.media.splice(i, 1)">×</button>
              </div>
              <div class="flex items-center justify-between gap-1">
                <button type="button" class="px-1.5 py-0.5 rounded border border-current/15 text-[11px] font-bold disabled:opacity-30 cursor-pointer" :disabled="i === 0 || uploading" aria-label="เลื่อนรูปไปทางซ้าย" @click="movePhoto(block, i, -1)">←</button>
                <span class="text-[10px] opacity-60">{{ i + 1 }}</span>
                <button type="button" class="px-1.5 py-0.5 rounded border border-current/15 text-[11px] font-bold disabled:opacity-30 cursor-pointer" :disabled="i === block.data.media.length - 1 || uploading" aria-label="เลื่อนรูปไปทางขวา" @click="movePhoto(block, i, 1)">→</button>
              </div>
              <div class="min-w-0 space-y-1 text-xs font-semibold">
                <span>คำบรรยายใต้ภาพ {{ i + 1 }}</span>
                <AdminRichTextEditor
                  v-model="photo.caption"
                  :rows="2"
                  :maxlength="500"
                  placeholder="พิมพ์คำบรรยาย" :aria-label="'คำบรรยายใต้ภาพ ' + (i + 1)" />
              </div>
            </div>
          </template>
        </div>
      </template>
      <div class="flex flex-wrap items-center gap-2">
        <span class="touch-none cursor-grab select-none rounded-lg border border-current/15 px-3 py-1.5 text-sm active:cursor-grabbing"
          title="กดค้าง ลาก และหมุนลูกกลิ้งเพื่อเลื่อนฟอร์ม"
          @pointerdown="startDrag($event, block)" @pointermove="moveDrag" @pointerup="dropBlock"
          @pointercancel="endDrag" @lostpointercapture="endDrag">⠿ ลากย้าย</span>
        <button v-if="block.type === 'heading'" type="button" :class="button" class="text-emerald-700 dark:text-emerald-300 cursor-pointer" @click="add('paragraph', block)">+ เพิ่มหัวข้อย่อย</button>
        <div class="ml-auto flex items-center gap-1.5">
          <button type="button" :class="button" class="cursor-pointer hover:bg-current/5" :disabled="index === 0 || uploading" aria-label="เลื่อนขึ้น" @click="move(block, -1)">↑ ขึ้น</button>
          <button type="button" :class="button" class="cursor-pointer hover:bg-current/5" :disabled="index === editable.length - 1 || uploading" aria-label="เลื่อนลง" @click="move(block, 1)">↓ ลง</button>
          <button type="button" :class="button" :disabled="uploading || (cropFile && cropTarget === block)" class="text-red-600 cursor-pointer hover:bg-red-500/10" @click="remove(block)">ลบบล็อก</button>
        </div>
      </div>
    </fieldset>
  </div>
</template>
