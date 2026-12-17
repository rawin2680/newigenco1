<script setup lang="ts">
const confirmAdminAction = useAdminConfirmation()
import { Redo2, Undo2, Save, RefreshCw, ExternalLink, MapPin, Phone, Clock, Navigation } from 'lucide-vue-next'
import { mergeLocationPage, type LocationPageContent } from '~/shared/locationPage'
import { mergeContactPage } from '~/shared/contactPage'
import { useStrapiContent } from '~/composables/useStrapiContent'
import { notifyContentChanged } from '~/composables/useLiveRefresh'
import { isTypingElement, useUndoHistory } from '~/composables/useUndoHistory'
import { useTheme } from '~/composables/useTheme'

import { editablePageHeading, paragraphTextStyle } from '~/shared/newsBlocks'

const { showToast } = useTheme()
const { getContactPage } = useStrapiContent()
const { data: fetchedContact } = useAsyncData('admin-location-contact-preview', getContactPage)
const contact = computed(() => fetchedContact.value || mergeContactPage(null))
const mapEmbedUrl = computed(() => {
  const m = /([-\d.]+),\s*([-\d.]+)\s*$/.exec(contact.value.directionsUrl || '')
  const q = m ? `${m[1]},${m[2]}` : contact.value.address
  return q ? `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=16&output=embed` : ''
})
const form = ref<LocationPageContent>(mergeLocationPage(null))
const heading = computed({
  get: () => form.value.heading ?? editablePageHeading(form.value.headingMain, form.value.headingHighlight),
  set: (value: string) => { form.value.heading = value }
})
const loading = ref(true)
const saving = ref(false)
const mediaBusy = ref(false)
const loadError = ref('')
const saveError = ref('')
const savedFromDb = ref(false)
const previewFields = {
  badge: 'ป้ายเล็กด้านบน',
  heading: 'หัวข้อ',
  intro: 'คำอธิบายใต้หัวข้อ'
} as const
const activePreviewField = ref<keyof typeof previewFields>()
const selectedBlock = ref('')
const previewHighlight = 'rounded-sm bg-emerald-500/15 ring-2 ring-emerald-600 ring-offset-2 dark:ring-emerald-400 dark:ring-offset-[#071c14]'
const { canUndo, canRedo, undo, redo, reset, isDirty } = useUndoHistory(form)

