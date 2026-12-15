<script setup lang="ts">
const confirmAdminAction = useAdminConfirmation()
import { Redo2, Undo2, Save, RefreshCw, ExternalLink } from 'lucide-vue-next'
import { mergeCustomPage, type CustomPageData } from '~/shared/customPage'
import { localizedPageContent } from '~/shared/contentTranslations'
import { notifyContentChanged } from '~/composables/useLiveRefresh'
import { isTypingElement, useUndoHistory } from '~/composables/useUndoHistory'
import { useTheme } from '~/composables/useTheme'

const props = defineProps<{
  slug: string
  defaultTitle?: string
  publicUrl?: string
}>()

defineEmits<{ back: [] }>()

const { showToast } = useTheme()
const form = ref<CustomPageData>(mergeCustomPage(null, props.defaultTitle || props.slug))
const language = ref<'th' | 'en' | 'zh'>('th')
const translationSource = computed(() => localizedPageContent(form.value, 'th'))
const preview = computed(() => localizedPageContent(form.value, language.value))
const loading = ref(true)
const saving = ref(false)
const mediaBusy = ref(false)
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
    form.value = mergeCustomPage(res?.data, props.defaultTitle || props.slug)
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

      <fieldset :disabled="loading" class="grid grid-cols-[minmax(0,1fr)] gap-5 xl:grid-cols-12 items-start">
        <div class="xl:col-span-7 space-y-4 min-w-0">
          <ContentTranslationEditor v-if="language !== 'th'" v-model="form.translations" :language="language" :source="translationSource" :disabled="saving" />
          <div v-show="language === 'th'" class="space-y-4 rounded-2xl border border-emerald-950/10 dark:border-white/10 bg-white dark:bg-[#061811] p-5 sm:p-6 shadow-sm">
            <div class="border-b border-current/10 pb-3">
              <h3 class="text-sm font-extrabold text-[#008A45] dark:text-[#00FF88]">ข้อมูลและเนื้อหาหน้าเว็บ ({{ props.publicUrl || `/pages/${slug}` }})</h3>
              <p class="text-[11px] opacity-60 mt-0.5">ตั้งชื่อหน้า คำอธิบาย และเพิ่มหัวข้อ ข้อความ หรือรูปภาพได้ตามต้องการ</p>
            </div>

            <div class="block text-xs font-bold">
              <span class="mb-1 block">หัวข้อหน้า *</span>
              <AdminRichTextEditor v-model="form.title" :rows="1" :maxlength="200" single-line links aria-label="หัวข้อหน้า" />
            </div>

            <div class="block text-xs font-bold">
              <span class="mb-1 block">คำอธิบายใต้หัวข้อ (ไม่บังคับ)</span>
              <AdminRichTextEditor v-model="form.subtitle" :rows="2" :maxlength="1000" links aria-label="คำอธิบายใต้หัวข้อ" />
            </div>

            <NewsBlockEditor v-model="form.blocks" :wide="false" @busy="mediaBusy = $event" />

            <details class="space-y-3 border-t border-current/10 pt-3">
              <summary class="cursor-pointer text-xs font-bold opacity-75">ตั้งค่า SEO (ไม่บังคับ)</summary>
              <label class="block text-xs font-bold">หัวข้อ SEO<input v-model="form.seoTitle" class="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-black/50 border border-current/15 text-sm" maxlength="120"></label>
              <label class="block text-xs font-bold">คำอธิบาย SEO<textarea v-model="form.seoDescription" class="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-black/50 border border-current/15 text-sm" rows="2" maxlength="320" /></label>
            </details>
          </div>
        </div>

        <div class="xl:col-span-5 xl:sticky xl:top-24 rounded-2xl border border-emerald-950/10 dark:border-white/10 bg-white dark:bg-[#061811] p-5 sm:p-6 space-y-4 shadow-sm min-w-0">
          <div class="flex items-center justify-between border-b border-current/10 pb-3">
            <span class="text-xs font-mono font-bold uppercase tracking-wider text-[#00A854] dark:text-[#00FF88]">ตัวอย่างการแสดงผล (Live Preview)</span>
            <span class="text-[10px] font-mono opacity-55">{{ props.publicUrl || `/pages/${slug}` }}</span>
          </div>
          <div class="space-y-2 border-b border-current/10 pb-3">
            <h4 class="text-xl font-extrabold leading-snug text-[#022C22] dark:text-white">
              <FormattedText :text="preview.title" />
            </h4>
            <p v-if="preview.subtitle" class="text-xs opacity-75">
              <FormattedText :text="preview.subtitle" links />
            </p>
          </div>
          <NewsBlockArticle :blocks="preview.blocks" />
        </div>
      </fieldset>
    </div>
  </div>
</template>
