<script setup lang="ts">
import {
  Redo2,
  Undo2,
  Save,
  RefreshCw,
  ExternalLink,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  ChevronDown,
  ChevronUp,
  Upload,
  X,
  Building2,
  Network,
  Users,
  Maximize2
} from 'lucide-vue-next'
import {
  mergeOrganizationPage,
  type OrganizationPageContent,
  type OrgDivisionNode,
  type OrgDepartmentNode,
  type OrgIconKey
} from '~/shared/organizationPage'
import { translatedContent } from '~/shared/contentTranslations'
import { notifyContentChanged } from '~/composables/useLiveRefresh'
import { isTypingElement, useUndoHistory } from '~/composables/useUndoHistory'
import { useTheme } from '~/composables/useTheme'
import { compressImageIfNeeded } from '~/shared/compressImage'

const confirmAdminAction = useAdminConfirmation()
const { showToast } = useTheme()

const form = ref<OrganizationPageContent>(mergeOrganizationPage(null))
const language = ref<'th' | 'en' | 'zh'>('th')
const translationSource = computed(() => {
  const { translations: _, ...rest } = form.value
  return rest
})
const preview = computed(() => translatedContent(translationSource.value, form.value.translations, language.value))

const loading = ref(true)
const saving = ref(false)
const mediaBusy = ref(false)
const uploadingKey = ref('')
const framePickers = ref<Record<string, { open: () => void } | null>>({})
const loadError = ref('')
const saveError = ref('')
const savedFromDb = ref(false)
const expandedDivisions = ref<Record<string, boolean>>({})
const fullPreviewOpen = ref(false)

const { canUndo, canRedo, undo, redo, reset, isDirty } = useUndoHistory(form)

const iconOptions: { value: OrgIconKey; label: string }[] = [
  { value: 'Building2', label: 'อาคาร / ผู้บริหาร (Building2)' },
  { value: 'Briefcase', label: 'สายบริหาร (Briefcase)' },
  { value: 'TrendingUp', label: 'การขายและการตลาด (TrendingUp)' },
  { value: 'Cpu', label: 'เทคโนโลยี / สารสนเทศ (Cpu)' },
  { value: 'Users', label: 'บุคลากร / ทีม (Users)' },
  { value: 'UserCheck', label: 'ผู้จัดการทั่วไป (UserCheck)' },
  { value: 'ShoppingCart', label: 'จัดซื้อ / คลัง (ShoppingCart)' },
  { value: 'Calculator', label: 'บัญชี / การเงิน (Calculator)' },
  { value: 'Megaphone', label: 'การตลาด (Megaphone)' },
  { value: 'Award', label: 'ส่งเสริมการขาย / รางวัล (Award)' },
  { value: 'Laptop', label: 'ซอฟต์แวร์ธุรกิจ (Laptop)' },
  { value: 'Layers', label: 'นวัตกรรม (Layers)' },
  { value: 'Network', label: 'เครือข่าย / ดิจิทัล (Network)' },
  { value: 'Server', label: 'ฮาร์ดแวร์ / เซิร์ฟเวอร์ (Server)' },
  { value: 'ShieldCheck', label: 'ความปลอดภัย / มาตรฐาน (ShieldCheck)' }
]

function toggleDivision(id: string) {
  expandedDivisions.value = {
    ...expandedDivisions.value,
    [id]: expandedDivisions.value[id] === false
  }
}

function isDivisionExpanded(id: string) {
  return expandedDivisions.value[id] !== false
}

