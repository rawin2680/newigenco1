<script setup lang="ts" generic="T extends NewsBlock | ProductSection">
import { AlignLeft, ArrowDown, ArrowLeft, ArrowRight, ArrowUp, CreditCard, GripVertical, Heading, Image as ImageIcon, Plus, Search, Settings2, Trash2, Type } from 'lucide-vue-next'
import { blankBlock, blankMedia, plainFormattedText, type NewsBlock } from '~/shared/newsBlocks'
import type { ProductSection } from '~/shared/productBlocks'
import { uploadNewsPhotos } from '~/shared/uploadNewsPhotos'
import { resolveNewsImage } from '~/composables/useNews'

// รายการในสารบัญที่ไม่ใช่บล็อกเนื้อหา (เช่น การ์ดข่าว ข้อมูลประกอบ SEO) หน้าแก้เป็นคนวาดเนื้อหาเองผ่าน slot "panel"
export type OutlineItem = {
  id: string
  label: string
  hint?: string
  warn?: string
  icon?: 'card' | 'info' | 'seo' | 'title'
}

const props = withDefaults(defineProps<{
  createBlock?: (type: EditableType) => T
  top?: OutlineItem[]
  beforeBlocks?: OutlineItem
  bottom?: OutlineItem[]
  topLabel?: string
  contentLabel?: string
  bottomLabel?: string
  // false = สารบัญพับเป็นปุ่มด้านบนจนถึงจอ 2xl (ใช้เมื่อมีตัวอย่างหน้าจริงอยู่ด้านขวา)
  wide?: boolean
}>(), { top: () => [], bottom: () => [], topLabel: 'หน้าปก', contentLabel: 'เนื้อหา', bottomLabel: 'ตั้งค่าเพิ่มเติม', wide: true })
const blocks = defineModel<T[]>({ required: true })
// ส่วนที่กำลังแก้ (id ของรายการในสารบัญหรือ id ของบล็อก)
const selected = defineModel<string>('selected', { default: '' })
const emit = defineEmits<{ busy: [boolean] }>()
const confirmAdminAction = useAdminConfirmation()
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
const types = { heading: 'หัวข้อ', paragraph: 'ข้อความ', gallery: 'รูปภาพ', image: 'รูปภาพ' } as const
type EditableType = keyof typeof types
const editable = computed(() => blocks.value.filter(block => Object.hasOwn(types, block.type)))
const button = 'inline-flex items-center gap-1.5 rounded-xl border border-current/15 bg-white dark:bg-white/5 px-3 py-2 text-xs font-bold disabled:opacity-40 cursor-pointer hover:bg-current/5 transition-colors'
const topIcons = { card: CreditCard, info: Settings2, seo: Search, title: Type }

