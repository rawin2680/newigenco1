<script setup lang="ts">
const confirmAdminAction = useAdminConfirmation()
import { Redo2, Undo2, Save, RefreshCw, ExternalLink, Upload, X, Image as ImageIcon } from 'lucide-vue-next'
import { mergeCustomPage, type CustomPageData } from '~/shared/customPage'
import { blankBlock } from '~/shared/newsBlocks'
import { compressImageIfNeeded } from '~/shared/compressImage'
import { localizedPageContent } from '~/shared/contentTranslations'
import { mergeNavbarConfig, type NavbarMenuNode } from '~/shared/navbarConfig'
import { notifyContentChanged } from '~/composables/useLiveRefresh'
import { isTypingElement, useUndoHistory } from '~/composables/useUndoHistory'
import { useTheme } from '~/composables/useTheme'

const props = defineProps<{
  slug: string
  defaultTitle?: string
  publicUrl?: string
  historyLayout?: boolean
  navbarItems?: NavbarMenuNode[]
}>()

defineEmits<{ back: [] }>()

const { showToast } = useTheme()
const selectedBlock = ref('')
const blockEditor = ref<{ select: (id: string) => void } | null>(null)
const { data: fetchedNavbar } = useAsyncData(
  'custom-page-editor-navbar',
  () => (props.navbarItems?.length ? Promise.resolve({ data: { items: props.navbarItems } }) : $fetch<{ data: unknown }>('/api/navbar-config')),
  { watch: [() => props.navbarItems] }
)
const targetPagePath = computed(() => (props.publicUrl || `/pages/${props.slug}`).replace(/\/+$/, ''))
const isAboutPage = computed(() => {
  const navbar = props.navbarItems?.length ? { items: props.navbarItems } : mergeNavbarConfig(fetchedNavbar.value?.data)
  const aboutNode = navbar.items.find(
    item => item.id === 'nav-about' || item.sectionId === 'about' || item.labelKey === 'about'
  )
  return Boolean(aboutNode?.children?.some(child => child.href?.replace(/\/+$/, '') === targetPagePath.value))
})
const parentTopic = computed(() => {
  const navbar = mergeNavbarConfig(fetchedNavbar.value?.data)
  for (const item of navbar.items) {
    if (item.href?.startsWith('/pages/') && item.children?.some(child => child.href?.replace(/\/+$/, '') === targetPagePath.value)) {
      return item
    }
  }
  return null
})
const useHistoryLayout = computed(() => Boolean(props.historyLayout) || isAboutPage.value || Boolean(parentTopic.value))
const form = ref<CustomPageData>(mergeCustomPage(null, props.defaultTitle || props.slug))
const language = ref<'th' | 'en' | 'zh'>('th')
const translationSource = computed(() => localizedPageContent(form.value, 'th'))
const preview = computed(() => localizedPageContent(form.value, language.value))
const outlineTop = computed(() => [{
  id: 'page-heading',
  icon: 'title' as const,
  label: 'หัวข้อและคำอธิบาย',
  warn: form.value.title.trim() ? '' : 'ยังไม่ได้ใส่หัวข้อหน้า'
}])
const outlineBottom = [{ id: 'page-seo', icon: 'seo' as const, label: 'ลิงก์และ Google (SEO)' }]
const loading = ref(true)
const saving = ref(false)
const mediaBusy = ref(false)
const uploadingCover = ref(false)
const coverPicker = ref<{ open: () => void } | null>(null)

async function uploadCoverImage(event: Event) {
  const input = event.target as HTMLInputElement
  const rawFile = input.files?.[0]
  input.value = ''
  if (!rawFile) return
  mediaBusy.value = true
  uploadingCover.value = true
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
      form.value.coverImage = url
      showToast('อัปโหลดรูปปกสำเร็จ')
      await nextTick()
      coverPicker.value?.open()
    }
  } catch (err: any) {
    showToast(err?.data?.statusMessage || 'อัปโหลดรูปปกไม่สำเร็จ', 'error')
  } finally {
    mediaBusy.value = false
    uploadingCover.value = false
  }
}
const loadError = ref('')
const saveError = ref('')
const savedFromDb = ref(false)
const { canUndo, canRedo, undo, redo, reset, isDirty } = useUndoHistory(form)