async function load() {
  loading.value = true
  loadError.value = ''
  try {
    const res = await $fetch<{ data: unknown }>('/api/admin/organization-page')
    savedFromDb.value = Boolean(res?.data)
    form.value = mergeOrganizationPage(res?.data)
  } catch (err: any) {
    loadError.value = 'โหลดข้อมูลไม่สำเร็จ: ' + (err?.data?.statusMessage || err?.statusMessage || 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้')
    form.value = mergeOrganizationPage(null)
  } finally {
    loading.value = false
    await nextTick()
    reset()
  }
}

async function save() {
  if (mediaBusy.value || saving.value) return
  saveError.value = ''
  if (
    !(await confirmAdminAction({
      title: 'ยืนยันการบันทึก',
      message: 'บันทึกหน้าแผนผังการบริหารและอัปเดตข้อมูลบนหน้าเว็บใช่หรือไม่?'
    }))
  ) {
    return
  }
  saving.value = true
  try {
    await $fetch('/api/admin/organization-page', {
      method: 'PUT',
      body: { data: form.value }
    })
    savedFromDb.value = true
    showToast('บันทึกหน้าแผนผังการบริหารเรียบร้อยแล้ว หน้าเว็บจะอัปเดตทันที')
    notifyContentChanged('api::organization-page.organization-page')
    reset()
  } catch (err: any) {
    saveError.value = 'บันทึกไม่สำเร็จ: ' + (err?.data?.statusMessage || err?.data?.message || err?.statusMessage || 'เกิดข้อผิดพลาด')
  } finally {
    saving.value = false
  }
}

async function uploadImage(event: Event, key: string, onSuccess: (url: string) => void) {
  const input = event.target as HTMLInputElement
  const rawFile = input.files?.[0]
  input.value = ''
  if (!rawFile) return

  mediaBusy.value = true
  uploadingKey.value = key
  try {
    const file = await compressImageIfNeeded(rawFile)
    const fd = new FormData()
    fd.append('files', file, file.name)
    const res = await $fetch<{ files?: { url: string }[] }>('/api/admin/upload', {
      method: 'POST',
      body: fd
    })
    const url = res?.files?.[0]?.url
    if (url) {
      onSuccess(url)
      showToast('อัปโหลดรูปภาพสำเร็จ')
      await nextTick()
      framePickers.value[key]?.open()
    }
  } catch (err: any) {
    showToast(err?.data?.statusMessage || 'อัปโหลดรูปภาพไม่สำเร็จ', 'error')
  } finally {
    mediaBusy.value = false
    uploadingKey.value = ''
  }
}

function addResponsibility(list: string[]) {
  list.push('')
}

function removeResponsibility(list: string[], idx: number) {
  list.splice(idx, 1)
}

function addDivision() {
  const id = `div-${Date.now()}`
  const newDiv: OrgDivisionNode = {
    id,
    title: 'สายงานใหม่',
    shortTitle: 'สายงานใหม่',
    en: 'New Division',
    color: '#00C864',
    icon: 'Briefcase',
    image: '',
    desc: '',
    responsibilities: ['หน้าที่ความรับผิดชอบหลัก'],
    departments: []
  }
  form.value.divisions.push(newDiv)
  expandedDivisions.value = { ...expandedDivisions.value, [id]: true }
}

function moveDivision(idx: number, dir: -1 | 1) {
  const next = idx + dir
  if (next < 0 || next >= form.value.divisions.length) return
  const list = form.value.divisions
  ;[list[idx], list[next]] = [list[next], list[idx]]
}

function removeDivision(idx: number) {
  form.value.divisions.splice(idx, 1)
}

function addDepartment(div: OrgDivisionNode) {
  const newDept: OrgDepartmentNode = {
    id: `dept-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    name: 'ฝ่ายงานใหม่',
    en: 'New Department',
    icon: 'Users',
    image: '',
    desc: '',
    responsibilities: ['หน้าที่ความรับผิดชอบของฝ่าย']
  }
  div.departments.push(newDept)
}

function moveDepartment(div: OrgDivisionNode, idx: number, dir: -1 | 1) {
  const next = idx + dir
  if (next < 0 || next >= div.departments.length) return
  const list = div.departments
  ;[list[idx], list[next]] = [list[next], list[idx]]
}

function removeDepartment(div: OrgDivisionNode, idx: number) {
  div.departments.splice(idx, 1)
}

function onKeydown(event: KeyboardEvent) {
  if (!(event.metaKey || event.ctrlKey) || event.altKey || document.querySelector('[role="alertdialog"]')) return
  const key = event.key.toLowerCase()
  const wantsUndo = key === 'z' && !event.shiftKey
  const wantsRedo = (key === 'z' && event.shiftKey) || (key === 'y' && event.ctrlKey && !event.metaKey)
  if (key === 's') {
    event.preventDefault()
    if (!saving.value && !mediaBusy.value) save()
    return
  }
  if (!wantsUndo && !wantsRedo) return
  const focused = document.activeElement
  if (isTypingElement(focused) && !(focused instanceof HTMLInputElement && focused.type === 'color')) return
  event.preventDefault()
  ;(wantsUndo ? undo : redo)()
}

function onBeforeUnload(event: BeforeUnloadEvent) {
  if (isDirty()) event.preventDefault()
}

onMounted(() => {
  load()
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('beforeunload', onBeforeUnload)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('beforeunload', onBeforeUnload)
})

defineEmits<{ back: [] }>()
defineExpose({ isDirty })
</script>

<template>
  <div class="space-y-5">
    <AdminEditorHeader back-label="กลับหน้ารายการ" notifications section="เกี่ยวกับเรา" title="แผนผังการบริหาร" @back="$emit('back')">
      <template #actions>
        <ContentLanguagePicker v-model="language" />
        <button type="button" class="p-2 rounded-xl bg-black/5 dark:bg-white/10 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed" :disabled="!canUndo" title="ย้อนกลับ (Ctrl/⌘ + Z)" aria-label="ย้อนกลับ" @click="undo"><Undo2 class="w-4 h-4" /></button>
        <button type="button" class="p-2 rounded-xl bg-black/5 dark:bg-white/10 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed" :disabled="!canRedo" title="ทำซ้ำ (Ctrl/⌘ + Shift + Z หรือ Ctrl + Y)" aria-label="ทำซ้ำ" @click="redo"><Redo2 class="w-4 h-4" /></button>
        <button type="button" class="p-2 rounded-xl bg-black/5 dark:bg-white/10 cursor-pointer" title="โหลดข้อมูลล่าสุด" aria-label="โหลดข้อมูลล่าสุด" :disabled="loading || saving" @click="load"><RefreshCw class="w-4 h-4" :class="loading && 'animate-spin'" /></button>
        <a href="/about/organization" target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 rounded-xl border border-current/15 px-3 py-2 text-xs font-bold hover:bg-current/5"><ExternalLink class="w-3.5 h-3.5" />ดูหน้าเว็บ</a>
        <button type="button" :disabled="saving || loading || mediaBusy" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#00C864] text-[#022C22] hover:bg-[#00b359] font-bold text-xs cursor-pointer shadow-md disabled:opacity-50" title="บันทึก (Ctrl/⌘ + S)" @click="save">
          <Save class="w-4 h-4" />{{ saving ? 'กำลังบันทึก...' : mediaBusy ? 'กำลังอัปโหลดรูป...' : 'บันทึกและเผยแพร่' }}
        </button>
      </template>
    </AdminEditorHeader>

    <div class="mx-auto max-w-7xl space-y-5 px-5 pb-6 sm:px-8 lg:px-10">
      <p class="text-xs opacity-60">{{ loading ? 'กำลังโหลด…' : savedFromDb ? 'แสดงข้อมูลที่บันทึกไว้ในระบบ' : 'ยังไม่เคยบันทึก: แสดงข้อมูลเริ่มต้นของหน้าเว็บ' }}</p>
      <p v-if="loadError" role="alert" class="rounded-xl bg-amber-500/10 border border-amber-500/30 px-3.5 py-2 text-xs font-bold text-amber-700 dark:text-amber-300">{{ loadError }}</p>
      <p v-if="saveError" role="alert" class="rounded-xl bg-red-500/10 border border-red-500/30 px-3.5 py-2 text-xs font-bold text-red-600 dark:text-red-400">{{ saveError }}</p>

      <AdminContentEditorLayout :loading="loading" preview-label="ABOUT / ORGANIZATION">
        <template #default>
          <ContentTranslationEditor v-if="language !== 'th'" v-model="form.translations" :language="language" :source="translationSource" :disabled="saving" />

          <div v-show="language === 'th'" class="min-w-0 space-y-6">
            <!-- Section 1: Hero -->
            <section class="rounded-2xl border border-current/10 bg-white/80 p-5 shadow-xs dark:bg-slate-900/70 space-y-4">
              <div class="flex items-center gap-2 border-b border-current/10 pb-3">
                <Network class="size-4 text-[#00A854]" />
                <h2 class="text-sm font-black">ส่วนหัวหน้าเว็บ (Hero Banner)</h2>
              </div>

              <div class="grid gap-3 sm:grid-cols-2">
                <label class="space-y-1 text-xs font-bold">
                  <span>หัวข้อหลัก</span>
                  <input v-model="form.heroTitle" type="text" class="w-full rounded-xl border border-current/15 bg-transparent px-3 py-2 text-sm font-normal outline-none focus:border-[#00A854]" />
                </label>
                <label class="space-y-1 text-xs font-bold">
                  <span>ข้อความเน้นสีเขียว</span>
                  <input v-model="form.heroAccent" type="text" class="w-full rounded-xl border border-current/15 bg-transparent px-3 py-2 text-sm font-normal outline-none focus:border-[#00A854]" />
                </label>
              </div>
              <label class="block space-y-1 text-xs font-bold">
                <span>คำอธิบายใต้หัวข้อ</span>
                <textarea v-model="form.heroLead" rows="2" class="w-full rounded-xl border border-current/15 bg-transparent px-3 py-2 text-sm font-normal outline-none focus:border-[#00A854]" />
              </label>
            </section>

            <!-- Section 2: CEO -->
            <section class="rounded-2xl border border-emerald-500/25 bg-emerald-50/40 p-5 shadow-xs dark:bg-emerald-950/20 space-y-4">
              <div class="flex items-center gap-2 border-b border-emerald-500/15 pb-3">
                <Building2 class="size-4 text-[#00A854]" />
                <h2 class="text-sm font-black">ชั้นที่ 1: ผู้บริหารสูงสุด (CEO)</h2>
              </div>

              <div class="flex flex-wrap items-center gap-4">
                <div class="flex size-16 items-center justify-center overflow-hidden rounded-2xl border border-emerald-500/30 bg-white dark:bg-slate-800">
                  <div v-if="form.ceo.image" class="relative size-full"><FramedImage :src="form.ceo.image" alt="CEO" /></div>
                  <Building2 v-else class="size-6 text-emerald-600" />
                </div>
                <div class="flex flex-wrap items-center gap-2">
                  <label class="inline-flex items-center gap-1.5 rounded-xl bg-[#00C864] px-3 py-2 text-xs font-bold text-[#022C22] hover:bg-[#00b359] cursor-pointer">
                    <Upload class="size-3.5" />
                    {{ uploadingKey === 'ceo' ? 'กำลังอัปโหลด...' : 'อัปโหลดรูป CEO' }}
                    <input type="file" accept="image/*" class="hidden" @change="uploadImage($event, 'ceo', url => form.ceo.image = url)" />
                  </label>
                  <AdminImageFramePicker :ref="(el: any) => framePickers.ceo = el" v-model="form.ceo.image" :ratio="1" ratio-label="1:1" frame-name="รูป CEO" where="ของรูปในแผนผังองค์กร (การ์ดและหน้าต่างรายละเอียด)" />
                  <button v-if="form.ceo.image" type="button" class="inline-flex items-center gap-1 rounded-xl border border-red-500/30 px-2.5 py-2 text-xs font-bold text-red-600 hover:bg-red-500/10 cursor-pointer" @click="form.ceo.image = ''">
                    <X class="size-3.5" />ลบรูป
                  </button>
                </div>
              </div>

              <div class="grid gap-3 sm:grid-cols-2">
                <label class="space-y-1 text-xs font-bold">
                  <span>ชื่อตำแหน่ง (ไทย)</span>
                  <input v-model="form.ceo.title" type="text" class="w-full rounded-xl border border-current/15 bg-white/80 dark:bg-slate-900/70 px-3 py-2 text-sm font-normal outline-none focus:border-[#00A854]" />
                </label>
                <label class="space-y-1 text-xs font-bold">
                  <span>ชื่อตำแหน่ง (อังกฤษ)</span>
                  <input v-model="form.ceo.en" type="text" class="w-full rounded-xl border border-current/15 bg-white/80 dark:bg-slate-900/70 px-3 py-2 text-sm font-normal outline-none focus:border-[#00A854]" />
                </label>
                <label class="space-y-1 text-xs font-bold">
                  <span>ป้ายกำกับ (Badge)</span>
                  <input v-model="form.ceo.badge" type="text" class="w-full rounded-xl border border-current/15 bg-white/80 dark:bg-slate-900/70 px-3 py-2 text-sm font-normal outline-none focus:border-[#00A854]" />
                </label>
                <label class="space-y-1 text-xs font-bold">
                  <span>ไอคอนสำรอง</span>
                  <select v-model="form.ceo.icon" class="w-full rounded-xl border border-current/15 bg-white/80 dark:bg-slate-900/70 px-3 py-2 text-xs font-normal outline-none focus:border-[#00A854]">
                    <option v-for="opt in iconOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
                  </select>
                </label>
              </div>

              <label class="block space-y-1 text-xs font-bold">
                <span>บทบาทและคำอธิบาย</span>
                <textarea v-model="form.ceo.desc" rows="2" class="w-full rounded-xl border border-current/15 bg-white/80 dark:bg-slate-900/70 px-3 py-2 text-sm font-normal outline-none focus:border-[#00A854]" />
              </label>

              <div class="space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-bold">หน้าที่ความรับผิดชอบหลัก</span>
                  <button type="button" class="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25 cursor-pointer" @click="addResponsibility(form.ceo.responsibilities)">
                    <Plus class="size-3.5" />เพิ่มข้อ
                  </button>
                </div>
                <div v-for="(_, rIdx) in form.ceo.responsibilities" :key="rIdx" class="flex items-center gap-2">
                  <input v-model="form.ceo.responsibilities[rIdx]" type="text" class="flex-1 rounded-xl border border-current/15 bg-white/80 dark:bg-slate-900/70 px-3 py-1.5 text-xs outline-none focus:border-[#00A854]" />
                  <button type="button" class="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10 cursor-pointer" aria-label="ลบข้อ" @click="removeResponsibility(form.ceo.responsibilities, rIdx)">
                    <Trash2 class="size-3.5" />
                  </button>
                </div>
              </div>
            </section>

            <!-- Section 3: Divisions & Departments -->
            <section class="space-y-4">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <Users class="size-4 text-[#00A854]" />
                  <h2 class="text-sm font-black">ชั้นที่ 2 &amp; 3: สายงาน ({{ form.divisions.length }}) และฝ่ายย่อย</h2>
                </div>
                <button type="button" class="inline-flex items-center gap-1.5 rounded-xl bg-[#00C864] px-3.5 py-2 text-xs font-bold text-[#022C22] hover:bg-[#00b359] cursor-pointer shadow-xs" @click="addDivision">
                  <Plus class="size-3.5" />เพิ่มสายงาน
                </button>
              </div>

              <div
                v-for="(div, divIdx) in form.divisions"
                :key="div.id"
                class="overflow-hidden rounded-2xl border border-current/15 bg-white/85 shadow-xs dark:bg-slate-900/75"
              >
                <div class="h-1.5 w-full" :style="{ backgroundColor: div.color || '#00C864' }" />
                <div class="flex items-center justify-between gap-3 border-b border-current/10 px-4 py-3">
                  <button type="button" class="flex min-w-0 flex-1 items-center gap-2 text-left cursor-pointer" @click="toggleDivision(div.id)">
                    <span class="inline-block size-3 shrink-0 rounded-full" :style="{ backgroundColor: div.color || '#00C864' }" />
                    <span class="truncate text-sm font-black">{{ divIdx + 1 }}. {{ div.title || 'สายงานไม่มีชื่อ' }}</span>
                    <span class="rounded-full bg-black/5 px-2 py-0.5 text-[11px] font-bold dark:bg-white/10">{{ div.departments.length }} ฝ่าย</span>
                    <ChevronUp v-if="isDivisionExpanded(div.id)" class="size-4 shrink-0 opacity-60" />
                    <ChevronDown v-else class="size-4 shrink-0 opacity-60" />
                  </button>
                  <div class="flex items-center gap-1">
                    <button type="button" :disabled="divIdx === 0" class="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30 cursor-pointer" title="เลื่อนขึ้น" @click="moveDivision(divIdx, -1)"><ArrowUp class="size-3.5" /></button>
                    <button type="button" :disabled="divIdx === form.divisions.length - 1" class="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30 cursor-pointer" title="เลื่อนลง" @click="moveDivision(divIdx, 1)"><ArrowDown class="size-3.5" /></button>
                    <button type="button" class="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10 cursor-pointer" title="ลบสายงาน" @click="removeDivision(divIdx)"><Trash2 class="size-3.5" /></button>
                  </div>
                </div>

                <div v-show="isDivisionExpanded(div.id)" class="space-y-4 p-4">
                  <div class="flex flex-wrap items-center gap-3">
                    <div class="flex size-14 items-center justify-center overflow-hidden rounded-xl border border-current/15 bg-slate-50 dark:bg-slate-800">
                      <div v-if="div.image" class="relative size-full"><FramedImage :src="div.image" :alt="div.title" /></div>
                      <Users v-else class="size-5 opacity-40" />
                    </div>
                    <label class="inline-flex items-center gap-1.5 rounded-xl border border-current/15 px-3 py-1.5 text-xs font-bold hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer">
                      <Upload class="size-3.5" />
                      {{ uploadingKey === `div-${div.id}` ? 'กำลังอัปโหลด...' : 'อัปโหลดรูปสายงาน' }}
                      <input type="file" accept="image/*" class="hidden" @change="uploadImage($event, `div-${div.id}`, url => div.image = url)" />
                    </label>
                    <AdminImageFramePicker :ref="(el: any) => framePickers[`div-${div.id}`] = el" v-model="div.image" :ratio="1" ratio-label="1:1" frame-name="รูปสายงาน" where="ของรูปในแผนผังองค์กร (การ์ดและหน้าต่างรายละเอียด)" />
                    <button v-if="div.image" type="button" class="inline-flex items-center gap-1 rounded-xl border border-red-500/30 px-2.5 py-1.5 text-xs font-bold text-red-600 hover:bg-red-500/10 cursor-pointer" @click="div.image = ''">
                      <X class="size-3.5" />ลบรูป
                    </button>
                  </div>

                  <div class="grid gap-3 sm:grid-cols-2">
                    <label class="space-y-1 text-xs font-bold">
                      <span>ชื่อสายงาน (ไทย)</span>
                      <input v-model="div.title" type="text" class="w-full rounded-xl border border-current/15 bg-transparent px-3 py-2 text-xs font-normal outline-none focus:border-[#00A854]" />
                    </label>
                    <label class="space-y-1 text-xs font-bold">
                      <span>ชื่อย่อสายงาน (สำหรับปุ่มกรอง)</span>
                      <input v-model="div.shortTitle" type="text" class="w-full rounded-xl border border-current/15 bg-transparent px-3 py-2 text-xs font-normal outline-none focus:border-[#00A854]" />
                    </label>
                    <label class="space-y-1 text-xs font-bold">
                      <span>ชื่อตำแหน่ง (อังกฤษ)</span>
                      <input v-model="div.en" type="text" class="w-full rounded-xl border border-current/15 bg-transparent px-3 py-2 text-xs font-normal outline-none focus:border-[#00A854]" />
                    </label>
                    <div class="grid grid-cols-2 gap-2">
                      <label class="space-y-1 text-xs font-bold">
                        <span>สีประจำสายงาน</span>
                        <div class="flex items-center gap-2">
                          <input v-model="div.color" type="color" class="h-8 w-10 cursor-pointer rounded border border-current/15 bg-transparent" />
                          <input v-model="div.color" type="text" class="w-full rounded-xl border border-current/15 bg-transparent px-2 py-1.5 text-xs font-normal outline-none" />
                        </div>
                      </label>
                      <label class="space-y-1 text-xs font-bold">
                        <span>ไอคอน</span>
                        <select v-model="div.icon" class="w-full rounded-xl border border-current/15 bg-transparent px-2 py-1.5 text-xs font-normal outline-none">
                          <option v-for="opt in iconOptions" :key="opt.value" :value="opt.value">{{ opt.value }}</option>
                        </select>
                      </label>
                    </div>
                  </div>

                  <label class="block space-y-1 text-xs font-bold">
                    <span>คำอธิบายสายงาน</span>
                    <textarea v-model="div.desc" rows="2" class="w-full rounded-xl border border-current/15 bg-transparent px-3 py-2 text-xs font-normal outline-none focus:border-[#00A854]" />
                  </label>

                  <div class="space-y-2">
                    <div class="flex items-center justify-between">
                      <span class="text-xs font-bold">หน้าที่ของสายงาน</span>
                      <button type="button" class="inline-flex items-center gap-1 rounded-lg bg-black/5 dark:bg-white/10 px-2 py-1 text-[11px] font-bold cursor-pointer" @click="addResponsibility(div.responsibilities)">
                        <Plus class="size-3" />เพิ่มข้อ
                      </button>
                    </div>
                    <div v-for="(_, rIdx) in div.responsibilities" :key="rIdx" class="flex items-center gap-2">
                      <input v-model="div.responsibilities[rIdx]" type="text" class="flex-1 rounded-xl border border-current/15 bg-transparent px-3 py-1.5 text-xs outline-none focus:border-[#00A854]" />
                      <button type="button" class="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10 cursor-pointer" @click="removeResponsibility(div.responsibilities, rIdx)"><Trash2 class="size-3.5" /></button>
                    </div>
                  </div>

                  <!-- Departments inside division -->
                  <div class="space-y-3 border-t border-current/10 pt-4">
                    <div class="flex items-center justify-between">
                      <span class="text-xs font-black">ฝ่ายงานในสายงานนี้ ({{ div.departments.length }})</span>
                      <button type="button" class="inline-flex items-center gap-1 rounded-xl bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25 cursor-pointer" @click="addDepartment(div)">
                        <Plus class="size-3.5" />เพิ่มฝ่ายงาน
                      </button>
                    </div>

                    <div
                      v-for="(dept, dIdx) in div.departments"
                      :key="dept.id"
                      class="rounded-xl border border-current/10 bg-slate-50/70 p-3.5 dark:bg-slate-950/50 space-y-3"
                    >
                      <div class="flex items-center justify-between gap-2">
                        <span class="text-xs font-black">{{ dIdx + 1 }}. {{ dept.name || 'ฝ่ายงานไม่มีชื่อ' }}</span>
                        <div class="flex items-center gap-1">
                          <button type="button" :disabled="dIdx === 0" class="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30 cursor-pointer" @click="moveDepartment(div, dIdx, -1)"><ArrowUp class="size-3" /></button>
                          <button type="button" :disabled="dIdx === div.departments.length - 1" class="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30 cursor-pointer" @click="moveDepartment(div, dIdx, 1)"><ArrowDown class="size-3" /></button>
                          <button type="button" class="p-1 rounded text-red-500 hover:bg-red-500/10 cursor-pointer" @click="removeDepartment(div, dIdx)"><Trash2 class="size-3" /></button>
                        </div>
                      </div>

                      <div class="flex flex-wrap items-center gap-2.5">
                        <div class="flex size-10 items-center justify-center overflow-hidden rounded-lg border border-current/15 bg-white dark:bg-slate-800">
                          <div v-if="dept.image" class="relative size-full"><FramedImage :src="dept.image" :alt="dept.name" /></div>
                          <Users v-else class="size-4 opacity-40" />
                        </div>
                        <label class="inline-flex items-center gap-1 rounded-lg border border-current/15 px-2.5 py-1 text-[11px] font-bold hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer">
                          <Upload class="size-3" />
                          {{ uploadingKey === `dept-${dept.id}` ? 'กำลังอัปโหลด...' : 'อัปโหลดรูป' }}
                          <input type="file" accept="image/*" class="hidden" @change="uploadImage($event, `dept-${dept.id}`, url => dept.image = url)" />
                        </label>
                        <AdminImageFramePicker :ref="(el: any) => framePickers[`dept-${dept.id}`] = el" v-model="dept.image" :ratio="1" ratio-label="1:1" frame-name="รูปแผนก" where="ของรูปในแผนผังองค์กร (การ์ดและหน้าต่างรายละเอียด)" />
                        <button v-if="dept.image" type="button" class="inline-flex items-center gap-1 rounded-lg border border-red-500/30 px-2 py-1 text-[11px] font-bold text-red-600 cursor-pointer" @click="dept.image = ''">ลบรูป</button>
                      </div>

                      <div class="grid gap-2.5 sm:grid-cols-3">
                        <label class="space-y-1 text-[11px] font-bold">
                          <span>ชื่อฝ่าย</span>
                          <input v-model="dept.name" type="text" class="w-full rounded-lg border border-current/15 bg-white/80 dark:bg-slate-900 px-2.5 py-1.5 text-xs font-normal outline-none focus:border-[#00A854]" />
                        </label>
                        <label class="space-y-1 text-[11px] font-bold">
                          <span>ชื่อภาษาอังกฤษ / รอง</span>
                          <input v-model="dept.en" type="text" class="w-full rounded-lg border border-current/15 bg-white/80 dark:bg-slate-900 px-2.5 py-1.5 text-xs font-normal outline-none focus:border-[#00A854]" />
                        </label>
                        <label class="space-y-1 text-[11px] font-bold">
                          <span>ไอคอน</span>
                          <select v-model="dept.icon" class="w-full rounded-lg border border-current/15 bg-white/80 dark:bg-slate-900 px-2 py-1.5 text-xs font-normal outline-none">
                            <option v-for="opt in iconOptions" :key="opt.value" :value="opt.value">{{ opt.value }}</option>
                          </select>
                        </label>
                      </div>

                      <label class="block space-y-1 text-[11px] font-bold">
                        <span>คำอธิบายฝ่าย</span>
                        <textarea v-model="dept.desc" rows="2" class="w-full rounded-lg border border-current/15 bg-white/80 dark:bg-slate-900 px-2.5 py-1.5 text-xs font-normal outline-none focus:border-[#00A854]" />
                      </label>

                      <div class="space-y-1.5">
                        <div class="flex items-center justify-between">
                          <span class="text-[11px] font-bold">หน้าที่รับผิดชอบ</span>
                          <button type="button" class="inline-flex items-center gap-1 rounded bg-black/5 dark:bg-white/10 px-2 py-0.5 text-[11px] font-bold cursor-pointer" @click="addResponsibility(dept.responsibilities)">
                            <Plus class="size-3" />เพิ่มข้อ
                          </button>
                        </div>
                        <div v-for="(_, rIdx) in dept.responsibilities" :key="rIdx" class="flex items-center gap-1.5">
                          <input v-model="dept.responsibilities[rIdx]" type="text" class="flex-1 rounded-lg border border-current/15 bg-white/80 dark:bg-slate-900 px-2.5 py-1 text-xs outline-none focus:border-[#00A854]" />
                          <button type="button" class="p-1 rounded text-red-500 hover:bg-red-500/10 cursor-pointer" @click="removeResponsibility(dept.responsibilities, rIdx)"><Trash2 class="size-3" /></button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </template>

        <template #preview>
          <div class="flex items-center justify-between gap-2">
            <span class="text-[11px] font-bold opacity-70">พรีวิวเรียลไทม์ (คลิกขยายเพื่อดูแบบ 3 คอลัมน์เต็มจอ)</span>
            <button
              type="button"
              class="inline-flex items-center gap-1.5 rounded-xl bg-[#00C864] px-3 py-1.5 text-xs font-bold text-[#022C22] shadow-xs hover:bg-[#00b359] cursor-pointer"
              @click="fullPreviewOpen = true"
            >
              <Maximize2 class="size-3.5" />ขยายเต็มจอ
            </button>
          </div>
          <div class="space-y-3 rounded-2xl border border-current/10 bg-slate-50/70 p-3 dark:bg-slate-950/60">
            <OrgChartView :content="preview" compact />
          </div>
          <a href="/about/organization" target="_blank" rel="noopener" class="flex items-center justify-center rounded-xl border border-current/15 px-3 py-2 text-xs font-bold hover:border-[#00A854] hover:text-[#00A854]">เปิดดูหน้าจริงบนเว็บ (ข้อมูลที่บันทึกล่าสุด) ↗</a>
        </template>
      </AdminContentEditorLayout>
    </div>

    <!-- Full-screen Real-time Preview Modal -->
    <Teleport to="body">
      <div
        v-if="fullPreviewOpen"
        class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
        @click.self="fullPreviewOpen = false"
      >
        <div class="flex max-h-[92dvh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
          <div class="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
            <div class="flex items-center gap-2">
              <Network class="size-4 text-[#00A854]" />
              <h3 class="text-sm font-black">พรีวิวแผนผังการบริหารแบบเต็มหน้าจอ (เรียลไทม์)</h3>
            </div>
            <button
              type="button"
              class="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800 cursor-pointer"
              @click="fullPreviewOpen = false"
            >
              <X class="size-4" />ปิด
            </button>
          </div>
          <div class="overflow-y-auto p-5">
            <OrgChartView :content="preview" />
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
