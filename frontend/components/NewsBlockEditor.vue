<script setup lang="ts" generic="T extends NewsBlock | ProductSection">
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ChevronDown, ChevronLeft, ChevronRight, CircleCheck, CreditCard, GripVertical, Heading, Image as ImageIcon, Plus, Search, Settings2, Trash2, Type, AlignLeft } from 'lucide-vue-next'
import { blankBlock, blankMedia, type NewsBlock } from '~/shared/newsBlocks'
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
const panel = ref<HTMLElement | null>(null)
const dragged = shallowRef<T | null>(null)
const outlineOpen = ref(false)
const addOpen = ref(false)
const addMenu = ref<HTMLElement | null>(null)
function toggleAdd() {
  addOpen.value = !addOpen.value
  if (addOpen.value) nextTick(() => addMenu.value?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }))
}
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
const outline = computed(() => {
  let number = 0
  let parent: { number: number; title: string } | null = null
  return editable.value.map(block => {
    if (block.type === 'heading') {
      number += 1
      parent = { number, title: plain(block.data.title) }
      return { block, number, parent: null as typeof parent }
    }
    return { block, number: 0, parent }
  })
})
const pad = (n: number) => String(n).padStart(2, '0')
function plain(value: string) {
  return (value || '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\{[^}]*\}/g, '').replace(/[*_~`#>]/g, '').replace(/\s+/g, ' ').trim()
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

const order = computed(() => [...props.top.map(item => item.id), ...editable.value.map(block => block.id), ...props.bottom.map(item => item.id)])
const current = computed(() => editable.value.find(block => block.id === selected.value) || null)
const currentItem = computed(() => [...props.top, ...props.bottom].find(item => item.id === selected.value) || null)
const currentInfo = computed(() => outline.value.find(row => row.block === current.value) || null)
const position = computed(() => order.value.indexOf(selected.value))
const selectedLabel = computed(() => current.value
  ? (current.value.type === 'heading' ? pad(currentInfo.value?.number || 0) + ' ' : '') + rowLabel(current.value)
  : currentItem.value?.label || '')

// ถ้ายังไม่ได้เลือก หรือส่วนที่เลือกถูกลบไปแล้ว ให้กลับไปรายการแรก
watch(order, ids => {
  if (!ids.includes(selected.value)) selected.value = ids[0] || ''
}, { immediate: true })

function select(id: string) {
  if (!id) return
  selected.value = id
  outlineOpen.value = false
  addOpen.value = false
  nextTick(() => {
    // จอเล็กเลื่อนกลับไปที่ปุ่มเลือกส่วน จอใหญ่เลื่อนไปหัวของส่วนที่เลือก
    const anchor = window.innerWidth < (props.wide ? 1024 : 1536) ? editor.value : panel.value
    const scroller = anchor?.parentElement?.closest<HTMLElement>('[data-news-editor-scroll]')
    if (!anchor || !scroller) return
    const gap = anchor.getBoundingClientRect().top - scroller.getBoundingClientRect().top
    if (gap < 0) scroller.scrollTop += gap - 16
  })
}
function step(direction: -1 | 1) {
  select(order.value[position.value + direction] || '')
}

function add(type: EditableType, parent?: T) {
  const block = props.createBlock ? props.createBlock(type) : blankBlock(type) as T
  let index = blocks.value.length
  const anchor = parent || current.value
  if (anchor) {
    const start = blocks.value.indexOf(anchor)
    if (parent) {
      // ใส่ไว้ท้ายหัวข้อนั้น ก่อนหัวข้อถัดไป
      const next = blocks.value.findIndex((item, i) => i > start && item.visible && item.type === 'heading')
      index = next >= 0 ? next : blocks.value.length
    } else if (start >= 0) {
      index = start + 1
    }
  }
  blocks.value.splice(index, 0, block)
  select(block.id)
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

const typeIcon = (type: string) => type === 'heading' ? Heading : type === 'paragraph' ? AlignLeft : ImageIcon
const typeTone = (type: string) => type === 'heading'
  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
  : type === 'paragraph'
    ? 'bg-slate-500/10 text-slate-700 dark:text-slate-300'
    : 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
</script>

<template>
  <div ref="editor" class="relative grid grid-cols-[minmax(0,1fr)] gap-4" :class="wide ? 'lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:items-start' : '2xl:grid-cols-[15.5rem_minmax(0,1fr)] 2xl:items-start'" :aria-busy="uploading">
    <OperationLoadingOverlay :message="uploading ? 'กำลังอัปโหลดรูปประกอบ…' : ''" />

    <!-- มือถือ/จอเล็ก: ปุ่มบอกว่ากำลังแก้ส่วนไหน กดเพื่อเปิดสารบัญ -->
    <button type="button" class="flex w-full items-center gap-3 rounded-2xl border border-current/15 bg-white px-3.5 py-2.5 text-left shadow-2xs dark:bg-[#061811]" :class="wide ? 'lg:hidden' : '2xl:hidden'"
      :aria-expanded="outlineOpen" aria-controls="news-outline" @click="outlineOpen = !outlineOpen">
      <span class="min-w-0 flex-1">
        <span class="block truncate text-sm font-bold">{{ selectedLabel }}</span>
        <span class="block text-xs opacity-65">ส่วนที่ {{ position + 1 }} จาก {{ order.length }} · กดเพื่อเลือกส่วนอื่น</span>
      </span>
      <ChevronDown class="size-5 shrink-0 transition-transform" :class="{ 'rotate-180': outlineOpen }" aria-hidden="true" />
    </button>

    <!-- สารบัญ -->
    <nav id="news-outline" aria-label="สารบัญ" data-news-editor-scroll
      class="rounded-2xl border border-current/10 bg-white p-2 shadow-2xs dark:bg-[#061811]"
      :class="[wide ? 'lg:sticky lg:top-0 lg:block lg:max-h-[calc(100vh-11rem)] lg:overflow-y-auto' : '2xl:sticky 2xl:top-0 2xl:block 2xl:max-h-[calc(100vh-11rem)] 2xl:overflow-y-auto', { hidden: !outlineOpen }]">
      <p class="hidden px-2 pb-1 pt-1.5 text-[11px] opacity-60" :class="wide ? 'lg:block' : '2xl:block'">กดเพื่อแก้ · ลาก <GripVertical class="inline size-3" aria-hidden="true" /> เพื่อย้าย</p>
      <template v-if="top.length">
        <p class="px-2 pb-1 pt-2.5 text-[11px] font-extrabold uppercase tracking-wide opacity-55">{{ topLabel }}</p>
        <button v-for="item in top" :key="item.id" type="button" :aria-current="selected === item.id ? 'true' : undefined"
          class="relative flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left text-sm transition-colors"
          :class="selected === item.id ? 'bg-emerald-500/15 font-bold text-emerald-800 dark:text-emerald-200' : 'bg-transparent hover:bg-current/5'"
          @click="select(item.id)">
          <span class="flex size-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300">
            <component :is="topIcons[item.icon || 'info']" class="size-4" aria-hidden="true" />
          </span>
          <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
          <span v-if="item.warn" class="size-2 shrink-0 rounded-full bg-amber-500" :title="item.warn"><span class="sr-only">{{ item.warn }}</span></span>
          <CircleCheck v-else class="size-4 shrink-0 text-emerald-600" aria-label="ครบแล้ว" />
        </button>
      </template>

      <p class="px-2 pb-1 pt-3 text-[11px] font-extrabold uppercase tracking-wide opacity-55">{{ contentLabel }}</p>
      <p v-if="!editable.length" class="px-2 py-2 text-xs opacity-70">ยังไม่มีเนื้อหา กดปุ่ม "+ เพิ่ม" ด้านล่าง</p>
      <div v-for="row in outline" :key="row.block.id" class="relative" :data-news-block="row.block.id">
        <div v-if="target?.block === row.block" class="pointer-events-none absolute inset-x-1 z-10 h-0.5 rounded bg-emerald-600" :class="target.after ? '-bottom-px' : '-top-px'" />
        <div class="flex items-center rounded-xl transition-colors"
          :class="[selected === row.block.id ? 'bg-emerald-500/15 font-bold text-emerald-800 dark:text-emerald-200' : 'hover:bg-current/5', { 'opacity-40': dragged === row.block }]">
          <span class="flex h-9 w-5 shrink-0 cursor-grab touch-none items-center justify-center opacity-40 hover:opacity-90 active:cursor-grabbing"
            title="กดค้างแล้วลากเพื่อย้าย" aria-hidden="true"
            @pointerdown="startDrag($event, row.block)" @pointermove="moveDrag" @pointerup="dropBlock"
            @pointercancel="endDrag" @lostpointercapture="endDrag"><GripVertical class="size-3.5" /></span>
          <button type="button" class="flex min-w-0 flex-1 items-center gap-2.5 bg-transparent py-1.5 pr-2 text-left text-sm" :class="{ 'pl-4': row.parent }"
            :aria-current="selected === row.block.id ? 'true' : undefined" @click="select(row.block.id)">
            <span class="flex size-7 shrink-0 items-center justify-center rounded-lg" :class="typeTone(row.block.type)">
              <component :is="typeIcon(row.block.type)" class="size-4" aria-hidden="true" />
            </span>
            <span class="min-w-0 flex-1 truncate" :class="{ 'font-semibold': row.block.type === 'heading' }">
              <span v-if="row.block.type === 'heading'" class="mr-1 font-mono text-emerald-700 dark:text-emerald-300">{{ pad(row.number) }}</span>{{ rowLabel(row.block) }}
            </span>
            <span v-if="warnOf(row.block)" class="size-2 shrink-0 rounded-full bg-amber-500" :title="warnOf(row.block)"><span class="sr-only">{{ warnOf(row.block) }}</span></span>
          </button>
        </div>
      </div>

      <div class="relative px-1 pb-1 pt-2">
        <button type="button" class="flex h-11 w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-emerald-600/30 bg-emerald-500/5 text-sm font-bold text-emerald-800 hover:bg-emerald-500/10 dark:text-emerald-200"
          :aria-expanded="addOpen" @click="toggleAdd">
          <Plus class="size-4" aria-hidden="true" />เพิ่มหัวข้อ / ข้อความ / รูป
        </button>
        <div v-if="addOpen" ref="addMenu" class="mt-2 space-y-1 rounded-xl border border-current/10 bg-white p-1.5 shadow-lg dark:bg-[#0a2219]">
          <p class="px-2 pb-1 pt-0.5 text-[11px] opacity-65">{{ current ? 'จะเพิ่มต่อจากส่วนที่เลือกอยู่' : 'จะเพิ่มไว้ท้ายเนื้อหา' }}</p>
          <button v-for="kind in (['heading', 'paragraph', 'gallery'] as const)" :key="kind" type="button" class="flex w-full items-center gap-3 rounded-lg bg-transparent px-2 py-2 text-left hover:bg-current/5" @click="add(kind)">
            <span class="flex size-8 shrink-0 items-center justify-center rounded-lg" :class="typeTone(kind)"><component :is="typeIcon(kind)" class="size-4" aria-hidden="true" /></span>
            <span class="min-w-0">
              <span class="block text-sm font-bold">{{ types[kind] }}</span>
              <span class="block text-xs opacity-65">{{ kind === 'heading' ? 'เริ่มบทใหม่ มีเลข 01, 02 ให้' : kind === 'paragraph' ? 'ย่อหน้าเนื้อหา ทำตัวหนา/ลิงก์/รายการได้' : 'เลือกได้หลายรูป พร้อมคำบรรยาย' }}</span>
            </span>
          </button>
        </div>
      </div>

      <template v-if="bottom.length">
        <p class="px-2 pb-1 pt-3 text-[11px] font-extrabold uppercase tracking-wide opacity-55">{{ bottomLabel }}</p>
        <button v-for="item in bottom" :key="item.id" type="button" :aria-current="selected === item.id ? 'true' : undefined"
          class="flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left text-sm transition-colors"
          :class="selected === item.id ? 'bg-emerald-500/15 font-bold text-emerald-800 dark:text-emerald-200' : 'bg-transparent hover:bg-current/5'"
          @click="select(item.id)">
          <span class="flex size-7 shrink-0 items-center justify-center rounded-lg bg-slate-500/10 text-slate-700 dark:text-slate-300">
            <component :is="topIcons[item.icon || 'info']" class="size-4" aria-hidden="true" />
          </span>
          <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
        </button>
      </template>
    </nav>

    <!-- ส่วนที่กำลังแก้ -->
    <section ref="panel" class="min-w-0 scroll-mt-4 space-y-4" aria-live="polite">
      <p v-if="error" role="alert" class="rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-600">{{ error }}</p>

      <template v-if="current">
        <div class="flex flex-wrap items-center gap-3">
          <span class="flex size-11 shrink-0 items-center justify-center rounded-xl" :class="typeTone(current.type)">
            <component :is="typeIcon(current.type)" class="size-5" aria-hidden="true" />
          </span>
          <div class="min-w-0 flex-1">
            <h3 class="text-lg font-extrabold leading-snug">
              <template v-if="current.type === 'heading'">หัวข้อ {{ pad(currentInfo?.number || 0) }}</template>
              <template v-else-if="current.type === 'paragraph'">ข้อความ</template>
              <template v-else>รูปภาพ ({{ photos(current).length }} รูป)</template>
            </h3>
            <p class="text-xs opacity-70">
              <template v-if="current.type === 'heading'">เริ่มบทใหม่ ชื่อนี้จะเป็นหัวข้อใหญ่และปุ่มลัดด้านบนของหน้า</template>
              <template v-else-if="currentInfo?.parent">อยู่ใต้หัวข้อ {{ pad(currentInfo.parent.number) }} {{ currentInfo.parent.title }}</template>
              <template v-else>อยู่ก่อนหัวข้อแรก</template>
            </p>
          </div>
          <div class="flex w-full flex-wrap gap-1.5 sm:w-auto">
            <button type="button" :class="button" class="flex-1 justify-center sm:flex-none" :disabled="editable.indexOf(current) === 0 || uploading" @click="move(current, -1)"><ArrowUp class="size-3.5" aria-hidden="true" />ย้ายขึ้น</button>
            <button type="button" :class="button" class="flex-1 justify-center sm:flex-none" :disabled="editable.indexOf(current) === editable.length - 1 || uploading" @click="move(current, 1)"><ArrowDown class="size-3.5" aria-hidden="true" />ย้ายลง</button>
            <button type="button" :class="button" class="flex-1 justify-center text-red-600 hover:bg-red-500/10 sm:flex-none" :disabled="uploading || (!!cropFile && cropTarget === current)" @click="remove(current)"><Trash2 class="size-3.5" aria-hidden="true" />ลบส่วนนี้</button>
          </div>
        </div>

        <div class="rounded-2xl border border-current/10 bg-white p-4 shadow-2xs dark:bg-[#061811] sm:p-5">
          <template v-if="current.type === 'heading'">
            <label :for="'news-edit-' + current.id" class="mb-1.5 block text-sm font-bold">ชื่อหัวข้อ</label>
            <AdminRichTextEditor :id="'news-edit-' + current.id" v-model="current.data.title" toolbar :rows="1" :maxlength="200" single-line aria-label="ชื่อหัวข้อ" placeholder="เช่น ความเป็นมาของโครงการ" />
            <div class="mt-4 flex flex-wrap gap-2 border-t border-current/10 pt-4">
              <span class="w-full text-xs opacity-70">เพิ่มเนื้อหาในหัวข้อนี้</span>
              <button type="button" :class="button" @click="add('paragraph', current)"><Plus class="size-3.5" aria-hidden="true" />ข้อความ</button>
              <button type="button" :class="button" @click="add('gallery', current)"><Plus class="size-3.5" aria-hidden="true" />รูปภาพ</button>
            </div>
          </template>

          <template v-else-if="current.type === 'paragraph'">
            <label :for="'news-edit-' + current.id" class="mb-1.5 block text-sm font-bold">ข้อความ</label>
            <AdminRichTextEditor :id="'news-edit-' + current.id" v-model="current.data.text" toolbar :rows="8" :maxlength="20000" aria-label="ข้อความ" placeholder="พิมพ์เนื้อหาที่นี่" list links />
            <p class="mt-2 text-xs opacity-65">คลุมข้อความแล้วกดปุ่มด้านบนเพื่อทำตัวหนา ใส่ลิงก์ หรือทำเป็นรายการ</p>
          </template>

          <template v-else>
            <div v-if="cropFile && cropTarget === current" class="mb-4">
              <p v-if="cropFiles.length > 1" class="text-xs">รูปที่ {{ cropIndex + 1 }} จาก {{ cropFiles.length }}</p>
              <CoverImageCropper :key="cropIndex" :file="cropFile" :busy="uploading" @apply="nextCrop" @cancel="nextCrop()" />
            </div>
            <div v-if="photos(current).length" class="grid gap-4 sm:grid-cols-2">
              <template v-for="(photo, i) in current.data.media" :key="photo.url + i">
                <div v-if="photo.url" class="min-w-0 overflow-hidden rounded-xl border border-current/10">
                  <div class="relative bg-black/[0.04] dark:bg-white/5">
                    <img :src="resolveNewsImage(photo.url, strapiUrl)" alt="" class="h-48 w-full object-contain">
                    <span class="absolute left-2 top-2 rounded-md bg-emerald-950/80 px-2 py-0.5 text-xs font-bold text-white">รูปที่ {{ i + 1 }}</span>
                    <div class="absolute right-2 top-2 flex gap-1">
                      <button type="button" class="flex size-8 items-center justify-center rounded-lg bg-white/95 text-slate-800 shadow-sm disabled:opacity-30" :disabled="i === 0 || uploading" :aria-label="'เลื่อนรูปที่ ' + (i + 1) + ' ไปก่อนหน้า'" title="เลื่อนไปก่อนหน้า" @click="movePhoto(current, i, -1)"><ArrowLeft class="size-4" /></button>
                      <button type="button" class="flex size-8 items-center justify-center rounded-lg bg-white/95 text-slate-800 shadow-sm disabled:opacity-30" :disabled="i === current.data.media.length - 1 || uploading" :aria-label="'เลื่อนรูปที่ ' + (i + 1) + ' ไปถัดไป'" title="เลื่อนไปถัดไป" @click="movePhoto(current, i, 1)"><ArrowRight class="size-4" /></button>
                      <button type="button" class="flex size-8 items-center justify-center rounded-lg bg-white/95 text-red-600 shadow-sm" :disabled="uploading" :aria-label="'ลบรูปที่ ' + (i + 1)" title="ลบรูป" @click="current.data.media.splice(i, 1)"><Trash2 class="size-4" /></button>
                    </div>
                  </div>
                  <div class="space-y-1.5 p-3">
                    <p class="text-xs font-bold">คำบรรยายใต้ภาพ <span class="font-normal opacity-60">(ไม่บังคับ)</span></p>
                    <AdminRichTextEditor v-model="photo.caption" toolbar :rows="2" :maxlength="500" placeholder="พิมพ์คำบรรยาย…" :aria-label="'คำบรรยายใต้ภาพ ' + (i + 1)" />
                  </div>
                </div>
              </template>
            </div>
            <label class="mt-4 flex min-h-16 cursor-pointer flex-wrap items-center justify-center gap-x-2.5 gap-y-1 rounded-xl border-2 border-dashed border-emerald-600/30 bg-emerald-500/5 px-4 py-3 text-sm font-bold text-emerald-800 hover:bg-emerald-500/10 dark:text-emerald-200"
              :class="{ 'pointer-events-none opacity-50': uploading || !!cropFile }">
              <Plus class="size-5" aria-hidden="true" />{{ uploading ? 'กำลังอัปโหลด…' : 'เพิ่มรูป' }}
              <span class="text-xs font-normal opacity-70">เลือกได้หลายรูปพร้อมกัน</span>
              <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" class="sr-only" :disabled="uploading || !!cropFile" @change="addPhotos($event, current)">
            </label>
          </template>
        </div>
      </template>

      <template v-else-if="currentItem">
        <slot name="panel" :id="currentItem.id" :item="currentItem" />
      </template>

      <div class="flex items-center justify-between gap-2">
        <button type="button" :class="button" :disabled="position <= 0" @click="step(-1)"><ChevronLeft class="size-4" aria-hidden="true" />ส่วนก่อนหน้า</button>
        <button type="button" :class="button" :disabled="position >= order.length - 1" @click="step(1)">ส่วนถัดไป<ChevronRight class="size-4" aria-hidden="true" /></button>
      </div>
    </section>
  </div>
</template>