async function load() {
  loading.value = true
  activePreviewField.value = undefined
  loadError.value = ''
  try {
    const res = await $fetch<{ data: unknown }>('/api/admin/location-page')
    savedFromDb.value = Boolean(res?.data)
    form.value = mergeLocationPage(res?.data)
  } catch (err: any) {
    loadError.value = 'โหลดข้อมูลไม่สำเร็จ: ' + (err?.data?.statusMessage || err?.statusMessage || 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้')
    form.value = mergeLocationPage(null)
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
    message: 'บันทึกหน้าตำแหน่งที่ตั้งและอัปเดตข้อมูลบนหน้าเว็บใช่หรือไม่?'
  })) return
  saving.value = true
  try {
    await $fetch('/api/admin/location-page', {
      method: 'PUT',
      body: { data: form.value }
    })
    savedFromDb.value = true
    showToast('บันทึกหน้าตำแหน่งที่ตั้ง สำนักงานใหญ่ เรียบร้อยแล้ว หน้าเว็บจะอัปเดตทันที')
    notifyContentChanged('api::location-page.location-page')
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
    <AdminEditorHeader back-label="กลับหน้ารายการ" notifications section="หน้าติดต่อเรา" title="ตำแหน่งที่ตั้งสำนักงานใหญ่" @back="$emit('back')">
      <template #actions>
        <button type="button" class="p-2 rounded-xl bg-black/5 dark:bg-white/10 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed" :disabled="!canUndo" title="ย้อนกลับ (Ctrl/⌘ + Z)" aria-label="ย้อนกลับ" @click="undo"><Undo2 class="w-4 h-4" /></button>
        <button type="button" class="p-2 rounded-xl bg-black/5 dark:bg-white/10 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed" :disabled="!canRedo" title="ทำซ้ำ (Ctrl/⌘ + Shift + Z หรือ Ctrl + Y)" aria-label="ทำซ้ำ" @click="redo"><Redo2 class="w-4 h-4" /></button>
        <button type="button" class="p-2 rounded-xl bg-black/5 dark:bg-white/10 cursor-pointer" title="โหลดข้อมูลล่าสุด" aria-label="โหลดข้อมูลล่าสุด" :disabled="loading || saving" @click="load"><RefreshCw class="w-4 h-4" :class="loading && 'animate-spin'" /></button>
        <a href="/contact/location" target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 rounded-xl border border-current/15 px-3 py-2 text-xs font-bold hover:bg-current/5"><ExternalLink class="w-3.5 h-3.5" />ดูหน้าเว็บ</a>
        <button type="button" :disabled="saving || loading || mediaBusy" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#00C864] text-[#022C22] hover:bg-[#00b359] font-bold text-xs cursor-pointer shadow-md disabled:opacity-50" title="บันทึก (Ctrl/⌘ + S)" @click="save">
          <Save class="w-4 h-4" />{{ saving ? 'กำลังบันทึก...' : mediaBusy ? 'กำลังอัปโหลดรูป...' : 'บันทึกและเผยแพร่' }}
        </button>
      </template>
    </AdminEditorHeader>
    <div class="mx-auto max-w-7xl space-y-5 px-5 pb-6 sm:px-8 lg:px-10">
      <AdminHowTo tab="contact-location" />
      <p class="text-xs opacity-60">{{ loading ? 'กำลังโหลด…' : savedFromDb ? 'แสดงข้อมูลที่บันทึกไว้ในระบบ' : 'ยังไม่เคยบันทึก: แสดงข้อมูลเริ่มต้นของหน้าเว็บ' }}</p>
      <p v-if="loadError" role="alert" class="rounded-xl bg-amber-500/10 border border-amber-500/30 px-3.5 py-2 text-xs font-bold text-amber-700 dark:text-amber-300">{{ loadError }}</p>
      <p v-if="saveError" role="alert" class="rounded-xl bg-red-500/10 border border-red-500/30 px-3.5 py-2 text-xs font-bold text-red-600 dark:text-red-400">{{ saveError }}</p>

      <AdminContentEditorLayout :loading="loading" preview-label="/contact/location">
        <template #default="{ wide }">
          <div class="space-y-4 rounded-2xl border border-emerald-950/10 dark:border-white/10 bg-white dark:bg-[#061811] p-5 sm:p-6 shadow-sm">
            <div class="pb-2 border-b border-current/10">
              <h3 class="text-sm font-extrabold text-[#00A854] dark:text-[#00FF88]">ส่วนหัวเรื่องหน้าตำแหน่งที่ตั้ง</h3>
              <AdminFieldWhere class="mt-1" :places="['ส่วนบนสุดของหน้า /contact/location']" />
              <p class="text-[11px] opacity-60 mt-0.5">ป้ายด้านบน หัวข้อใหญ่ และคำอธิบายที่แสดงด้านบนสุดของหน้า /contact/location</p>
            </div>
            <div class="block text-xs font-bold" @focusin="activePreviewField = 'badge'">
              <span class="mb-1 block">ป้ายเล็กด้านบน</span>
              <AdminRichTextEditor v-model="form.badge" :rows="1" :maxlength="300" single-line links aria-label="ป้ายเล็กด้านบน" />
            </div>
            <div class="block text-xs font-bold" @focusin="activePreviewField = 'heading'">
                <span class="mb-1 block">หัวข้อ</span>
                <AdminRichTextEditor v-model="heading" v-model:paragraph-format="form.headingFormat" paragraph-tools :rows="1" :maxlength="4000" single-line links aria-label="หัวข้อ" />
              </div>
            <div class="block text-xs font-bold" @focusin="activePreviewField = 'intro'">
              <span class="mb-1 block">คำอธิบายใต้หัวข้อ</span>
              <AdminRichTextEditor v-model="form.intro" v-model:paragraph-format="form.introFormat" paragraph-tools :rows="2" :maxlength="1000" links aria-label="คำอธิบายใต้หัวข้อ" />
            </div>
          </div>

          <div class="space-y-4 rounded-2xl border border-emerald-950/10 dark:border-white/10 bg-white dark:bg-[#061811] p-5 sm:p-6 shadow-sm" @focusin="activePreviewField = undefined">
          <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-current/10">
            <div>
              <h3 class="text-sm font-extrabold text-[#00A854] dark:text-[#00FF88]">เนื้อหาหน้าตำแหน่งที่ตั้ง สำนักงานใหญ่ (Block Editor)</h3>
              <AdminFieldWhere class="mt-1" :places="['กล่องเนื้อหาเต็มความกว้าง ใต้แผนที่และกล่องข้อมูล']" />
              <p class="text-[11px] opacity-60 mt-0.5">เพิ่มหัวข้อ หัวข้อย่อย หรือรูปภาพ และลากหรือกดลูกศรเพื่อจัดลำดับบน-ล่างได้ตามต้องการ</p>
            </div>
            <span class="text-[11px] font-mono opacity-60">{{ form.blocks.length }} บล็อก</span>
          </div>

          <div class="rounded-xl border border-current/10 bg-black/[0.03] dark:bg-white/[0.04] p-3 text-[11.5px] leading-relaxed">
            <p class="font-bold">หมายเหตุ</p>
            <p class="mt-0.5 opacity-80">ที่อยู่ แผนที่ เบอร์โทร อีเมล และเวลาทำการ ใช้ข้อมูลชุดเดียวกับเมนู <b>ติดต่อเรา › ติดต่อสอบถามหรือขอคำปรึกษา</b></p>
          </div>
          <NewsBlockEditor v-model="form.blocks" v-model:selected="selectedBlock" :wide="wide" content-label="เนื้อหาหน้าเว็บ" @busy="mediaBusy = $event" />
          </div>
        </template>
        <template #preview>
          <p v-if="activePreviewField" class="text-xs font-bold text-emerald-900 dark:text-emerald-200">
            กำลังดูตัวอย่าง · {{ previewFields[activePreviewField] }}
          </p>
          <div class="space-y-4 rounded-2xl border border-current/10 bg-[#f6f8fb] p-4 text-[#0b1424] dark:bg-slate-900/80 dark:text-slate-100">
            <div class="space-y-2">
              <span v-if="form.badge || activePreviewField === 'badge'" class="inline-block rounded-full bg-[#00C864]/15 px-2.5 py-0.5 text-[10px] font-mono font-bold text-[#008A45] dark:text-[#00FF88]"
                :class="activePreviewField === 'badge' && previewHighlight">
                <FormattedText v-if="form.badge" :text="form.badge" links />
                <span v-else>ยังไม่ได้กรอกป้าย</span>
              </span>
              <h4 class="text-lg font-black leading-snug" :class="activePreviewField === 'heading' && previewHighlight" :style="paragraphTextStyle(form.headingFormat)">
                <FormattedText :text="heading || (activePreviewField === 'heading' ? 'ยังไม่ได้กรอกหัวข้อ' : '')" links />
              </h4>
              <p v-if="form.intro || activePreviewField === 'intro'" class="text-xs leading-relaxed" :class="activePreviewField === 'intro' ? previewHighlight : 'opacity-75'" :style="paragraphTextStyle(form.introFormat)">
                <FormattedText :text="form.intro || 'ยังไม่ได้กรอกคำอธิบาย'" links />
              </p>
            </div>

            <div class="rounded-xl border border-slate-200/80 bg-white p-3.5 text-xs space-y-2 dark:border-slate-800 dark:bg-slate-950/70">
              <p class="font-extrabold text-sm">ข้อมูลสำนักงานใหญ่</p>
              <div class="flex items-start gap-2">
                <MapPin class="mt-0.5 size-3.5 shrink-0 text-[#00a854]" />
                <span>{{ contact.address }}</span>
              </div>
              <div v-if="contact.phones[0]" class="flex items-start gap-2">
                <Phone class="mt-0.5 size-3.5 shrink-0 text-[#00a854]" />
                <span>{{ contact.phones.map(p => p.number).join(' · ') }}</span>
              </div>
              <div class="flex items-start gap-2">
                <Clock class="mt-0.5 size-3.5 shrink-0 text-[#00a854]" />
                <span><FormattedText :text="contact.officeHours" links /></span>
              </div>
            </div>

            <div v-if="mapEmbedUrl" class="overflow-hidden rounded-xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-950/70">
              <iframe :src="mapEmbedUrl" title="แผนที่สำนักงานใหญ่" class="h-44 w-full border-0" loading="lazy" />
              <div v-if="contact.directionsUrl || contact.mapUrl" class="flex items-center justify-center gap-1.5 border-t border-slate-100 py-2 text-[11px] font-bold text-[#00a854] dark:border-slate-800">
                <Navigation class="size-3.5" />เปิดนำทางด้วย Google Maps
              </div>
            </div>

            <div v-if="form.blocks.length" class="rounded-xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-950/70">
              <NewsBlockArticle :blocks="form.blocks" :focus-id="activePreviewField ? undefined : selectedBlock" />
            </div>
          </div>
          <a href="/contact/location" target="_blank" rel="noopener" class="flex items-center justify-center rounded-xl border border-current/15 px-3 py-2 text-xs font-bold hover:border-[#00A854] hover:text-[#00A854]">เปิดดูหน้าจริงบนเว็บ (ข้อมูลที่บันทึกล่าสุด) ↗</a>
        </template>
      </AdminContentEditorLayout>
    </div>
  </div>
</template>
