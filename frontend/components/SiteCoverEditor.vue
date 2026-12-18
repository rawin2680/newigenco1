<script setup lang="ts">
import { ChevronLeft, ChevronRight, Eye, EyeOff, ImagePlus, Maximize2, Minimize2, Pencil, Plus, Save, Send, Trash2, Undo2 } from 'lucide-vue-next'
import {
  MAX_POPUP_IMAGES, coverLocales, defaultHeroText, defaultHolidayThemeConfig, defaultLogo, isPopupLive, normalizeCover, normalizeHero, normalizeHolidayThemeConfig, normalizeLogo,
  type CoverLocale, type CoverPopup, type HeroByLocale, type HolidayThemeConfig, type SiteCoverData, type SiteLogo
} from '~/shared/siteCover'
import { notifyContentChanged } from '~/composables/useLiveRefresh'
import { useTheme } from '~/composables/useTheme'

// หน้าจัดการ "หน้าปกเว็บ": แท็บ 1 แก้ข้อความหน้าปก (ฉบับร่าง → เผยแพร่), แท็บ 2 จัดการ Popup วันสำคัญ
// ทั้งสองแท็บมี Live Preview ของหน้าแรกจริงอยู่ด้านขวา
const confirmAdminAction = useAdminConfirmation()
const { showToast } = useTheme()

const route = useRoute()
const router = useRouter()
const validTabs = ['text', 'popup', 'logo', 'theme'] as const
type SiteCoverTab = typeof validTabs[number]
const tab = computed<SiteCoverTab>({
  get: () => validTabs.find(t => t === route.query.sub) ?? 'text',
  set: (next) => {
    if (next === tab.value) return
    void router.push({
      path: route.path,
      query: { ...route.query, sub: next === 'text' ? undefined : next }
    })
  }
})
const holidayThemeDraft = ref<HolidayThemeConfig>(defaultHolidayThemeConfig())
const language = ref<CoverLocale>('th')
const loading = ref(true)
const busy = ref(false)
const error = ref('')
const cover = ref<SiteCoverData>(normalizeCover(null))
const hero = ref<HeroByLocale>(normalizeHero(null))
const savedHeroJson = ref(JSON.stringify(hero.value))
const heroDirty = computed(() => JSON.stringify(hero.value) !== savedHeroJson.value)
const logo = ref<SiteLogo>(normalizeLogo(null))
const savedLogoJson = ref(JSON.stringify(logo.value))
const logoDirty = computed(() => JSON.stringify(logo.value) !== savedLogoJson.value)

// ---- โหลด/บันทึก ----
function apply(next: SiteCoverData, keepHero = false) {
  cover.value = next
  holidayThemeDraft.value = JSON.parse(JSON.stringify(normalizeHolidayThemeConfig(next.holidayTheme)))
  if (!keepHero) {
    hero.value = JSON.parse(JSON.stringify(next.draft)); savedHeroJson.value = JSON.stringify(hero.value)
    logo.value = JSON.parse(JSON.stringify(next.logoDraft)); savedLogoJson.value = JSON.stringify(logo.value)
  }
}

async function saveHolidayTheme(nextTheme: HolidayThemeConfig) {
  await send({ action: 'holiday-theme-save', holidayTheme: nextTheme }, 'บันทึกและเผยแพร่ธีมเว็บไซต์เรียบร้อยแล้ว', true)
}
async function load() {
  loading.value = true
  error.value = ''
  try {
    apply(normalizeCover((await $fetch<{ data: unknown }>('/api/admin/site-cover')).data))
  } catch {
    error.value = 'โหลดข้อมูลหน้าปกไม่สำเร็จ กรุณากดรีเฟรชหน้านี้'
  } finally {
    loading.value = false
  }
}
async function send(body: Record<string, unknown>, ok: string, keepHero = false) {
  if (busy.value) return false
  busy.value = true
  error.value = ''
  try {
    const res = await $fetch<{ data: unknown }>('/api/admin/site-cover', { method: 'PUT', body })
    apply(normalizeCover(res.data), keepHero)
    notifyContentChanged('api::navbar-config.navbar-config')
    showToast(ok)
    return true
  } catch (e) {
    error.value = (e as { data?: { statusMessage?: string; message?: string } }).data?.statusMessage || 'บันทึกไม่สำเร็จ กรุณาลองใหม่'
    return false
  } finally {
    busy.value = false
  }
}
onMounted(load)

