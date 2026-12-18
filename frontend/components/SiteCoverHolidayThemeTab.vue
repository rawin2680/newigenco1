<script setup lang="ts">
import { ArrowLeft, Calendar, CheckCircle2, Droplets, Gift, ImagePlus, Info, MoreHorizontal, Palette, Plus, Ribbon, Save, Sparkles, Trash2 } from 'lucide-vue-next'
import type { HolidayThemeConfig, HolidayThemeItem } from '~/shared/siteCover'

const props = defineProps<{
  modelValue: HolidayThemeConfig
  busy?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: HolidayThemeConfig]
  save: [value: HolidayThemeConfig]
}>()

const local = ref<HolidayThemeConfig>(JSON.parse(JSON.stringify(props.modelValue)))
watch(() => props.modelValue, (next) => {
  local.value = JSON.parse(JSON.stringify(next))
}, { deep: true })

const activeTheme = computed(() =>
  local.value.themes.find(t => t.id === local.value.activeThemeId) || local.value.themes[0]
)

const scheduledThemes = computed(() =>
  local.value.themes.filter(t => t.id !== 'normal')
)

const route = useRoute()
const router = useRouter()

const editingTheme = ref<HolidayThemeItem | null>(null)
const editingIsNew = ref(false)
const uploadingImage = ref(false)
const uploadError = ref('')

function syncThemeFromRoute() {
  const tid = typeof route.query.themeId === 'string' ? route.query.themeId : ''
  if (!tid) {
    editingTheme.value = null
    return
  }
  uploadError.value = ''
  if (tid === 'new') {
    editingIsNew.value = true
    editingTheme.value = {
      id: `custom-${Date.now().toString(36)}`,
      name: '',
      description: 'ธีมพิเศษที่กำหนดเอง',
      bannerText: '',
      accentColor: '#00C864',
      surfaceGradient: 'linear-gradient(135deg, #022C22 0%, #00C864 100%)',
      backgroundImage: '',
      grayscale: false,
      isCustom: true,
      startAt: '',
      endAt: ''
    }
    return
  }
  const found = local.value.themes.find(t => t.id === tid)
  if (found) {
    editingIsNew.value = false
    editingTheme.value = JSON.parse(JSON.stringify(found))
  } else {
    editingTheme.value = null
  }
}

watch(() => [route.query.themeId, local.value.themes.length] as const, syncThemeFromRoute, { immediate: true })

async function onBackgroundImageChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  const target = editingTheme.value
  if (!file || !target || uploadingImage.value) return
  uploadError.value = ''
  if (file.size > 8 * 1024 * 1024) {
    uploadError.value = 'ไฟล์รูปภาพต้องมีขนาดไม่เกิน 8 MB'
    return
  }
  uploadingImage.value = true
  try {
    const body = new FormData()
    body.append('files', file)
    const [uploaded] = await $fetch<{ url: string }[]>('/api/admin/upload', { method: 'POST', body })
    if (!uploaded?.url) throw new Error('Missing uploaded URL')
    if (editingTheme.value === target) target.backgroundImage = uploaded.url
  } catch (e) {
    const res = (e as { data?: { statusMessage?: string; message?: string } }).data
    uploadError.value = res?.statusMessage || res?.message || 'อัปโหลดรูปภาพไม่สำเร็จ'
  } finally {
    uploadingImage.value = false
  }
}

function themeIcon(id: string) {
  if (id === 'newyear') return Gift
  if (id === 'songkran') return Droplets
  if (id === 'mourning') return Ribbon
  if (id === 'normal') return Sparkles
  return Palette
}

function selectTheme(id: string) {
  local.value.activeThemeId = id
  emit('update:modelValue', local.value)
}

function toLocal(iso: string) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function fromLocal(val: string) {
  return val ? new Date(val).toISOString() : ''
}