const photos = (block: T) => block.data.media.filter(media => media.url)
// เลขหัวข้อ 01, 02, … และหัวข้อที่บล็อกนั้นอยู่ข้างใต้
// เนื้อหาก่อนหัวข้อแรก หน้าเว็บจะจัดเป็นบท "01 ภาพรวม" ให้อัตโนมัติ จึงนับเลขให้ตรงกัน
const hasContent = (block: T) => block.visible !== false && (block.type === 'paragraph' ? !!plain(block.data.text) : block.type === 'heading' ? false : photos(block).length > 0)
const introCount = computed(() => {
  const first = editable.value.findIndex(block => block.type === 'heading')
  if (first < 0) return 0
  return editable.value.slice(0, first).some(hasContent) ? first : 0
})
const outline = computed(() => {
  let number = introCount.value ? 1 : 0
  let parent: { number: number; title: string } | null = introCount.value ? { number: 1, title: 'ภาพรวม' } : null
  return editable.value.map((block, i) => {
    if (block.type === 'heading') {
      number += 1
      parent = { number, title: plain(block.data.title) }
      return { block, number, parent: null as typeof parent, intro: false }
    }
    return { block, number: 0, parent, intro: i === 0 && introCount.value > 0 }
  })
})
const pad = (n: number) => String(n).padStart(2, '0')
function plain(value: string) {
  return plainFormattedText(value || '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\{[^}]*\}/g, '').replace(/[*_~`#>]/g, '').replace(/\s+/g, ' ').trim()
}
function rowLabel(block: T) {
  if (block.type === 'heading') return plain(block.data.title) || 'หัวข้อยังไม่มีชื่อ'
  if (block.type === 'paragraph') return plain(block.data.text) || 'ข้อความว่าง'
  const count = photos(block).length
  return count ? 'รูปภาพ ' + count + ' รูป' : 'รูปภาพ (ยังไม่มีรูป)'
}
function warnOf(block: T) {
  if (block.type === 'heading' && !plain(block.data.title)) return 'ยังไม่ได้ใส่ชื่อหัวข้อ'
  if (block.type === 'paragraph' && !plain(block.data.text)) return 'ยังไม่ได้พิมพ์ข้อความ'
  if ((block.type === 'gallery' || block.type === 'image') && !photos(block).length) return 'ยังไม่ได้เลือกรูป'
  return ''
}

const order = computed(() => [
  ...props.top.map(item => item.id),
  ...(props.beforeBlocks ? [props.beforeBlocks.id] : []),
  ...editable.value.map(block => block.id),
  ...props.bottom.map(item => item.id)
])
const current = computed(() => editable.value.find(block => block.id === selected.value) || null)
const position = computed(() => order.value.indexOf(selected.value))
// ถ้ายังไม่ได้เลือก หรือส่วนที่เลือกถูกลบไปแล้ว ให้กลับไปรายการแรก
watch(order, ids => {
  if (!ids.includes(selected.value)) selected.value = ids[0] || ''
}, { immediate: true })

// ทุกส่วนแสดงเรียงกันในหน้าเดียว สารบัญใช้กระโดดไปยังส่วนนั้น
function sectionEl(id: string) {
  return editor.value?.querySelector<HTMLElement>('[data-section="' + CSS.escape(id) + '"]') || null
}
defineExpose({ select: (id: string) => select(id) })
let spyLockUntil = 0
function select(id: string) {
  if (!id) return
  spyLockUntil = Date.now() + 1500
  selected.value = id
  addAt.value = null
  nextTick(() => sectionEl(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
}

// ส่วนที่กำลังอยู่บนจอ (ไฮไลต์ในสารบัญ และใช้เลือกตัวอย่างการ์ด/หน้าข่าว)
let spy: IntersectionObserver | null = null
const visible = new Map<string, number>()
function watchSections() {
  spy?.disconnect()
  visible.clear()
  if (!editor.value || typeof IntersectionObserver === 'undefined') return
  const root = editor.value.closest<HTMLElement>('[data-news-editor-scroll]')
  spy = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const id = (entry.target as HTMLElement).dataset.section || ''
      if (entry.isIntersecting) visible.set(id, entry.boundingClientRect.top)
      else visible.delete(id)
    }
    const first = order.value.find(id => visible.has(id))
    if (first && first !== selected.value && Date.now() > spyLockUntil) selected.value = first
  }, { root, rootMargin: '-15% 0px -55% 0px' })
  editor.value.querySelectorAll<HTMLElement>('[data-section]').forEach(el => spy?.observe(el))
}
onMounted(() => nextTick(watchSections))
watch(order, () => nextTick(watchSections))
onBeforeUnmount(() => spy?.disconnect())

