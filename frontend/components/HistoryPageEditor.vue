<script setup lang="ts">
const selectedBlock = ref('')
const blockEditor = ref<{ select: (id: string) => void } | null>(null)
const confirmAdminAction = useAdminConfirmation()
import { Redo2, Undo2, Save, RefreshCw, ExternalLink } from 'lucide-vue-next'
import { mergeHistoryPage, type HistoryPageContent } from '~/shared/historyPage'
import { translatedContent } from '~/shared/contentTranslations'
import { notifyContentChanged } from '~/composables/useLiveRefresh'
import { isTypingElement, useUndoHistory } from '~/composables/useUndoHistory'
import { useTheme } from '~/composables/useTheme'

const { showToast } = useTheme()
const form = ref<HistoryPageContent>(mergeHistoryPage(null))
const language = ref<'th' | 'en' | 'zh'>('th')
const translationSource = computed(() => ({ blocks: form.value.blocks }))
const preview = computed(() => translatedContent(translationSource.value, form.value.translations, language.value))
const loading = ref(true)
const saving = ref(false)
const mediaBusy = ref(false)
const loadError = ref('')
const saveError = ref('')
const savedFromDb = ref(false)
const { canUndo, canRedo, undo, redo, reset, isDirty } = useUndoHistory(form)