function formatThaiRange(startAt: string, endAt: string) {
  if (!startAt && !endAt) return 'ยังไม่ได้กำหนดวัน–เวลา'
  const fmt = (iso: string) => iso
    ? new Date(iso).toLocaleString('th-TH', { day: 'numeric', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit' })
    : 'ไม่จำกัด'
  return `${fmt(startAt)} – ${fmt(endAt)}`
}

const quickHolidayTemplates = [
  { name: 'ธีมวันแม่แห่งชาติ', description: 'โทนฟ้า–ขาวสุภาพ (12 สิงหาคม)', bannerText: 'สุขสันต์วันแม่แห่งชาติ 12 สิงหาคม — ด้วยความปรารถนาดีจาก IGENCO', accentColor: '#0284C7', grayscale: false },
  { name: 'ธีมวันพ่อแห่งชาติ', description: 'โทนเหลืองทองสุภาพ (5 ธันวาคม)', bannerText: 'วันพ่อแห่งชาติ 5 ธันวาคม — น้อมรำลึกในพระมหากรุณาธิคุณ', accentColor: '#D97706', grayscale: false },
  { name: 'ธีมวันตรุษจีน', description: 'โทนแดง–ทองมงคล', bannerText: 'ซินเจียยู่อี่ ซินนี้ฮวดไช้ — สุขสันต์วันตรุษจีนจาก IGENCO', accentColor: '#DC2626', grayscale: false },
  { name: 'ธีมคริสต์มาส', description: 'โทนเขียว–แดงเทศกาล', bannerText: 'Merry Christmas — ขอส่งความสุขส่งท้ายปีจากทีมงาน IGENCO', accentColor: '#16A34A', grayscale: false }
]

function applyTemplate(tpl: typeof quickHolidayTemplates[number]) {
  if (!editingTheme.value) return
  editingTheme.value.name = tpl.name
  editingTheme.value.description = tpl.description
  editingTheme.value.bannerText = tpl.bannerText
  editingTheme.value.accentColor = tpl.accentColor
  editingTheme.value.grayscale = tpl.grayscale
}

function openEditTheme(theme: HolidayThemeItem) {
  void router.push({ path: route.path, query: { ...route.query, themeId: theme.id } })
}

function openCreateCustomTheme() {
  void router.push({ path: route.path, query: { ...route.query, themeId: 'new' } })
}

function closeThemeEditor() {
  const nextQuery = { ...route.query }
  delete nextQuery.themeId
  void router.push({ path: route.path, query: nextQuery })
}

function saveThemePage() {
  if (!editingTheme.value) return
  const item = editingTheme.value
  if (!item.name.trim()) return
  item.surfaceGradient = item.grayscale
    ? 'linear-gradient(135deg, #111827 0%, #374151 100%)'
    : `linear-gradient(135deg, #022C22 0%, ${item.accentColor} 100%)`
  const idx = local.value.themes.findIndex(t => t.id === item.id)
  if (idx >= 0) local.value.themes[idx] = { ...item }
  else local.value.themes.push({ ...item })
  emit('update:modelValue', local.value)
  emit('save', JSON.parse(JSON.stringify(local.value)))
  closeThemeEditor()
}

function deleteCustomTheme(id: string) {
  local.value.themes = local.value.themes.filter(t => t.id !== id)
  if (local.value.activeThemeId === id) local.value.activeThemeId = 'normal'
  emit('update:modelValue', local.value)
}

function saveAll() {
  emit('save', JSON.parse(JSON.stringify(local.value)))
}
</script>

<template>
  <!-- หน้าตั้งค่าเฉพาะของธีมที่เลือก -->
  <div v-if="editingTheme" class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#071c14] p-4 shadow-sm">
      <div class="flex items-center gap-3">
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-xl border border-current/15 px-3 py-2 text-xs font-bold hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          @click="closeThemeEditor"
        >
          <ArrowLeft class="w-4 h-4" />
          <span>กลับหน้ารวมธีม</span>
        </button>
        <div>
          <h2 class="text-base font-extrabold">{{ editingIsNew ? 'เพิ่มธีมวันสำคัญใหม่' : `ตั้งค่าธีม: ${editingTheme.name}` }}</h2>
          <p class="text-[11px] opacity-60">ปรับแต่งชื่อ ข้อความ รูปพื้นหลัง สี และช่วงเวลาที่แสดง</p>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <button
          type="button"
          class="px-4 py-2 rounded-xl border border-current/15 text-xs font-bold cursor-pointer hover:bg-black/5 dark:hover:bg-white/10"
          @click="closeThemeEditor"
        >
          ยกเลิก
        </button>
        <button
          type="button"
          :disabled="busy || uploadingImage || !editingTheme.name.trim()"
          class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00C864] hover:bg-[#00b359] text-[#022C22] text-xs font-extrabold shadow-sm disabled:opacity-50 cursor-pointer"
          @click="saveThemePage"
        >
          <Save class="w-4 h-4" />
          <span>{{ busy ? 'กำลังบันทึก...' : 'บันทึกการตั้งค่าธีม' }}</span>
        </button>
      </div>
    </div>

    <div class="grid gap-6 xl:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] items-start">
      <!-- ฝั่งซ้าย: ฟอร์มตั้งค่าธีม -->
      <div class="rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#071c14] p-5 shadow-sm space-y-4">
        <div v-if="editingIsNew" class="space-y-1.5">
          <span class="text-[11px] font-bold opacity-65">เลือกแม่แบบวันสำคัญด่วน (หรือพิมพ์เองด้านล่าง):</span>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="tpl in quickHolidayTemplates"
              :key="tpl.name"
              type="button"
              class="rounded-lg border border-emerald-600/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-800 hover:bg-emerald-500/20 dark:text-emerald-300 cursor-pointer"
              @click="applyTemplate(tpl)"
            >
              + {{ tpl.name.replace('ธีม', '') }}
            </button>
          </div>
        </div>

        <div class="space-y-3.5 text-xs font-bold">
          <label class="block">ชื่อธีม *
            <input v-model="editingTheme.name" maxlength="80" placeholder="เช่น ธีมวันแม่แห่งชาติ" class="mt-1 w-full rounded-xl border border-current/20 bg-transparent px-3 py-2.5 text-sm font-normal">
          </label>
          <label class="block">คำอธิบายสั้นๆ
            <input v-model="editingTheme.description" maxlength="160" class="mt-1 w-full rounded-xl border border-current/20 bg-transparent px-3 py-2.5 text-sm font-normal">
          </label>
          <label class="block">ข้อความแถบเทศกาลบนหน้าปก (ไม่บังคับ)
            <input v-model="editingTheme.bannerText" maxlength="240" placeholder="เว้นว่างหากไม่ต้องการแสดงข้อความ" class="mt-1 w-full rounded-xl border border-current/20 bg-transparent px-3 py-2.5 text-sm font-normal">
          </label>

          <div class="space-y-2">
            <span>รูปภาพพื้นหลังหน้าปก (ไม่บังคับ — เว้นว่างใช้พื้นหลังเดิม)</span>
            <div v-if="editingTheme.backgroundImage" class="relative h-40 rounded-xl overflow-hidden border border-current/15 bg-black/10">
              <FramedImage :src="editingTheme.backgroundImage" alt="พื้นหลังธีม" loading="eager" />
              <AdminImageFramePicker v-model="editingTheme.backgroundImage" :ratio="16 / 9" ratio-label="16:9" frame-name="พื้นหลังหน้าปกเทศกาล" where="ของพื้นหลังหน้าปก (หน้าจอจริงมีหลายสัดส่วน ส่วนที่เห็นจะต่างกันเล็กน้อย)" button-class="absolute bottom-2 right-2 bg-white/90 text-slate-900 shadow" />
              <button
                type="button"
                class="absolute top-2 right-2 inline-flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white shadow cursor-pointer hover:bg-red-700"
                @click="editingTheme.backgroundImage = ''"
              >
                <Trash2 class="w-3 h-3" />
                <span>ลบรูป</span>
              </button>
            </div>
            <div>
              <label class="inline-flex items-center gap-2 rounded-xl border border-current/20 px-3.5 py-2 text-xs font-bold hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer">
                <ImagePlus class="w-4 h-4 text-[#00A854]" />
                <span>{{ uploadingImage ? 'กำลังอัปโหลดรูป...' : editingTheme.backgroundImage ? 'เปลี่ยนรูปพื้นหลัง' : 'อัปโหลดรูปพื้นหลัง' }}</span>
                <input type="file" accept="image/*" class="hidden" :disabled="uploadingImage" @change="onBackgroundImageChange" />
              </label>
            </div>
            <p v-if="uploadError" class="text-[11px] text-red-500">{{ uploadError }}</p>
          </div>

          <div class="grid grid-cols-2 gap-3 items-center pt-1">
            <label class="block">สีเน้นของธีม
              <div class="mt-1 flex items-center gap-2">
                <input v-model="editingTheme.accentColor" type="color" class="h-9 w-12 rounded-lg border border-current/20 bg-transparent cursor-pointer">
                <span class="font-mono text-xs">{{ editingTheme.accentColor }}</span>
              </div>
            </label>
            <label class="inline-flex items-center gap-2 pt-4 cursor-pointer">
              <input v-model="editingTheme.grayscale" type="checkbox" class="rounded">
              <span>โหมดขาว–ดำ (ไว้อาลัย)</span>
            </label>
          </div>

          <div v-if="editingTheme.id !== 'normal'" class="grid sm:grid-cols-2 gap-3 pt-1">
            <label class="block">วันเวลาเริ่มต้น (เว้นว่าง = ไม่จำกัด)
              <input
                type="datetime-local"
                :value="toLocal(editingTheme.startAt)"
                class="mt-1 w-full rounded-xl border border-current/20 bg-transparent px-2.5 py-2 text-xs font-semibold"
                @input="editingTheme!.startAt = fromLocal(($event.target as HTMLInputElement).value)"
              />
            </label>
            <label class="block">วันเวลาสิ้นสุด
              <input
                type="datetime-local"
                :value="toLocal(editingTheme.endAt)"
                class="mt-1 w-full rounded-xl border border-current/20 bg-transparent px-2.5 py-2 text-xs font-semibold"
                @input="editingTheme!.endAt = fromLocal(($event.target as HTMLInputElement).value)"
              />
            </label>
          </div>
        </div>
      </div>

      <!-- ฝั่งขวา: ตัวอย่างหน้าปกของธีมนี้ -->
      <div class="rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#071c14] p-5 shadow-sm space-y-3">
        <div class="text-xs font-extrabold opacity-70 uppercase tracking-wider">ตัวอย่างหน้าปกเว็บ (Live Preview)</div>
        <div
          class="relative min-h-[260px] rounded-2xl overflow-hidden p-6 flex flex-col justify-between text-white"
          :style="{
            background: editingTheme.grayscale ? 'linear-gradient(135deg, #111827 0%, #374151 100%)' : `linear-gradient(135deg, #022C22 0%, ${editingTheme.accentColor} 100%)`,
            filter: editingTheme.grayscale ? 'grayscale(100%)' : undefined
          }"
        >
          <img
            :src="editingTheme.backgroundImage || '/images/hero-datacenter-bg.jpg'"
            alt=""
            class="absolute inset-0 w-full h-full object-cover opacity-45 pointer-events-none"
          />
          <div class="relative z-10 flex items-center justify-between text-xs opacity-85">
            <span class="font-extrabold tracking-wider">IGENCO</span>
            <span class="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px]">หน้าแรก (#top)</span>
          </div>
          <div class="relative z-10 space-y-2 my-4">
            <div
              v-if="editingTheme.bannerText"
              class="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/30 px-3 py-1 text-[11px] font-bold"
            >
              <span class="size-2 rounded-full" :style="{ backgroundColor: editingTheme.accentColor }" />
              <span>{{ editingTheme.bannerText }}</span>
            </div>
            <h3 class="text-xl font-extrabold leading-tight">บริษัท ไอเจนโก้ จำกัด</h3>
            <p class="text-xs text-white/80">{{ editingTheme.description || 'เทคโนโลยีดิจิทัล เพื่อองค์กรยุคใหม่' }}</p>
          </div>
          <div class="relative z-10 h-1.5 w-20 rounded-full" :style="{ backgroundColor: editingTheme.accentColor }" />
        </div>
      </div>
    </div>
  </div>

  <!-- หน้ารวมธีมวันสำคัญ -->
  <div v-else class="grid gap-6 xl:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] items-start">
    <!-- ซ้าย: กริดธีมที่พร้อมใช้งาน + คำแนะนำ -->
    <div class="space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 class="text-base font-extrabold text-[#022C22] dark:text-white">ธีมที่พร้อมใช้งาน</h2>
          <p class="text-xs opacity-60">คลิกที่การ์ดเพื่อเลือกธีม แล้วกดบันทึกทางขวา</p>
        </div>
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-xl bg-[#00C864] hover:bg-[#00b359] px-3.5 py-2 text-xs font-extrabold text-[#022C22] shadow-sm cursor-pointer"
          @click="openCreateCustomTheme"
        >
          <Plus class="w-3.5 h-3.5" />
          <span>เพิ่มธีมวันสำคัญ</span>
        </button>
      </div>

      <div class="grid gap-4 sm:grid-cols-2">
        <div
          v-for="theme in local.themes"
          :key="theme.id"
          role="button"
          tabindex="0"
          :class="[
            'group relative rounded-2xl border bg-white dark:bg-[#071c14] p-3 text-left transition-all cursor-pointer',
            local.activeThemeId === theme.id
              ? 'border-[#00C864] ring-2 ring-[#00C864]/30 shadow-md'
              : 'border-slate-200/90 dark:border-white/10 hover:border-[#00C864]/50 shadow-sm'
          ]"
          @click="selectTheme(theme.id)"
          @keydown.enter.space.prevent="selectTheme(theme.id)"
        >
          <!-- Active Badge -->
          <span
            v-if="local.activeThemeId === theme.id"
            class="absolute -top-2.5 right-3 z-10 inline-flex items-center gap-1 rounded-full bg-[#00C864] px-2.5 py-0.5 text-[11px] font-extrabold text-[#022C22] shadow"
          >
            <CheckCircle2 class="w-3.5 h-3.5" />
            <span>กำลังใช้งาน</span>
          </span>

          <!-- Visual Preview Banner -->
          <div
            class="relative h-36 rounded-xl overflow-hidden p-3.5 flex flex-col justify-between text-white"
            :style="{ background: theme.surfaceGradient, filter: theme.grayscale ? 'grayscale(100%)' : undefined }"
          >
            <img
              :src="theme.backgroundImage || '/images/hero-datacenter-bg.jpg'"
              alt=""
              class="absolute inset-0 w-full h-full object-cover opacity-55 pointer-events-none"
            />
            <div class="relative z-10 flex items-center justify-between text-[10px] opacity-85">
              <span class="font-extrabold tracking-wider">IGENCO</span>
              <span class="rounded-full bg-white/15 px-2 py-0.5 backdrop-blur-sm">Preview</span>
            </div>
            <div class="relative z-10 space-y-1">
              <div class="text-sm font-extrabold leading-tight line-clamp-1">
                {{ theme.id === 'normal' ? 'เทคโนโลยีดิจิทัล เพื่อองค์กรยุคใหม่' : theme.name }}
              </div>
              <div class="text-[11px] text-white/80 line-clamp-2">
                {{ theme.bannerText || theme.description }}
              </div>
            </div>
            <div
              class="relative z-10 h-1 w-14 rounded-full"
              :style="{ backgroundColor: theme.accentColor }"
            />
          </div>

          <!-- Card Footer -->
          <div class="mt-3 flex items-center justify-between gap-2 px-1">
            <div class="flex items-start gap-2 min-w-0">
              <span class="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#00C864]/10 text-[#00A854] dark:text-[#00FF88]">
                <component :is="themeIcon(theme.id)" class="w-4 h-4" />
              </span>
              <div class="min-w-0">
                <div class="text-sm font-extrabold truncate">{{ theme.name }}</div>
                <div class="text-xs opacity-65 truncate">{{ theme.description }}</div>
              </div>
            </div>

            <div class="flex items-center gap-1 shrink-0" @click.stop>
              <button
                type="button"
                class="p-1.5 rounded-lg border border-current/15 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                title="ตั้งค่าธีมและกำหนดเวลา"
                @click="openEditTheme(theme)"
              >
                <MoreHorizontal class="w-4 h-4" />
              </button>
              <button
                v-if="theme.isCustom"
                type="button"
                class="p-1.5 rounded-lg border border-red-500/20 text-red-500 hover:bg-red-500/10 cursor-pointer"
                title="ลบธีมนี้"
                @click="deleteCustomTheme(theme.id)"
              >
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- คำแนะนำ -->
      <div class="rounded-2xl border border-[#00C864]/25 bg-[#00C864]/[0.06] p-4 space-y-1.5 text-xs">
        <div class="flex items-center gap-1.5 font-extrabold text-[#00A854] dark:text-[#00FF88]">
          <Info class="w-4 h-4" />
          <span>คำแนะนำ</span>
        </div>
        <ul class="list-disc pl-5 space-y-1 opacity-80">
          <li>ธีมจะมีผลเฉพาะ <strong>ส่วนหน้าปกเว็บด้านบนของหน้าแรก (#top)</strong> เท่านั้น ส่วนสินค้า ข่าวสาร หน้าเกี่ยวกับเรา และ `/admin` จะยังคงสีปกติทั้งหมด</li>
          <li>สามารถกำหนดวันเริ่มต้น–สิ้นสุดให้ธีมเปลี่ยนอัตโนมัติล่วงหน้าได้</li>
        </ul>
      </div>
    </div>

    <!-- ขวา: ตั้งค่าการใช้งานธีม + รายการธีมตามกำหนดการ -->
    <div class="space-y-4">
      <div class="rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#071c14] p-5 shadow-sm space-y-4">
        <div class="flex items-center gap-2 text-sm font-extrabold">
          <Calendar class="w-4 h-4 text-[#00A854] dark:text-[#00FF88]" />
          <span>ตั้งค่าการใช้งานธีม</span>
        </div>

        <div class="space-y-1.5">
          <span class="text-xs font-bold opacity-70">ธีมที่ใช้งานตอนนี้</span>
          <div class="flex items-center gap-3 rounded-xl border border-current/15 bg-slate-50/80 dark:bg-white/5 p-2.5">
            <div
              class="h-10 w-16 rounded-lg shrink-0"
              :style="{ background: activeTheme?.surfaceGradient, filter: activeTheme?.grayscale ? 'grayscale(100%)' : undefined }"
            />
            <select
              v-model="local.activeThemeId"
              class="w-full bg-transparent text-sm font-bold outline-none cursor-pointer"
            >
              <option v-for="t in local.themes" :key="t.id" :value="t.id" class="text-slate-900">
                {{ t.name }}
              </option>
            </select>
          </div>
        </div>

        <div class="flex items-center justify-between gap-3 pt-1">
          <div>
            <div class="text-xs font-bold">ตั้งเวลาเปิด-ปิดอัตโนมัติ</div>
            <div class="text-[11px] opacity-60">สลับธีมตามช่วงวันที่ที่กำหนด</div>
          </div>
          <button
            type="button"
            role="switch"
            :aria-checked="local.autoSchedule"
            :class="[
              'relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer',
              local.autoSchedule ? 'bg-[#00C864]' : 'bg-slate-300 dark:bg-white/20'
            ]"
            @click="local.autoSchedule = !local.autoSchedule"
          >
            <span
              :class="[
                'inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform mt-0.5',
                local.autoSchedule ? 'translate-x-5' : 'translate-x-0.5'
              ]"
            />
          </button>
        </div>

        <div v-if="local.autoSchedule" class="space-y-2 pt-1">
          <span class="text-xs font-bold opacity-70">ช่วงวันและเวลาแสดงผล (เว้นว่าง = ไม่จำกัด)</span>
          <div class="grid gap-2">
            <label class="block text-[11px] opacity-75">
              วันเวลาเริ่มต้น
              <input
                type="datetime-local"
                :value="toLocal(local.scheduleStartAt)"
                class="mt-1 w-full rounded-xl border border-current/20 bg-transparent px-2.5 py-2 text-xs font-semibold"
                @input="local.scheduleStartAt = fromLocal(($event.target as HTMLInputElement).value)"
              />
            </label>
            <label class="block text-[11px] opacity-75">
              วันเวลาสิ้นสุด
              <input
                type="datetime-local"
                :value="toLocal(local.scheduleEndAt)"
                class="mt-1 w-full rounded-xl border border-current/20 bg-transparent px-2.5 py-2 text-xs font-semibold"
                @input="local.scheduleEndAt = fromLocal(($event.target as HTMLInputElement).value)"
              />
            </label>
          </div>
        </div>

        <button
          type="button"
          :disabled="busy"
          class="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#00C864] hover:bg-[#00b359] px-4 py-2.5 text-sm font-extrabold text-[#022C22] shadow-sm disabled:opacity-50 cursor-pointer"
          @click="saveAll"
        >
          <Save class="w-4 h-4" />
          <span>{{ busy ? 'กำลังบันทึก...' : 'บันทึกและเผยแพร่ธีม' }}</span>
        </button>
      </div>
    </div>
  </div>
</template>