// ปุ่ม "+ เพิ่ม" ระหว่างส่วน: จำตำแหน่งที่จะแทรก (id บล็อกก่อนหน้า หรือ 'start' / 'end')
const addAt = ref<string | null>(null)
function add(type: EditableType, after?: string, parent?: T) {
  const block = props.createBlock ? props.createBlock(type) : blankBlock(type) as T
  let index = blocks.value.length
  if (parent) {
    // ใส่ไว้ท้ายหัวข้อนั้น ก่อนหัวข้อถัดไป
    const start = blocks.value.indexOf(parent)
    const next = blocks.value.findIndex((item, i) => i > start && item.visible && item.type === 'heading')
    if (next >= 0) index = next
  } else if (after === 'start') {
    const first = editable.value[0]
    index = first ? blocks.value.indexOf(first) : blocks.value.length
  } else if (after && after !== 'end') {
    const prev = blocks.value.findIndex(item => item.id === after)
    if (prev >= 0) index = prev + 1
  }
  blocks.value.splice(index, 0, block)
  addAt.value = null
  selected.value = block.id
  nextTick(() => {
    sectionEl(block.id)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    if (type !== 'gallery') document.getElementById('news-edit-' + block.id)?.focus({ preventScroll: true })
  })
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
  event.stopPropagation()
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

async function remove(block: T) {
  const label = block.type === 'heading' ? 'หัวข้อ "' + rowLabel(block) + '"' : types[block.type as EditableType] + 'นี้'
  if (!await confirmAdminAction({
    title: 'ลบส่วนนี้',
    message: 'ลบ' + label + 'ใช่หรือไม่? ถ้าลบผิด กดปุ่มย้อนกลับด้านบนเพื่อเอาคืนได้',
    confirmLabel: 'ลบ'
  })) return
  const next = order.value[position.value + 1] ?? order.value[position.value - 1] ?? ''
  const index = blocks.value.indexOf(block)
  if (index >= 0) blocks.value.splice(index, 1)
  if (next) selected.value = next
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

const framePickers: Record<string, { open: () => void }> = {}
async function uploadPhotos(files: File[], block: T) {
  uploading.value = true
  error.value = ''
  const added: string[] = []
  try {
    const failed = await uploadNewsPhotos(files, photo => {
      added.push(photo.url)
      block.type = 'gallery'
      block.data.media = block.data.media.filter(media => media.url)
      block.data.media.push({ ...blankMedia(), ...photo })
    })
    if (failed) error.value = 'อัปโหลดไม่สำเร็จ ' + failed + ' รูป กรุณาตรวจชนิดและขนาดไฟล์'
  } finally {
    uploading.value = false
  }
  if (added.length === 1) { await nextTick(); framePickers[added[0]!]?.open() }
}

const typeIcon = (type: string) => type === 'heading' ? Heading : type === 'paragraph' ? AlignLeft : ImageIcon
const typeTone = (type: string) => type === 'heading'
  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
  : type === 'paragraph'
    ? 'bg-slate-500/10 text-slate-700 dark:text-slate-300'
    : 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
</script>

<template>
  <div ref="editor" class="relative grid grid-cols-[minmax(0,1fr)] gap-5" :class="wide ? 'lg:grid-cols-[14.5rem_minmax(0,1fr)] lg:items-start' : '2xl:grid-cols-[14.5rem_minmax(0,1fr)] 2xl:items-start'" :aria-busy="uploading">
    <OperationLoadingOverlay :message="uploading ? 'กำลังอัปโหลดรูปประกอบ…' : ''" />

    <!-- สารบัญ: กดเพื่อกระโดดไปส่วนนั้น ลากเพื่อย้าย -->
    <nav aria-label="สารบัญ" data-news-editor-scroll
      class="hidden rounded-2xl border border-current/10 bg-white p-2 shadow-2xs dark:bg-[#061811]"
      :class="wide ? 'lg:sticky lg:top-0 lg:block lg:max-h-[calc(100vh-11rem)] lg:overflow-y-auto' : '2xl:sticky 2xl:top-0 2xl:block 2xl:max-h-[calc(100vh-11rem)] 2xl:overflow-y-auto'">
      <p class="px-2 pb-1 pt-1.5 text-[11px] font-bold opacity-60">สารบัญ · กดเพื่อไปที่ส่วนนั้น</p>
      <button v-for="item in top" :key="item.id" type="button" :aria-current="selected === item.id ? 'true' : undefined"
        class="flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left text-sm transition-colors"
        :class="selected === item.id ? 'bg-emerald-500/15 font-bold text-emerald-800 dark:text-emerald-200' : 'bg-transparent hover:bg-current/5'"
        @click="select(item.id)">
        <span class="flex size-6 shrink-0 items-center justify-center rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300">
          <component :is="topIcons[item.icon || 'info']" class="size-3.5" aria-hidden="true" />
        </span>
        <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
        <span v-if="item.warn" class="size-2 shrink-0 rounded-full bg-amber-500" :title="item.warn"><span class="sr-only">{{ item.warn }}</span></span>
      </button>
      <p class="px-2 pb-1 pt-3 text-[11px] font-extrabold uppercase tracking-wide opacity-55">{{ contentLabel }}</p>
      <button v-if="beforeBlocks" type="button" class="flex w-full items-center gap-2 rounded-xl px-2 py-1.5 text-left text-sm hover:bg-current/5"
        :class="{ 'bg-emerald-500/15 font-bold': selected === beforeBlocks.id }"
        :aria-current="selected === beforeBlocks.id ? 'true' : undefined" @click="select(beforeBlocks.id)">
        <component :is="topIcons[beforeBlocks.icon || 'info']" class="size-4 shrink-0" aria-hidden="true" />
        {{ beforeBlocks.label }}
      </button>
      <div v-for="row in outline" :key="row.block.id" class="relative" :data-news-block="row.block.id">
        <p v-if="row.intro" class="px-2 py-1.5 text-sm font-semibold"><span class="mr-1 font-mono text-emerald-700 dark:text-emerald-300">01</span>ภาพรวม</p>
        <div v-if="target?.block === row.block" class="pointer-events-none absolute inset-x-1 z-10 h-0.5 rounded bg-emerald-600" :class="target.after ? '-bottom-px' : '-top-px'" />
        <div class="flex items-center rounded-xl transition-colors"
          :class="[selected === row.block.id ? 'bg-emerald-500/15 font-bold text-emerald-800 dark:text-emerald-200' : 'hover:bg-current/5', { 'opacity-40': dragged === row.block }]">
          <span class="flex h-8 w-5 shrink-0 cursor-grab touch-none items-center justify-center opacity-40 hover:opacity-90 active:cursor-grabbing"
            title="กดค้างแล้วลากเพื่อย้าย" aria-hidden="true"
            @pointerdown="startDrag($event, row.block)" @pointermove="moveDrag" @pointerup="dropBlock"
            @pointercancel="endDrag" @lostpointercapture="endDrag"><GripVertical class="size-3.5" /></span>
          <button type="button" class="flex min-w-0 flex-1 items-center gap-2 bg-transparent py-1.5 pr-2 text-left text-sm" :class="{ 'pl-3': row.parent }"
            :aria-current="selected === row.block.id ? 'true' : undefined" @click="select(row.block.id)">
            <component :is="typeIcon(row.block.type)" class="size-3.5 shrink-0 opacity-70" aria-hidden="true" />
            <span class="min-w-0 flex-1 truncate" :class="{ 'font-semibold': row.block.type === 'heading' }">
              <span v-if="row.block.type === 'heading' && !row.block.data.hideBadge" class="mr-1 font-mono text-emerald-700 dark:text-emerald-300">{{ row.block.data.badge?.trim() || pad(row.number) }}</span>{{ rowLabel(row.block) }}
            </span>
            <span v-if="warnOf(row.block)" class="size-2 shrink-0 rounded-full bg-amber-500" :title="warnOf(row.block)"><span class="sr-only">{{ warnOf(row.block) }}</span></span>
          </button>
        </div>
      </div>
      <p v-if="!editable.length" class="px-2 py-1 text-xs opacity-60">ยังไม่มีเนื้อหา</p>
      <button v-for="item in bottom" :key="item.id" type="button" class="mt-2 flex w-full items-center gap-2.5 rounded-xl bg-transparent px-2 py-1.5 text-left text-sm hover:bg-current/5" @click="select(item.id)">
        <component :is="topIcons[item.icon || 'info']" class="size-3.5 shrink-0 opacity-70" aria-hidden="true" />
        <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
      </button>
    </nav>

    <!-- ทุกส่วนเรียงกันในหน้าเดียว -->
    <div class="min-w-0 space-y-6">
      <p v-if="error" role="alert" class="rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-600">{{ error }}</p>

      <section v-for="item in top" :key="item.id" :data-section="item.id" class="scroll-mt-4">
        <slot name="panel" :id="item.id" :item="item" />
      </section>

      <section data-section-group="content" class="space-y-3">
        <div class="flex items-center gap-3 border-t border-current/10 pt-5">
          <span class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"><AlignLeft class="size-5" aria-hidden="true" /></span>
          <div class="min-w-0">
            <h3 class="text-lg font-extrabold leading-snug">{{ contentLabel }}</h3>
            <p class="text-xs opacity-70">เรียงจากบนลงล่างตามที่ผู้ชมอ่าน กด <b>+ เพิ่ม</b> ตรงไหนก็ได้เพื่อแทรกหัวข้อ ข้อความ หรือรูป</p>
          </div>
        </div>

        <div v-if="beforeBlocks" :data-section="beforeBlocks.id" class="scroll-mt-4">
          <slot name="before-blocks" />
        </div>

        <template v-for="(row, index) in outline" :key="row.block.id">
          <!-- จุดแทรกก่อนบล็อกนี้ -->
          <div class="flex items-center gap-2" :class="addAt === (index === 0 ? 'start' : outline[index - 1].block.id) ? 'py-1' : 'h-6'">
            <template v-if="addAt === (index === 0 ? 'start' : outline[index - 1].block.id)">
              <span class="text-xs font-bold opacity-70">เพิ่มอะไรตรงนี้?</span>
              <button v-for="kind in (['heading', 'paragraph', 'gallery'] as const)" :key="kind" type="button" :class="button" @click="add(kind, addAt || 'end')">
                <component :is="typeIcon(kind)" class="size-3.5" aria-hidden="true" />{{ types[kind] }}
              </button>
              <button type="button" class="ml-auto bg-transparent px-2 text-xs font-bold opacity-60 hover:opacity-100" @click="addAt = null">ยกเลิก</button>
            </template>
            <template v-else>
              <span class="h-px flex-1 bg-current/10" />
              <button type="button" class="inline-flex items-center gap-1 rounded-full bg-transparent px-2.5 py-0.5 text-xs font-bold text-emerald-700 opacity-60 hover:bg-emerald-500/10 hover:opacity-100 dark:text-emerald-300"
                @click="addAt = index === 0 ? 'start' : outline[index - 1].block.id"><Plus class="size-3.5" aria-hidden="true" />เพิ่ม</button>
              <span class="h-px flex-1 bg-current/10" />
            </template>
          </div>

          <p v-if="row.intro" class="mb-2 flex flex-wrap items-baseline gap-x-2 text-sm font-extrabold">
            <span class="font-mono text-emerald-700 dark:text-emerald-300">หัวข้อ 01</span>ภาพรวม
            <span class="text-xs font-normal opacity-60">ตั้งให้อัตโนมัติ สำหรับเนื้อหาก่อนหัวข้อแรก</span>
          </p>
          <article :data-section="row.block.id" class="scroll-mt-4 rounded-2xl border bg-white p-4 shadow-2xs transition-shadow dark:bg-[#061811] sm:p-5"
            :class="[selected === row.block.id ? 'border-emerald-500/50 ring-2 ring-emerald-500/20' : 'border-current/10', { 'ml-0 sm:ml-5': row.parent && row.block.type !== 'heading' }]">
            <header class="mb-3 flex flex-wrap items-center gap-2">
              <span class="flex size-8 shrink-0 items-center justify-center rounded-lg" :class="typeTone(row.block.type)">
                <component :is="typeIcon(row.block.type)" class="size-4" aria-hidden="true" />
              </span>
              <h4 class="min-w-0 flex-1 text-sm font-extrabold flex flex-wrap items-center gap-2">
                <template v-if="row.block.type === 'heading'">
                  <span>หัวข้อ</span>
                  <input
                    v-model="row.block.data.badge"
                    type="text"
                    maxlength="24"
                    :disabled="Boolean(row.block.data.hideBadge)"
                    :placeholder="pad(row.number)"
                    aria-label="เลขหรือป้ายหัวข้อ"
                    class="w-20 rounded-lg border border-current/20 bg-white px-2 py-0.5 font-mono text-xs font-bold text-emerald-800 outline-none focus:border-[#00A854] disabled:opacity-40 dark:bg-black/40 dark:text-emerald-300"
                    @focusin="selected = row.block.id"
                  />
                  <label class="inline-flex items-center gap-1 text-[11px] font-semibold opacity-75 cursor-pointer select-none">
                    <input v-model="row.block.data.hideBadge" type="checkbox" class="rounded accent-[#00C864]" />
                    <span>ซ่อนเลข</span>
                  </label>
                </template>
                <template v-else-if="row.block.type === 'paragraph'">ข้อความ</template>
                <template v-else>รูปภาพ <span class="font-normal opacity-60">({{ photos(row.block).length }} รูป)</span></template>
              </h4>
              <div class="flex items-center gap-1">
                <button type="button" class="rounded-lg bg-transparent p-1.5 hover:bg-current/10 disabled:opacity-25" :disabled="index === 0 || uploading" title="ย้ายขึ้น" aria-label="ย้ายขึ้น" @click="move(row.block, -1)"><ArrowUp class="size-4" /></button>
                <button type="button" class="rounded-lg bg-transparent p-1.5 hover:bg-current/10 disabled:opacity-25" :disabled="index === outline.length - 1 || uploading" title="ย้ายลง" aria-label="ย้ายลง" @click="move(row.block, 1)"><ArrowDown class="size-4" /></button>
                <button type="button" class="rounded-lg bg-transparent p-1.5 text-red-600 hover:bg-red-500/10 disabled:opacity-25" :disabled="uploading || (!!cropFile && cropTarget === row.block)" title="ลบส่วนนี้" aria-label="ลบส่วนนี้" @click="remove(row.block)"><Trash2 class="size-4" /></button>
              </div>
            </header>

            <p v-if="row.block.type === 'heading'" class="mb-2 text-xs opacity-70">หัวข้อคือการเริ่มบทใหม่ ชื่อนี้จะขึ้นเป็นตัวใหญ่ในหน้าเว็บ และอยู่ในสารบัญด้านบน ข้อความและรูปที่ตามมาจะอยู่ใต้หัวข้อนี้</p>
            <p v-else-if="row.block.type === 'paragraph'" class="mb-2 text-xs opacity-70">พิมพ์เนื้อหาได้เลย ขึ้นบรรทัดใหม่ได้ ข้อความนี้จะอยู่ใต้หัวข้อด้านบน</p>
            <AdminRichTextEditor v-if="row.block.type === 'heading'" :id="'news-edit-' + row.block.id" v-model="row.block.data.title" no-tools :rows="1" :maxlength="200" single-line aria-label="ชื่อหัวข้อ" placeholder="พิมพ์ชื่อหัวข้อ เช่น ความเป็นมาของโครงการ" @focusin="selected = row.block.id" />

            <AdminRichTextEditor v-else-if="row.block.type === 'paragraph'" :id="'news-edit-' + row.block.id" v-model="row.block.data.text" v-model:paragraph-format="row.block.data.paragraphFormat" toolbar paragraph-tools :rows="4" :maxlength="20000" aria-label="ข้อความ" placeholder="พิมพ์เนื้อหาที่นี่" list links @focusin="selected = row.block.id" />

            <template v-else>
              <div v-if="cropFile && cropTarget === row.block" class="mb-4">
                <p v-if="cropFiles.length > 1" class="text-xs">รูปที่ {{ cropIndex + 1 }} จาก {{ cropFiles.length }}</p>
                <AdminPhotoCropDialog :key="cropIndex" :file="cropFile" :busy="uploading" :title="cropFiles.length > 1 ? 'จัดรูปที่ ' + (cropIndex + 1) + ' จาก ' + cropFiles.length : 'ตัดและจัดตำแหน่งรูป'" @apply="nextCrop" @cancel="nextCrop()" />
              </div>
              <p v-if="photos(row.block).length > 1" class="mb-1.5 text-xs opacity-60">มี {{ photos(row.block).length }} รูป · เลื่อนซ้าย–ขวาเพื่อดูทั้งหมด</p>
              <div class="-mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-2 [scrollbar-width:thin]">
                <template v-for="(photo, i) in row.block.data.media" :key="photo.url + i">
                  <div v-if="photo.url" class="w-52 shrink-0 snap-start overflow-hidden rounded-xl border border-current/10 sm:w-56">
                    <div class="relative bg-black/[0.04] dark:bg-white/5">
                      <div class="relative aspect-[16/10] w-full overflow-hidden"><FramedImage :src="resolveNewsImage(photo.url, strapiUrl)" default-fit="contain" /></div>
                      <span class="absolute left-2 top-2 rounded-md bg-emerald-950/80 px-2 py-0.5 text-xs font-bold text-white">รูปที่ {{ i + 1 }}</span>
                      <div class="absolute right-2 top-2 flex gap-1">
                        <button type="button" class="flex size-8 items-center justify-center rounded-lg bg-white/95 text-slate-800 shadow-sm disabled:opacity-30" :disabled="i === 0 || uploading" :aria-label="'เลื่อนรูปที่ ' + (i + 1) + ' ไปก่อนหน้า'" title="เลื่อนไปก่อนหน้า" @click="movePhoto(row.block, i, -1)"><ArrowLeft class="size-4" /></button>
                        <button type="button" class="flex size-8 items-center justify-center rounded-lg bg-white/95 text-slate-800 shadow-sm disabled:opacity-30" :disabled="i === row.block.data.media.length - 1 || uploading" :aria-label="'เลื่อนรูปที่ ' + (i + 1) + ' ไปถัดไป'" title="เลื่อนไปถัดไป" @click="movePhoto(row.block, i, 1)"><ArrowRight class="size-4" /></button>
                        <button type="button" class="flex size-8 items-center justify-center rounded-lg bg-white/95 text-red-600 shadow-sm" :disabled="uploading" :aria-label="'ลบรูปที่ ' + (i + 1)" title="ลบรูป" @click="row.block.data.media.splice(i, 1)"><Trash2 class="size-4" /></button>
                      </div>
                    </div>
                    <div class="border-t border-current/10 px-2 py-1.5"><AdminImageFramePicker :ref="(el: any) => { if (el) framePickers[photo.url] = el }" v-model="photo.url" :ratio="16 / 10" ratio-label="16:10" default-fit="contain" frame-name="รูปในเนื้อหา" where="ของรูปในแกลเลอรี/รูปภาพของบทความ (ถ้ารูปเป็นแบบแถบกว้างจะครอปตามกรอบ)" :disabled="uploading" /></div>
                    <input v-model="photo.caption" type="text" maxlength="500" placeholder="คำบรรยาย (ไม่ใส่ก็ได้)" :aria-label="'คำบรรยายใต้ภาพ ' + (i + 1)" class="block w-full border-0 border-t border-current/10 bg-transparent px-3 py-2 text-sm outline-none focus:bg-emerald-500/5" @focusin="selected = row.block.id">
                  </div>
                </template>
                <label class="flex min-h-40 shrink-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-emerald-600/30 bg-emerald-500/5 px-4 py-3 text-sm font-bold text-emerald-800 hover:bg-emerald-500/10 dark:text-emerald-200"
                  :class="[{ 'pointer-events-none opacity-50': uploading || !!cropFile }, photos(row.block).length ? 'w-40 snap-start' : 'w-full']">
                  <Plus class="size-5" aria-hidden="true" />{{ uploading ? 'กำลังอัปโหลด…' : 'เพิ่มรูป' }}
                  <span class="text-xs font-normal opacity-70">เลือกได้หลายรูปพร้อมกัน</span>
                  <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" class="sr-only" :disabled="uploading || !!cropFile" @change="addPhotos($event, row.block)">
                </label>
              </div>
            </template>
          </article>
        </template>

        <!-- เพิ่มท้ายเนื้อหา -->
        <div class="rounded-2xl border-2 border-dashed border-emerald-600/30 bg-emerald-500/5 p-4">
          <p class="mb-3 flex items-center gap-2 text-sm font-bold text-emerald-800 dark:text-emerald-200"><Plus class="size-4" aria-hidden="true" />{{ editable.length ? 'เพิ่มต่อท้ายเนื้อหา' : 'เริ่มเขียนเนื้อหา' }}</p>
          <div class="grid gap-2 sm:grid-cols-3">
            <button v-for="kind in (['heading', 'paragraph', 'gallery'] as const)" :key="kind" type="button" class="flex items-center gap-3 rounded-xl border border-current/10 bg-white px-3 py-2.5 text-left hover:border-emerald-500 dark:bg-[#061811]" @click="add(kind, 'end')">
              <span class="flex size-9 shrink-0 items-center justify-center rounded-lg" :class="typeTone(kind)"><component :is="typeIcon(kind)" class="size-4" aria-hidden="true" /></span>
              <span class="min-w-0">
                <span class="block text-sm font-bold">{{ types[kind] }}</span>
                <span class="block text-xs opacity-65">{{ kind === 'heading' ? 'เริ่มบทใหม่ (01, 02…)' : kind === 'paragraph' ? 'ย่อหน้าเนื้อหา' : 'ได้หลายรูป + คำบรรยาย' }}</span>
              </span>
            </button>
          </div>
        </div>
      </section>

      <details v-for="item in bottom" :key="item.id" :data-section="item.id" class="scroll-mt-4 rounded-2xl border border-current/10 bg-white shadow-2xs dark:bg-[#061811]" :open="selected === item.id || undefined">
        <summary class="flex cursor-pointer items-center gap-2.5 px-4 py-3 text-sm font-bold">
          <component :is="topIcons[item.icon || 'info']" class="size-4 opacity-70" aria-hidden="true" />{{ item.label }}
          <span class="text-xs font-normal opacity-60">(ไม่บังคับ · กดเพื่อเปิด)</span>
        </summary>
        <div class="border-t border-current/10 p-4">
          <slot name="panel" :id="item.id" :item="item" />
        </div>
      </details>
    </div>
  </div>
</template>