// ---- แท็บข้อความ ----
const current = computed(() => hero.value[language.value])
const defaults = computed(() => defaultHeroText(language.value))
const publishedJson = computed(() => cover.value.published ? JSON.stringify(cover.value.published) : '')
const heroStatus = computed(() => {
  if (!cover.value.published) return { tone: 'amber', text: 'ยังไม่เผยแพร่ เว็บจริงใช้ข้อความตั้งต้น' }
  if (heroDirty.value || JSON.stringify(normalizeHero(hero.value)) !== publishedJson.value) return { tone: 'sky', text: 'เผยแพร่แล้ว แต่มีการแก้ไขที่ยังไม่เผยแพร่' }
  return { tone: 'green', text: 'เผยแพร่แล้ว เว็บจริงตรงกับที่แก้ไข' }
})
const toneCls: Record<string, string> = {
  green: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300',
  amber: 'bg-amber-500/15 text-amber-800 dark:text-amber-300',
  sky: 'bg-sky-500/15 text-sky-800 dark:text-sky-300',
  gray: 'bg-slate-500/15 text-slate-700 dark:text-slate-300'
}
const saveDraft = () => send({ action: 'save-draft', hero: hero.value }, 'บันทึกฉบับร่างแล้ว เว็บจริงยังไม่เปลี่ยน')
async function publishHero() {
  if (!await confirmAdminAction({ title: 'เผยแพร่ข้อความหน้าปก', message: 'นำข้อความหน้าปกที่แก้ไขนี้ไปแสดงบนเว็บไซต์จริงทุกภาษาใช่หรือไม่?', confirmLabel: 'เผยแพร่' })) return
  await send({ action: 'publish', hero: hero.value }, 'เผยแพร่ข้อความหน้าปกแล้ว')
}
async function unpublishHero() {
  if (!await confirmAdminAction({ title: 'ยกเลิกการเผยแพร่', message: 'เว็บจริงจะกลับไปใช้ข้อความตั้งต้น (ฉบับร่างที่แก้ไว้ยังอยู่) ใช่หรือไม่?', confirmLabel: 'ยกเลิกการเผยแพร่' })) return
  await send({ action: 'unpublish-hero' }, 'ยกเลิกการเผยแพร่แล้ว', true)
}
function resetLanguage() {
  hero.value[language.value] = defaultHeroText(language.value)
}

// ---- แท็บโลโก้ ----
const logoUploading = ref(false)
const logoStatus = computed(() => {
  if (!cover.value.logo) return { tone: 'amber', text: 'ยังไม่เผยแพร่ เว็บจริงใช้โลโก้ตั้งต้น' }
  if (logoDirty.value || JSON.stringify(normalizeLogo(logo.value)) !== JSON.stringify(cover.value.logo)) return { tone: 'sky', text: 'เผยแพร่แล้ว แต่มีการแก้ไขที่ยังไม่เผยแพร่' }
  return { tone: 'green', text: 'เผยแพร่แล้ว เว็บจริงตรงกับที่แก้ไข' }
})
async function onLogoImage(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) { error.value = 'รองรับเฉพาะรูป JPG, PNG, WebP หรือ GIF'; return }
  if (file.size > 4 * 1024 * 1024) { error.value = 'ไฟล์โลโก้ต้องไม่เกิน 4 MB'; return }
  logoUploading.value = true
  error.value = ''
  try {
    const body = new FormData()
    body.append('files', file)
    const uploaded = await $fetch<{ url: string }[]>('/api/admin/upload', { method: 'POST', body })
    if (uploaded?.[0]?.url) { logo.value.image = uploaded[0].url; await nextTick(); logoPicker.value?.open() }
  } catch (e) {
    error.value = (e as { data?: { statusMessage?: string } }).data?.statusMessage || 'อัปโหลดรูปไม่สำเร็จ'
  } finally {
    logoUploading.value = false
  }
}
const saveLogoDraft = () => send({ action: 'logo-save-draft', logo: logo.value }, 'บันทึกฉบับร่างโลโก้แล้ว เว็บจริงยังไม่เปลี่ยน')
async function publishLogo() {
  if (!await confirmAdminAction({ title: 'เผยแพร่โลโก้', message: 'นำโลโก้และชื่อนี้ไปแสดงที่มุมซ้ายบนของเว็บไซต์จริงใช่หรือไม่?', confirmLabel: 'เผยแพร่' })) return
  await send({ action: 'logo-publish', logo: logo.value }, 'เผยแพร่โลโก้แล้ว')
}
async function unpublishLogo() {
  if (!await confirmAdminAction({ title: 'ยกเลิกการเผยแพร่โลโก้', message: 'เว็บจริงจะกลับไปใช้โลโก้ตั้งต้น (ฉบับร่างยังอยู่) ใช่หรือไม่?', confirmLabel: 'ยกเลิกการเผยแพร่' })) return
  await send({ action: 'logo-unpublish' }, 'ยกเลิกการเผยแพร่โลโก้แล้ว', true)
}
function resetLogo() { logo.value = defaultLogo() }

