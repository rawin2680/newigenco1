<script setup lang="ts">
const confirmAdminAction = useAdminConfirmation()
import { Redo2, Undo2, Save, RefreshCw, ExternalLink } from 'lucide-vue-next'
import { mergeCareersPage, type CareersPageContent } from '~/shared/careersPage'
import { translatedContent } from '~/shared/contentTranslations'
import { notifyContentChanged } from '~/composables/useLiveRefresh'
import { isTypingElement, useUndoHistory } from '~/composables/useUndoHistory'
import { useTheme } from '~/composables/useTheme'

const { showToast } = useTheme()
const form = ref<CareersPageContent>(mergeCareersPage(null))
const language = ref<'th' | 'en' | 'zh'>('th')
const translationSource = computed(() => ({
  heroTitle: form.value.heroTitle,
  heroAccent: form.value.heroAccent,
  heroLead: form.value.heroLead,
  heroStats: form.value.heroStats,
  blocks: form.value.blocks
}))
const preview = computed(() => translatedContent(translationSource.value, form.value.translations, language.value))
const loading = ref(true)
const saving = ref(false)
const mediaBusy = ref(false)
const selectedBlock = ref<string | null>(null)
const blockEditor = ref<{ select: (id: string) => void } | null>(null)
const loadError = ref('')
const saveError = ref('')
const savedFromDb = ref(false)
const { canUndo, canRedo, undo, redo, reset, isDirty } = useUndoHistory(form)

async function load() {
  loading.value = true
  loadError.value = ''
  try {
    const res = await $fetch<{ data: unknown }>('/api/admin/careers-page')
    savedFromDb.value = Boolean(res?.data)
    form.value = mergeCareersPage(res?.data)
  } catch (err: any) {
    loadError.value = 'โหลดข้อมูลไม่สำเร็จ: ' + (err?.data?.statusMessage || err?.statusMessage || 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้')
    form.value = mergeCareersPage(null)
  } finally {
    loading.value = false
    await nextTick()
    reset()
  }
}

async function save() {
  if (mediaBusy.value || saving.value) return
  saveError.value = ''
  if (!await confirmAdminAction({
    title: 'ยืนยันการบันทึก',
    message: 'บันทึกหน้าสมัครงานและอัปเดตข้อมูลบนหน้าเว็บใช่หรือไม่?'
  })) return
  saving.value = true
  try {
    await $fetch('/api/admin/careers-page', {
      method: 'PUT',
      body: { data: form.value }
    })
    savedFromDb.value = true
    showToast('บันทึกหน้าสมัครงานเรียบร้อยแล้ว หน้าเว็บจะอัปเดตทันที')
    notifyContentChanged('api::careers-page.careers-page')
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
    <AdminEditorHeader back-label="กลับหน้ารายการ" notifications section="เกี่ยวกับเรา" title="สมัครงาน" @back="$emit('back')">
      <template #actions>
        <ContentLanguagePicker v-model="language" />
        <button type="button" class="p-2 rounded-xl bg-black/5 dark:bg-white/10 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed" :disabled="!canUndo" title="ย้อนกลับ (Ctrl/⌘ + Z)" aria-label="ย้อนกลับ" @click="undo"><Undo2 class="w-4 h-4" /></button>
        <button type="button" class="p-2 rounded-xl bg-black/5 dark:bg-white/10 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed" :disabled="!canRedo" title="ทำซ้ำ (Ctrl/⌘ + Shift + Z หรือ Ctrl + Y)" aria-label="ทำซ้ำ" @click="redo"><Redo2 class="w-4 h-4" /></button>
        <button type="button" class="p-2 rounded-xl bg-black/5 dark:bg-white/10 cursor-pointer" title="โหลดข้อมูลล่าสุด" aria-label="โหลดข้อมูลล่าสุด" :disabled="loading || saving" @click="load"><RefreshCw class="w-4 h-4" :class="loading && 'animate-spin'" /></button>
        <a href="/about/careers" target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 rounded-xl border border-current/15 px-3 py-2 text-xs font-bold hover:bg-current/5"><ExternalLink class="w-3.5 h-3.5" />ดูหน้าเว็บ</a>
        <button type="button" :disabled="saving || loading || mediaBusy" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#00C864] text-[#022C22] hover:bg-[#00b359] font-bold text-xs cursor-pointer shadow-md disabled:opacity-50" title="บันทึก (Ctrl/⌘ + S)" @click="save">
          <Save class="w-4 h-4" />{{ saving ? 'กำลังบันทึก...' : mediaBusy ? 'กำลังอัปโหลดรูป...' : 'บันทึกและเผยแพร่' }}
        </button>
      </template>
    </AdminEditorHeader>
    <div class="mx-auto max-w-7xl space-y-5 px-5 pb-6 sm:px-8 lg:px-10">
      <AdminHowTo tab="about-careers" />
      <p class="text-xs opacity-60">{{ loading ? 'กำลังโหลด…' : savedFromDb ? 'แสดงข้อมูลที่บันทึกไว้ในระบบ' : 'ยังไม่เคยบันทึก: แสดงข้อมูลเริ่มต้นของหน้าเว็บ' }}</p>
      <p v-if="loadError" role="alert" class="rounded-xl bg-amber-500/10 border border-amber-500/30 px-3.5 py-2 text-xs font-bold text-amber-700 dark:text-amber-300">{{ loadError }}</p>
      <p v-if="saveError" role="alert" class="rounded-xl bg-red-500/10 border border-red-500/30 px-3.5 py-2 text-xs font-bold text-red-600 dark:text-red-400">{{ saveError }}</p>

      <AdminContentEditorLayout :loading="loading" preview-label="ABOUT / CAREERS">
        <template #default="{ wide }">
          <ContentTranslationEditor v-if="language !== 'th'" v-model="form.translations" :language="language" :source="translationSource" :disabled="saving" />
          <div v-show="language === 'th'" class="min-w-0 space-y-4">
            <AboutHeroEditorCard v-model:title="form.heroTitle" v-model:accent="form.heroAccent" v-model:lead="form.heroLead" v-model:stats="form.heroStats" />
            <p class="rounded-xl border border-current/10 bg-white p-3 text-xs dark:bg-[#061811]">แต่ละหัวข้อจะแสดงเป็นการ์ดสมัครงาน เมื่อกดการ์ดจะเห็นข้อความและรูปที่อยู่ใต้หัวข้อนั้น</p>
            <NewsBlockEditor ref="blockEditor" v-model="form.blocks" v-model:selected="selectedBlock" :wide="wide" content-label="เนื้อหาหน้าเว็บ" @busy="mediaBusy = $event" />
          </div>
        </template>
        <template #preview>
          <AdminAboutDirectPreview
            :focus-id="selectedBlock"
            :blocks="preview.blocks"
            label="สมัครงาน"
            layout="history"
            :hero-title="preview.heroTitle"
            :hero-accent="preview.heroAccent"
            :hero-lead="preview.heroLead"
            :hero-stats="preview.heroStats"
            @pick="blockEditor?.select($event)"
          />
          <a href="/about/careers" target="_blank" rel="noopener" class="flex items-center justify-center rounded-xl border border-current/15 px-3 py-2 text-xs font-bold hover:border-[#00A854] hover:text-[#00A854]">เปิดดูหน้าจริงบนเว็บ (ข้อมูลที่บันทึกล่าสุด) ↗</a>
        </template>
      </AdminContentEditorLayout>
    </div>
  </div>
</template>