async function load() {
  if (!props.slug) return
  loading.value = true
  loadError.value = ''
  try {
    const res = await $fetch<{ data: unknown; saved?: boolean }>(`/api/admin/custom-pages/${encodeURIComponent(props.slug)}`)
    savedFromDb.value = Boolean(res?.saved ?? res?.data)
    const merged = mergeCustomPage(res?.data, props.defaultTitle || props.slug)
    if (useHistoryLayout.value && merged.blocks.length === 0) {
      const h = blankBlock('heading')
      h.data.level = 'h2'
      h.data.title = '01 - ' + (merged.title || 'หัวข้อแรก')
      const p = blankBlock('paragraph')
      p.data.text = 'รายละเอียดเนื้อหา...'
      merged.blocks = [h, p]
    }
    form.value = merged
  } catch (err: any) {
    loadError.value = 'โหลดข้อมูลไม่สำเร็จ: ' + (err?.data?.statusMessage || err?.statusMessage || 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้')
    form.value = mergeCustomPage(null, props.defaultTitle || props.slug)
  } finally {
    loading.value = false
    await nextTick()
    reset()
  }
}

watch(() => props.slug, () => {
  load()
})

async function save() {
  if (saving.value || loading.value || mediaBusy.value) return
  saveError.value = ''
  if (!await confirmAdminAction({
    title: 'ยืนยันการบันทึก',
    message: `บันทึกหน้า "${props.defaultTitle || form.value.title}" และอัปเดตบนหน้าเว็บใช่หรือไม่?`
  })) return
  saving.value = true
  try {
    await $fetch(`/api/admin/custom-pages/${encodeURIComponent(props.slug)}`, {
      method: 'PUT',
      body: { data: form.value }
    })
    savedFromDb.value = true
    showToast('บันทึกหน้าเว็บเรียบร้อยแล้ว หน้าเว็บจะอัปเดตทันที')
    notifyContentChanged('api::custom-page.custom-page')
    reset()
  } catch (err: any) {
    saveError.value = 'บันทึกไม่สำเร็จ: ' + (err?.data?.statusMessage || err?.data?.message || err?.statusMessage || 'เกิดข้อผิดพลาด')
  } finally {
    saving.value = false
  }
}

function onKeydown(event: KeyboardEvent) {
  if (!(event.metaKey || event.ctrlKey) || event.altKey || document.querySelector('[role="alertdialog"]')) return
  const key = event.key.toLowerCase()
  const wantsUndo = key === 'z' && !event.shiftKey
  const wantsRedo = (key === 'z' && event.shiftKey) || (key === 'y' && event.ctrlKey && !event.metaKey)
  if (key === 's') {
    event.preventDefault()
    if (!saving.value) save()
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

defineExpose({ isDirty })
</script>

<template>
  <div class="space-y-5">
    <AdminEditorHeader notifications section="หน้าเว็บกำหนดเอง" :title="defaultTitle || form.title || slug" :description="`URL: ${props.publicUrl || '/pages/' + slug}`" @back="$emit('back')">
      <template #actions>
        <ContentLanguagePicker v-model="language" />
        <button type="button" class="p-2 rounded-xl bg-black/5 dark:bg-white/10 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed" :disabled="!canUndo" title="ย้อนกลับ (Ctrl/⌘ + Z)" aria-label="ย้อนกลับ" @click="undo"><Undo2 class="w-4 h-4" /></button>
        <button type="button" class="p-2 rounded-xl bg-black/5 dark:bg-white/10 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed" :disabled="!canRedo" title="ทำซ้ำ (Ctrl/⌘ + Shift + Z หรือ Ctrl + Y)" aria-label="ทำซ้ำ" @click="redo"><Redo2 class="w-4 h-4" /></button>
        <button type="button" class="p-2 rounded-xl bg-black/5 dark:bg-white/10 cursor-pointer" title="โหลดข้อมูลล่าสุด" aria-label="โหลดข้อมูลล่าสุด" :disabled="loading || saving" @click="load"><RefreshCw class="w-4 h-4" :class="loading && 'animate-spin'" /></button>
        <a :href="props.publicUrl || `/pages/${slug}`" target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 rounded-xl border border-current/15 px-3 py-2 text-xs font-bold hover:bg-current/5"><ExternalLink class="w-3.5 h-3.5" />ดูหน้าเว็บ</a>
        <button type="button" :disabled="saving || loading || mediaBusy" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#00C864] text-[#022C22] hover:bg-[#00b359] font-bold text-xs cursor-pointer shadow-md disabled:opacity-50" title="บันทึก (Ctrl/⌘ + S)" @click="save">
          <Save class="w-4 h-4" />{{ saving ? 'กำลังบันทึก...' : mediaBusy ? 'กำลังอัปโหลดรูป...' : 'บันทึกและเผยแพร่' }}
        </button>
      </template>
    </AdminEditorHeader>

    <div class="mx-auto max-w-7xl space-y-5 px-5 pb-6 sm:px-8 lg:px-10">
      <AdminHowTo tab="custom-page" />
      <p class="text-xs opacity-60">{{ loading ? 'กำลังโหลด…' : savedFromDb ? 'แสดงข้อมูลที่บันทึกไว้ในระบบ' : 'ยังไม่เคยบันทึก: แสดงโครงสร้างเริ่มต้นของหน้าเว็บ' }}</p>
      <p v-if="loadError" role="alert" class="rounded-xl bg-amber-500/10 border border-amber-500/30 px-3.5 py-2 text-xs font-bold text-amber-700 dark:text-amber-300">{{ loadError }}</p>
      <p v-if="saveError" role="alert" class="rounded-xl bg-red-500/10 border border-red-500/30 px-3.5 py-2 text-xs font-bold text-red-600 dark:text-red-400">{{ saveError }}</p>

      <AdminContentEditorLayout :loading="loading" :preview-label="props.publicUrl || `/pages/${slug}`">
        <template #default="{ wide }">
          <ContentTranslationEditor v-if="language !== 'th'" v-model="form.translations" :language="language" :source="translationSource" :disabled="saving" />
          <div v-show="language === 'th'" class="min-w-0 space-y-4">
            <template v-if="useHistoryLayout">
              <AboutHeroEditorCard v-model:title="form.title" v-model:accent="form.heroAccent" v-model:lead="form.subtitle" v-model:stats="form.heroStats" />
              <div v-if="props.historyLayout" class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-3 shadow-xs dark:border-white/10 dark:bg-slate-900/75">
                <div class="flex items-center gap-3">
                  <div class="flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-current/15 bg-slate-50 dark:bg-slate-900">
                    <div v-if="form.coverImage" class="relative size-full"><FramedImage :src="form.coverImage" :alt="form.title" /></div>
                    <ImageIcon v-else class="size-5 opacity-35" />
                  </div>
                  <div>
                    <p class="text-xs font-bold">รูปปกการ์ด (แสดงบนหน้าหัวข้อ)</p>
                    <p class="text-[11px] opacity-60">แนะนำสัดส่วนแนวนอนหรือ 16:10</p>
                  </div>
                </div>
                <div class="flex flex-wrap items-center gap-2">
                  <label class="inline-flex items-center gap-1.5 rounded-xl bg-[#00C864] px-3 py-1.5 text-xs font-bold text-[#022C22] hover:bg-[#00b359] cursor-pointer">
                    <Upload class="size-3.5" />
                    {{ uploadingCover ? 'กำลังอัปโหลด...' : 'อัปโหลดรูปปก' }}
                    <input type="file" accept="image/*" class="hidden" @change="uploadCoverImage" />
                  </label>
                  <AdminImageFramePicker ref="coverPicker" v-model="form.coverImage" :ratio="16 / 10" ratio-label="16:10" frame-name="รูปปกการ์ด" where="ของการ์ดหน้านี้ในหน้าหัวข้อ" />
                  <button v-if="form.coverImage" type="button" class="inline-flex items-center gap-1 rounded-xl border border-red-500/30 px-2.5 py-1.5 text-xs font-bold text-red-600 hover:bg-red-500/10 cursor-pointer" @click="form.coverImage = ''">
                    <X class="size-3.5" />ลบรูป
                  </button>
                </div>
              </div>
            </template>
            <NewsBlockEditor
              ref="blockEditor"
              v-model="form.blocks"
              v-model:selected="selectedBlock"
              :wide="wide"
              :top="useHistoryLayout ? undefined : outlineTop"
              :bottom="useHistoryLayout ? undefined : outlineBottom"
              :top-label="useHistoryLayout ? undefined : 'ข้อมูลหลัก'"
              content-label="เนื้อหาหน้าเว็บ"
              @busy="mediaBusy = $event"
            >
              <template v-if="!useHistoryLayout" #panel="{ id }">
                <section v-if="id === 'page-heading'" class="space-y-4 rounded-2xl border border-current/10 bg-white p-4 sm:p-5 dark:bg-[#061811]">
                  <h3 class="text-base font-extrabold">หัวข้อและคำอธิบาย</h3>
                  <div class="text-xs font-bold">
                    <span class="mb-1 block">หัวข้อหน้า *</span>
                    <AdminRichTextEditor v-model="form.title" v-model:paragraph-format="form.titleFormat" paragraph-tools :rows="1" :maxlength="200" single-line links aria-label="หัวข้อหน้า" />
                  </div>
                  <div class="text-xs font-bold">
                    <span class="mb-1 block">คำอธิบายใต้หัวข้อ (ไม่บังคับ)</span>
                    <AdminRichTextEditor v-model="form.subtitle" v-model:paragraph-format="form.subtitleFormat" paragraph-tools :rows="2" :maxlength="1000" links aria-label="คำอธิบายใต้หัวข้อ" />
                  </div>
                </section>
                <div v-else-if="id === 'page-seo'" class="space-y-3">
                  <label class="block text-xs font-bold">หัวข้อ SEO<input v-model="form.seoTitle" class="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-black/50 border border-current/15 text-sm" maxlength="120"></label>
                  <label class="block text-xs font-bold">คำอธิบาย SEO<textarea v-model="form.seoDescription" class="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-black/50 border border-current/15 text-sm" rows="2" maxlength="320" /></label>
                </div>
              </template>
            </NewsBlockEditor>
          </div>
        </template>
        <template #preview>
          <template v-if="useHistoryLayout">
            <AdminAboutDirectPreview
              :focus-id="selectedBlock"
              :blocks="preview.blocks"
              :label="parentTopic?.label || preview.title || slug"
              layout="history"
              :hero-title="preview.title"
              :hero-accent="preview.heroAccent"
              :hero-lead="preview.subtitle"
              :hero-stats="(preview.heroStats || []).filter(s => s.value.trim() || s.label.trim())"
              @pick="blockEditor?.select($event)"
            />
            <a :href="props.publicUrl || `/pages/${slug}`" target="_blank" rel="noopener" class="flex items-center justify-center rounded-xl border border-current/15 px-3 py-2 text-xs font-bold hover:border-[#00A854] hover:text-[#00A854]">เปิดดูหน้าจริงบนเว็บ (ข้อมูลที่บันทึกล่าสุด) ↗</a>
          </template>
          <NewsArticleShowcase v-else class="rounded-xl" :custom-page="preview" preview />
        </template>
      </AdminContentEditorLayout>
    </div>
  </div>
</template>