// ---- แท็บ Popup ----
const editing = ref<CoverPopup | null>(null)
const editingIsNew = ref(false)
const previewPopupId = ref('')
const uploading = ref(false)
const logoPicker = ref<{ open: () => void } | null>(null)
const popupImageError = ref('')
const popupFormJson = ref('')
const popupDirty = computed(() => Boolean(editing.value) && JSON.stringify(editing.value) !== popupFormJson.value)
const toLocal = (iso: string) => {
  if (!iso) return ''
  const d = new Date(iso)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`
}
const fromLocal = (value: string) => value ? new Date(value).toISOString() : ''
function newId() {
  return 'pop-' + (globalThis.crypto?.randomUUID?.().replace(/-/g, '').slice(0, 12) || String(Date.now()))
}
function startEdit(popup?: CoverPopup) {
  popupImageError.value = ''
  editingIsNew.value = !popup
  editing.value = popup ? JSON.parse(JSON.stringify(popup)) : {
    id: newId(), title: { th: '', en: '', zh: '' }, images: [], startAt: '', endAt: '', published: false, updatedAt: new Date().toISOString()
  }
  popupFormJson.value = JSON.stringify(editing.value)
  previewPopupId.value = ''
}
async function cancelEdit() {
  if (popupDirty.value && !await confirmAdminAction({ title: 'ยกเลิกการแก้ไข', message: 'ข้อมูลที่แก้ไขยังไม่ได้บันทึก ต้องการทิ้งใช่หรือไม่?', confirmLabel: 'ทิ้งการแก้ไข', destructive: true })) return
  editing.value = null
}
async function onImage(event: Event) {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files ?? [])
  input.value = ''
  const draft = editing.value
  if (!files.length || !draft || uploading.value) return
  popupImageError.value = ''
  if (draft.images.length + files.length > MAX_POPUP_IMAGES) {
    popupImageError.value = `เพิ่มได้สูงสุด ${MAX_POPUP_IMAGES} รูปต่อ Popup`
    return
  }

  const failures: string[] = []
  uploading.value = true
  try {
    for (const file of files) {
      if (editing.value !== draft) break
      if (file.size > 8 * 1024 * 1024) {
        failures.push(`${file.name} ขนาดเกิน 8 MB`)
        continue
      }
      try {
        const body = new FormData()
        body.append('files', file)
        const [uploaded] = await $fetch<{ url: string }[]>('/api/admin/upload', { method: 'POST', body })
        if (!uploaded?.url) throw new Error('Missing uploaded image URL')
        if (editing.value === draft) draft.images.push(uploaded.url)
      } catch (e) {
        const response = (e as { data?: { statusMessage?: string; message?: string } }).data
        failures.push(`${file.name} · ${response?.statusMessage || response?.message || 'อัปโหลดไม่สำเร็จ'}`)
      }
    }
  } finally {
    if (editing.value === draft) popupImageError.value = failures.join('\n')
    uploading.value = false
  }
}
function moveImage(index: number, offset: number) {
  const images = editing.value?.images
  const target = index + offset
  if (!images || target < 0 || target >= images.length) return
  const [image] = images.splice(index, 1)
  if (image) images.splice(target, 0, image)
}
async function savePopup() {
  if (!editing.value) return
  const ok = await send({ action: 'popup-save', popup: editing.value }, editingIsNew.value ? 'เพิ่ม Popup แล้ว (ยังไม่เผยแพร่)' : 'บันทึก Popup แล้ว', true)
  if (ok) editing.value = null
}
async function togglePopup(popup: CoverPopup) {
  const publish = !popup.published
  const name = popupName(popup)
  if (!await confirmAdminAction({
    title: publish ? 'เผยแพร่ Popup' : 'หยุดเผยแพร่ Popup',
    message: publish ? `แสดง Popup “${name}” บนหน้าแรกตามช่วงวันที่ที่กำหนดทันทีใช่หรือไม่?` : `หยุดแสดง Popup “${name}” (ข้อมูลยังอยู่ เผยแพร่ใหม่ได้) ใช่หรือไม่?`,
    confirmLabel: publish ? 'เผยแพร่' : 'หยุดเผยแพร่'
  })) return
  await send({ action: 'popup-publish', id: popup.id, published: publish }, publish ? 'เผยแพร่ Popup แล้ว' : 'หยุดเผยแพร่ Popup แล้ว', true)
}
async function deletePopup(popup: CoverPopup) {
  if (!await confirmAdminAction({ title: 'ลบ Popup', message: `ลบ Popup “${popupName(popup)}” ถาวรใช่หรือไม่? กู้คืนไม่ได้`, confirmLabel: 'ลบ Popup', destructive: true })) return
  if (await send({ action: 'popup-delete', id: popup.id }, 'ลบ Popup แล้ว', true) && previewPopupId.value === popup.id) previewPopupId.value = ''
}
const popupName = (popup: CoverPopup) => popup.title.th || popup.title.en || popup.title.zh || 'ไม่มีชื่อ'
function popupStatus(popup: CoverPopup) {
  if (!popup.published) return { tone: 'gray', text: 'ยังไม่เผยแพร่' }
  if (isPopupLive(popup)) return { tone: 'green', text: 'เผยแพร่ · กำลังแสดง' }
  if (popup.startAt && Date.parse(popup.startAt) > Date.now()) return { tone: 'sky', text: 'เผยแพร่ · รอถึงวันเริ่ม' }
  return { tone: 'amber', text: 'เผยแพร่ · หมดช่วงแสดงแล้ว' }
}
const fmt = (iso: string) => iso ? new Date(iso).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' }) : 'ไม่กำหนด'

// ---- Live Preview ----
const fullPreview = ref(false)
const previewPopup = computed(() => {
  const source = editing.value ?? cover.value.popups.find(item => item.id === previewPopupId.value)
  return source?.images.length ? { id: source.id, title: source.title, images: [...source.images] } : null
})
const previewPayload = computed(() => ({
  hero: tab.value === 'text' ? normalizeHero(hero.value) : cover.value.published,
  logo: tab.value === 'logo' ? normalizeLogo(logo.value) : cover.value.logo,
  locale: tab.value === 'text' ? language.value : 'th',
  popup: tab.value === 'popup' ? previewPopup.value : null
}))
const previewHeight = computed(() => fullPreview.value && import.meta.client ? Math.max(480, window.innerHeight - 150) : 640)

function isDirty() { return heroDirty.value || logoDirty.value || popupDirty.value }
defineExpose({ isDirty })
</script>

<template>
  <div class="space-y-5">
    <AdminEditorHeader hide-back notifications section="เนื้อหาเว็บไซต์" title="หน้าปกเว็บ"
      description="แก้ข้อความหน้าปกและจัดการ Popup วันสำคัญ ดูตัวอย่างหน้าแรกจริงทางขวาได้ทันที">
      <template #actions>
        <a href="/" target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 rounded-xl border border-current/15 px-3 py-2 text-xs font-bold hover:bg-current/5">ดูหน้าเว็บจริง</a>
      </template>
    </AdminEditorHeader>

    <div class="mx-auto max-w-[1500px] space-y-5 px-5 pb-8 sm:px-8 lg:px-10">
      <div role="tablist" aria-label="หมวดจัดการหน้าปก" class="inline-flex flex-wrap rounded-2xl bg-emerald-950/5 p-1 dark:bg-white/10">
        <button v-for="item in [{ id: 'text', label: 'แก้ไขข้อความหน้าปก' }, { id: 'popup', label: 'Popup วันสำคัญ' }, { id: 'logo', label: 'โลโก้เว็บ' }, { id: 'theme', label: 'ธีมวันสำคัญ' }]" :key="item.id" type="button" role="tab"
          :aria-selected="tab === item.id" class="rounded-xl px-4 py-2 text-sm font-bold cursor-pointer"
          :class="tab === item.id ? 'bg-white text-emerald-800 shadow dark:bg-emerald-600 dark:text-white' : 'opacity-70 hover:opacity-100'"
          @click="tab = item.id as 'text' | 'popup' | 'logo' | 'theme'">{{ item.label }}</button>
      </div>

      <p v-if="error" role="alert" class="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-sm font-bold text-red-700 dark:text-red-300">{{ error }}</p>
      <p v-if="loading" role="status" class="text-sm opacity-70">กำลังโหลด…</p>

      <SiteCoverHolidayThemeTab
        v-else-if="tab === 'theme'"
        v-model="holidayThemeDraft"
        :busy="busy"
        @save="saveHolidayTheme"
      />

      <div v-else class="grid gap-6 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <!-- ซ้าย: ฟอร์ม -->
        <div class="min-w-0 space-y-4">
          <template v-if="tab === 'text'">
            <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-600/20 bg-white/60 p-3 dark:bg-white/5">
              <span class="rounded-full px-3 py-1 text-xs font-bold" :class="toneCls[heroStatus.tone]">{{ heroStatus.text }}</span>
              <ContentLanguagePicker v-model="language" />
            </div>
            <div class="space-y-4 rounded-3xl border border-current/10 bg-white/70 p-5 dark:bg-white/5">
              <label class="block text-sm font-bold">หัวข้อหลักของบริษัท
                <input v-model="current.title" maxlength="120" :placeholder="defaults.title" class="mt-1 w-full rounded-xl border border-current/20 bg-transparent px-3 py-2 font-normal">
              </label>
              <label class="block text-sm font-bold">หัวข้อรอง
                <input v-model="current.tagline" maxlength="160" :placeholder="defaults.tagline" class="mt-1 w-full rounded-xl border border-current/20 bg-transparent px-3 py-2 font-normal">
              </label>
              <label class="block text-sm font-bold">คำอธิบายบริษัท
                <textarea v-model="current.subtitle" rows="3" maxlength="500" :placeholder="defaults.subtitle" class="mt-1 w-full rounded-xl border border-current/20 bg-transparent px-3 py-2 font-normal" />
              </label>
              <div class="grid gap-4 sm:grid-cols-2">
                <label class="block text-sm font-bold">ข้อความปุ่มที่ 1
                  <input v-model="current.ctaProducts" maxlength="60" :placeholder="defaults.ctaProducts" class="mt-1 w-full rounded-xl border border-current/20 bg-transparent px-3 py-2 font-normal">
                </label>
                <label class="block text-sm font-bold">ข้อความปุ่มที่ 2
                  <input v-model="current.ctaContact" maxlength="60" :placeholder="defaults.ctaContact" class="mt-1 w-full rounded-xl border border-current/20 bg-transparent px-3 py-2 font-normal">
                </label>
              </div>
              <fieldset class="space-y-3">
                <legend class="text-sm font-bold">การ์ดข้อมูลบริษัททั้ง 4 ใบ</legend>
                <div v-for="(card, i) in current.cards" :key="i" class="grid gap-3 rounded-2xl bg-emerald-500/[0.06] p-3 sm:grid-cols-[1fr_2fr]">
                  <label class="block text-xs font-bold">การ์ด {{ i + 1 }} · หัวข้อ
                    <input v-model="card.value" maxlength="40" :placeholder="defaults.cards[i]?.value" class="mt-1 w-full rounded-lg border border-current/20 bg-transparent px-3 py-2 text-sm font-normal">
                  </label>
                  <label class="block text-xs font-bold">คำอธิบาย
                    <input v-model="card.label" maxlength="80" :placeholder="defaults.cards[i]?.label" class="mt-1 w-full rounded-lg border border-current/20 bg-transparent px-3 py-2 text-sm font-normal">
                  </label>
                </div>
              </fieldset>
              <p class="text-xs opacity-70">แก้ได้เฉพาะข้อความ เว้นว่างไว้ = ใช้ข้อความตั้งต้นของภาษานั้น รูปพื้นหลัง ไอคอน สี และแอนิเมชันไม่เปลี่ยน</p>
            </div>
            <div class="flex flex-wrap gap-2">
              <button type="button" :disabled="busy || !heroDirty && Boolean(cover.draftSavedAt)" class="inline-flex items-center gap-2 rounded-xl border border-emerald-700/40 px-4 py-2.5 text-sm font-bold text-emerald-800 hover:bg-emerald-500/10 disabled:opacity-50 dark:text-emerald-300" @click="saveDraft"><Save class="size-4" />บันทึกฉบับร่าง</button>
              <button type="button" :disabled="busy" class="inline-flex items-center gap-2 rounded-xl bg-[#00C864] px-4 py-2.5 text-sm font-bold text-[#022C22] hover:bg-[#00b359] disabled:opacity-50" @click="publishHero"><Send class="size-4" />เผยแพร่</button>
              <button type="button" :disabled="busy || !cover.published" class="inline-flex items-center gap-2 rounded-xl border border-current/20 px-4 py-2.5 text-sm font-bold hover:bg-current/5 disabled:opacity-40" @click="unpublishHero"><EyeOff class="size-4" />หยุดเผยแพร่</button>
              <button type="button" class="inline-flex items-center gap-2 rounded-xl border border-current/20 px-4 py-2.5 text-sm font-bold hover:bg-current/5" @click="resetLanguage"><Undo2 class="size-4" />ใช้ข้อความตั้งต้น ({{ language.toUpperCase() }})</button>
            </div>
          </template>

          <template v-else-if="tab === 'logo'">
            <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-600/20 bg-white/60 p-3 dark:bg-white/5">
              <span class="rounded-full px-3 py-1 text-xs font-bold" :class="toneCls[logoStatus.tone]">{{ logoStatus.text }}</span>
            </div>
            <div class="space-y-4 rounded-3xl border border-current/10 bg-white/70 p-5 dark:bg-white/5">
              <div class="space-y-2">
                <p class="text-sm font-bold">รูปโลโก้</p>
                <div class="flex items-center gap-3">
                  <div class="relative size-20 shrink-0 overflow-hidden rounded-xl bg-emerald-950/80"><FramedImage :src="logo.image || '/images/igenco-logo-3d.png'" default-fit="contain" loading="eager" /></div>
                  <div class="flex flex-wrap gap-2">
                    <label class="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-current/20 px-3 py-2 text-xs font-bold hover:bg-current/5">
                      {{ logoUploading ? 'กำลังอัปโหลด…' : 'อัปโหลดโลโก้ใหม่' }}
                      <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" class="sr-only" :disabled="logoUploading" @change="onLogoImage">
                    </label>
                    <AdminImageFramePicker ref="logoPicker" v-model="logo.image" :ratio="1" ratio-label="1:1" default-fit="contain" frame-name="โลโก้" where="ของโลโก้บนแถบเมนูด้านบนของเว็บ" button-class="!px-3 !py-2" :disabled="logoUploading" />
                    <button v-if="logo.image" type="button" class="rounded-xl border border-current/20 px-3 py-2 text-xs font-bold hover:bg-current/5" @click="logo.image = ''">ใช้โลโก้ตั้งต้น</button>
                  </div>
                </div>
                <p class="text-xs opacity-60">แนะนำรูปสี่เหลี่ยมจัตุรัสพื้นโปร่งใส (PNG/WebP) ไม่เกิน 4 MB</p>
              </div>
              <label class="block text-sm font-bold">ชื่อแบรนด์ (ตัวใหญ่)
                <input v-model="logo.name" maxlength="40" placeholder="IGENCO" class="mt-1 w-full rounded-xl border border-current/20 bg-transparent px-3 py-2 font-normal">
              </label>
              <label v-for="lang in coverLocales" :key="lang" class="block text-sm font-bold">ชื่อบริษัท (ตัวเล็ก) ({{ lang.toUpperCase() }})
                <input v-model="logo.sub[lang]" maxlength="80" :placeholder="defaultLogo().sub[lang]" class="mt-1 w-full rounded-xl border border-current/20 bg-transparent px-3 py-2 font-normal">
              </label>
            </div>
            <div class="flex flex-wrap gap-2">
              <button type="button" :disabled="busy" class="inline-flex items-center gap-2 rounded-xl border border-emerald-700/40 px-4 py-2.5 text-sm font-bold text-emerald-800 hover:bg-emerald-500/10 disabled:opacity-50 dark:text-emerald-300" @click="saveLogoDraft"><Save class="size-4" />บันทึกฉบับร่าง</button>
              <button type="button" :disabled="busy || logoUploading" class="inline-flex items-center gap-2 rounded-xl bg-[#00C864] px-4 py-2.5 text-sm font-bold text-[#022C22] hover:bg-[#00b359] disabled:opacity-50" @click="publishLogo"><Send class="size-4" />เผยแพร่</button>
              <button type="button" :disabled="busy || !cover.logo" class="inline-flex items-center gap-2 rounded-xl border border-current/20 px-4 py-2.5 text-sm font-bold hover:bg-current/5 disabled:opacity-40" @click="unpublishLogo"><EyeOff class="size-4" />หยุดเผยแพร่</button>
              <button type="button" class="inline-flex items-center gap-2 rounded-xl border border-current/20 px-4 py-2.5 text-sm font-bold hover:bg-current/5" @click="resetLogo"><Undo2 class="size-4" />ใช้ค่าตั้งต้น</button>
            </div>
          </template>

          <template v-else>
            <div v-if="!editing" class="space-y-4">
              <button type="button" class="inline-flex items-center gap-2 rounded-xl bg-[#00C864] px-4 py-2.5 text-sm font-bold text-[#022C22] hover:bg-[#00b359]" @click="startEdit()"><Plus class="size-4" />เพิ่ม Popup ใหม่</button>
              <p v-if="!cover.popups.length" class="rounded-2xl border border-dashed border-current/20 p-8 text-center text-sm opacity-70">ยังไม่มี Popup กด “เพิ่ม Popup ใหม่” เพื่อสร้าง</p>
              <ul class="grid gap-4 sm:grid-cols-2">
                <li v-for="popup in cover.popups" :key="popup.id" class="overflow-hidden rounded-3xl border border-current/10 bg-white/70 shadow-sm dark:bg-white/5">
                  <div class="aspect-[4/3] bg-black/5"><img v-if="popup.images.length" :src="popup.images[0]" :alt="popupName(popup)" class="size-full object-cover"></div>
                  <div class="space-y-2 p-4">
                    <div class="flex items-start justify-between gap-2">
                      <h3 class="break-words text-sm font-extrabold">{{ popupName(popup) }}</h3>
                      <span class="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold" :class="toneCls[popupStatus(popup).tone]">{{ popupStatus(popup).text }}</span>
                    </div>
                    <p class="text-xs opacity-75">{{ popup.images.length }} รูป · แสดง: {{ fmt(popup.startAt) }} – {{ fmt(popup.endAt) }}</p>
                    <div class="flex flex-wrap gap-1.5 pt-1">
                      <button type="button" class="inline-flex items-center gap-1 rounded-lg border border-current/15 px-2.5 py-1.5 text-xs font-bold hover:bg-current/5" @click="previewPopupId = popup.id"><Eye class="size-3.5" />ดูตัวอย่าง</button>
                      <button type="button" class="inline-flex items-center gap-1 rounded-lg border border-current/15 px-2.5 py-1.5 text-xs font-bold hover:bg-current/5" @click="startEdit(popup)"><Pencil class="size-3.5" />แก้ไข</button>
                      <button type="button" :disabled="busy" class="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold disabled:opacity-50" :class="popup.published ? 'border border-amber-600/40 text-amber-800 hover:bg-amber-500/10 dark:text-amber-300' : 'bg-emerald-600 text-white hover:bg-emerald-700'" @click="togglePopup(popup)">
                        <component :is="popup.published ? EyeOff : Send" class="size-3.5" />{{ popup.published ? 'หยุดเผยแพร่' : 'เผยแพร่' }}
                      </button>
                      <button type="button" :disabled="busy" class="ml-auto inline-flex items-center gap-1 rounded-lg bg-red-500/10 px-2.5 py-1.5 text-xs font-bold text-red-700 hover:bg-red-500 hover:text-white disabled:opacity-50 dark:text-red-300" @click="deletePopup(popup)"><Trash2 class="size-3.5" />ลบ</button>
                    </div>
                  </div>
                </li>
              </ul>
            </div>

            <form v-else class="space-y-4 rounded-3xl border border-current/10 bg-white/70 p-5 dark:bg-white/5" @submit.prevent="savePopup">
              <h2 class="text-base font-extrabold">{{ editingIsNew ? 'เพิ่ม Popup ใหม่' : 'แก้ไข Popup' }}</h2>
              <div class="space-y-3">
                <label v-for="lang in coverLocales" :key="lang" class="block text-sm font-bold">ชื่อวันสำคัญ ({{ lang.toUpperCase() }}) <span class="font-normal opacity-70">ไม่บังคับ</span>
                  <input v-model="editing.title[lang]" maxlength="120" class="mt-1 w-full rounded-xl border border-current/20 bg-transparent px-3 py-2 font-normal">
                </label>
              </div>
              <div class="space-y-2">
                <p class="text-sm font-bold">รูปภาพ ({{ editing.images.length }}/{{ MAX_POPUP_IMAGES }})</p>
                <ul v-if="editing.images.length" class="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  <li v-for="(image, index) in editing.images" :key="image" class="overflow-hidden rounded-xl border border-current/15">
                    <div class="relative aspect-[4/3] w-full bg-black/5"><FramedImage :src="image" :alt="'รูปที่ ' + (index + 1)" default-fit="contain" /></div>
                    <div class="flex items-center justify-between gap-1 px-2 py-1 text-xs">
                      <span>{{ index + 1 }}</span>
                      <AdminImageFramePicker :model-value="image" :ratio="4 / 3" ratio-label="4:3" default-fit="contain" frame-name="ภาพป๊อปอัปหน้าแรก" where="ของป๊อปอัป (ถ้าไม่จัด ป๊อปอัปจะแสดงตามสัดส่วนจริงของรูป ถ้าจัดจะแสดงในกรอบ 4:3)" button-class="!px-2 !py-1 !text-[11px]" :disabled="uploading" @update:model-value="url => { if (url) editing!.images[index] = url; else editing!.images.splice(index, 1) }" />
                      <button type="button" class="p-1 disabled:opacity-30" aria-label="เลื่อนรูปไปก่อนหน้า" :disabled="uploading || index === 0" @click="moveImage(index, -1)"><ChevronLeft class="size-4" /></button>
                      <button type="button" class="p-1 disabled:opacity-30" aria-label="เลื่อนรูปไปถัดไป" :disabled="uploading || index === editing.images.length - 1" @click="moveImage(index, 1)"><ChevronRight class="size-4" /></button>
                      <button type="button" class="p-1 text-red-600 disabled:opacity-30" aria-label="เอารูปออก" :disabled="uploading" @click="editing.images.splice(index, 1)"><Trash2 class="size-4" /></button>
                    </div>
                  </li>
                </ul>
                <label v-if="editing.images.length < MAX_POPUP_IMAGES" class="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-current/20 px-3 py-2 text-xs font-bold hover:bg-current/5 focus-within:ring-2">
                  <ImagePlus class="size-4" />{{ uploading ? 'กำลังอัปโหลด…' : 'เพิ่มรูปภาพ' }}
                  <input type="file" multiple accept=".jpg,.jpeg,.jfif,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif" class="sr-only" :disabled="uploading || busy" @change="onImage">
                </label>
                <p v-if="popupImageError" role="alert" class="whitespace-pre-line text-sm font-semibold text-red-700 dark:text-red-300">{{ popupImageError }}</p>
                <p class="text-xs opacity-60">เลือกได้หลายรูปพร้อมกัน รองรับ JPG, PNG, WebP และ GIF รูปละไม่เกิน 8 MB</p>
              </div>
              <div class="grid gap-3 sm:grid-cols-2">
                <label class="block text-sm font-bold">เริ่มแสดง
                  <input type="datetime-local" :value="toLocal(editing.startAt)" class="mt-1 w-full rounded-xl border border-current/20 bg-transparent px-3 py-2 font-normal" @input="editing.startAt = fromLocal(($event.target as HTMLInputElement).value)">
                </label>
                <label class="block text-sm font-bold">สิ้นสุดการแสดง
                  <input type="datetime-local" :value="toLocal(editing.endAt)" class="mt-1 w-full rounded-xl border border-current/20 bg-transparent px-3 py-2 font-normal" @input="editing.endAt = fromLocal(($event.target as HTMLInputElement).value)">
                </label>
              </div>
              <p class="text-xs opacity-70">ไม่ใส่วันที่ = ไม่จำกัดด้านนั้น เมื่อพ้นวันสิ้นสุด ระบบหยุดแสดงเองอัตโนมัติ ตัวอย่างทางขวาอัปเดตทันที</p>
              <div class="flex flex-wrap gap-2">
                <button type="submit" :disabled="busy || uploading" class="inline-flex items-center gap-2 rounded-xl bg-[#00C864] px-4 py-2.5 text-sm font-bold text-[#022C22] hover:bg-[#00b359] disabled:opacity-50"><Save class="size-4" />{{ busy ? 'กำลังบันทึก…' : 'บันทึก Popup' }}</button>
                <button type="button" class="rounded-xl border border-current/20 px-4 py-2.5 text-sm font-bold hover:bg-current/5" @click="cancelEdit">ยกเลิก</button>
              </div>
            </form>
          </template>
        </div>

        <!-- ขวา: Live Preview -->
        <div class="min-w-0" :class="fullPreview ? 'fixed inset-0 z-[90] overflow-auto bg-white p-5 dark:bg-[#061811]' : 'xl:sticky xl:top-4 xl:self-start'">
          <div class="mb-2 flex items-center justify-between gap-2">
            <p class="text-sm font-extrabold">Live Preview <span class="text-xs font-normal opacity-60">— หน้าแรกจริง ปรับตามที่แก้ทันที</span></p>
            <button type="button" class="inline-flex items-center gap-1.5 rounded-lg border border-current/15 px-2.5 py-1.5 text-xs font-bold hover:bg-current/5" @click="fullPreview = !fullPreview">
              <component :is="fullPreview ? Minimize2 : Maximize2" class="size-3.5" />{{ fullPreview ? 'ย่อกลับ' : 'ขยายเต็มจอ' }}
            </button>
          </div>
          <AdminSitePreviewFrame src="/admin/cover-preview" title="ตัวอย่างหน้าปกเว็บไซต์" message-type="igenco-cover-preview"
            :payload="previewPayload" fit :height="previewHeight" :initial-viewport="1280" />
        </div>
      </div>
    </div>
  </div>
</template>