async function load() {
  loading.value = true
  loadError.value = ''
  try {
    const res = await $fetch<{ data: unknown }>('/api/admin/history-page')
    savedFromDb.value = Boolean(res?.data)
    form.value = mergeHistoryPage(res?.data)
  } catch (err: any) {
    loadError.value = 'โหลดข้อมูลไม่สำเร็จ: ' + (err?.data?.statusMessage || err?.statusMessage || 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้')
    form.value = mergeHistoryPage(null)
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
    message: 'บันทึกหน้าประวัติความเป็นมาและอัปเดตข้อมูลบนหน้าเว็บใช่หรือไม่?'
  })) return
  saving.value = true
  try {
    await $fetch('/api/admin/history-page', {
      method: 'PUT',
      body: { data: form.value }
    })
    savedFromDb.value = true
    showToast('บันทึกหน้าประวัติความเป็นมาเรียบร้อยแล้ว หน้าเว็บจะอัปเดตทันที')
    notifyContentChanged('api::history-page.history-page')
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
    <AdminEditorHeader back-label="กลับหน้ารายการ" notifications section="เกี่ยวกับเรา" title="ประวัติความเป็นมา" @back="$emit('back')">
      <template #actions>
        <ContentLanguagePicker v-model="language" />
        <button type="button" class="p-2 rounded-xl bg-black/5 dark:bg-white/10 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed" :disabled="!canUndo" title="ย้อนกลับ (Ctrl/⌘ + Z)" aria-label="ย้อนกลับ" @click="undo"><Undo2 class="w-4 h-4" /></button>
        <button type="button" class="p-2 rounded-xl bg-black/5 dark:bg-white/10 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed" :disabled="!canRedo" title="ทำซ้ำ (Ctrl/⌘ + Shift + Z หรือ Ctrl + Y)" aria-label="ทำซ้ำ" @click="redo"><Redo2 class="w-4 h-4" /></button>
        <button type="button" class="p-2 rounded-xl bg-black/5 dark:bg-white/10 cursor-pointer" title="โหลดข้อมูลล่าสุด" aria-label="โหลดข้อมูลล่าสุด" :disabled="loading || saving" @click="load"><RefreshCw class="w-4 h-4" :class="loading && 'animate-spin'" /></button>
        <a href="/about/history" target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 rounded-xl border border-current/15 px-3 py-2 text-xs font-bold hover:bg-current/5"><ExternalLink class="w-3.5 h-3.5" />ดูหน้าเว็บ</a>
        <button type="button" :disabled="saving || loading || mediaBusy" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#00C864] text-[#022C22] hover:bg-[#00b359] font-bold text-xs cursor-pointer shadow-md disabled:opacity-50" title="บันทึก (Ctrl/⌘ + S)" @click="save">
          <Save class="w-4 h-4" />{{ saving ? 'กำลังบันทึก...' : mediaBusy ? 'กำลังอัปโหลดรูป...' : 'บันทึกและเผยแพร่' }}
        </button>
      </template>
    </AdminEditorHeader>
    <div class="mx-auto max-w-7xl space-y-5 px-5 pb-6 sm:px-8 lg:px-10">
      <AdminHowTo tab="history" />
      <p class="text-xs opacity-60">{{ loading ? 'กำลังโหลด…' : savedFromDb ? 'แสดงข้อมูลที่บันทึกไว้ในระบบ' : 'ยังไม่เคยบันทึก: แสดงข้อมูลเริ่มต้นของหน้าเว็บ' }}</p>
      <p v-if="loadError" role="alert" class="rounded-xl bg-amber-500/10 border border-amber-500/30 px-3.5 py-2 text-xs font-bold text-amber-700 dark:text-amber-300">{{ loadError }}</p>
      <p v-if="saveError" role="alert" class="rounded-xl bg-red-500/10 border border-red-500/30 px-3.5 py-2 text-xs font-bold text-red-600 dark:text-red-400">{{ saveError }}</p>

      <fieldset :disabled="loading" class="grid grid-cols-[minmax(0,1fr)] gap-5 xl:grid-cols-12 items-start">
        <ContentTranslationEditor v-if="language !== 'th'" v-model="form.translations" :language="language" :source="translationSource" :disabled="saving" class="xl:col-span-7 min-w-0" />
        <div v-show="language === 'th'" class="xl:col-span-7 space-y-4 rounded-2xl border border-emerald-950/10 dark:border-white/10 bg-white dark:bg-[#061811] p-5 sm:p-6 shadow-sm">
          <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-current/10">
            <div>
              <h3 class="text-sm font-extrabold text-[#00A854] dark:text-[#00FF88]">เนื้อหาหน้าประวัติความเป็นมา (Block Editor)</h3>
              <p class="text-[11px] opacity-60 mt-0.5">ทั้งหมดนี้คือเนื้อหาหลักของหน้า /about/history ดูหน้าตาจริงได้ที่ตัวอย่างด้านขวา</p>
            </div>
            <span class="text-[11px] font-mono opacity-60">{{ form.blocks.length }} บล็อก</span>
          </div>

          <AdminBlockGuide />
          <AdminFieldWhere warn="ตัวเลขเด่น 4 กล่องบนสุด, แถบ “การรับรองและการขึ้นทะเบียน” และแถบ “พันธมิตร” ยังเขียนไว้ในโค้ด แก้จากที่นี่ไม่ได้" />
          <NewsBlockEditor ref="blockEditor" v-model="form.blocks" v-model:selected="selectedBlock" :wide="false" @busy="mediaBusy = $event" />
        </div>

        <div class="xl:col-span-5 xl:sticky xl:top-32 rounded-2xl border border-current/10 bg-white/80 dark:bg-[#071c14]/90 p-5 sm:p-6 space-y-4">
          <div class="flex items-center justify-between border-b border-current/10 pb-3">
            <span class="text-xs font-mono font-bold uppercase tracking-wider text-[#00A854] dark:text-[#00FF88]">ตัวอย่างการแสดงผล (Live Preview)</span>
            <span class="text-[10px] font-mono opacity-55">ABOUT / HISTORY</span>
          </div>
          <AdminSitePreviewFrame :focus-id="selectedBlock" @pick="blockEditor?.select($event)" src="/admin/about-preview" title="พรีวิวหน้าประวัติความเป็นมา" message-type="igenco-about-preview"
            :payload="{ blocks: preview.blocks, label: 'ประวัติความเป็นมา' }" fit :height="1600" />
          <a href="/about/history" target="_blank" rel="noopener" class="flex items-center justify-center rounded-xl border border-current/15 px-3 py-2 text-xs font-bold hover:border-[#00A854] hover:text-[#00A854]">เปิดดูหน้าจริงบนเว็บ (ข้อมูลที่บันทึกล่าสุด) ↗</a>
        </div>
      </fieldset>
    </div>
  </div>
</template>
