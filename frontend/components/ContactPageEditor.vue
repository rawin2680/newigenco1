<script setup lang="ts">
const confirmAdminAction = useAdminConfirmation()
import { Redo2, Undo2, Save, RefreshCw, ExternalLink, Phone, Mail, Clock, MapPin, ShieldCheck, Send, Settings2 } from 'lucide-vue-next'
import { mergeContactPage, isValidEmail, isValidPhone, isValidSocialUrl, type ContactPageContent } from '~/shared/contactPage'
import { notifyContentChanged } from '~/composables/useLiveRefresh'
import { isTypingElement, useUndoHistory } from '~/composables/useUndoHistory'
import { useTheme } from '~/composables/useTheme'

// แก้ไขหน้าติดต่อเรา (/contact) — ข้อมูลเบอร์โทร ที่อยู่ และแผนที่ ใช้ร่วมกับหน้า /contact/location และส่วนท้ายเว็บ
import { editablePageHeading, paragraphTextStyle } from '~/shared/newsBlocks'

const { showToast } = useTheme()
const form = ref<ContactPageContent>(mergeContactPage(null))
const heading = computed({
  get: () => form.value.heading ?? editablePageHeading(form.value.headingMain, form.value.headingHighlight),
  set: (value: string) => { form.value.heading = value }
})
const previewFields = { badge: 'ป้ายเล็กด้านบน', heading: 'หัวข้อ', intro: 'ข้อความแนะนำ' }
const contactOutline = [
  { id: 'contact-heading', label: 'หัวเรื่อง' },
  { id: 'contact-hours', label: 'เวลาทำการ' },
  { id: 'contact-trust', label: 'มาตรฐานและการรับรอง' },
  { id: 'contact-channels', label: 'ช่องทางติดต่อ' },
  { id: 'contact-address', label: 'ที่ตั้งและแผนที่' },
  { id: 'contact-inquiry', label: 'แบบฟอร์มติดต่อ' },
  { id: 'contact-seo', label: 'ลิงก์และ Google (SEO)' }
]
const editorContent = ref<HTMLElement | null>(null)
function goToSection(id: string) {
  const section = editorContent.value?.querySelector<HTMLElement>('#' + id)
  section?.scrollIntoView({ block: 'start' })
  section?.focus({ preventScroll: true })
}
const activePreviewField = ref<keyof typeof previewFields>()
const previewHighlight = 'rounded-sm bg-emerald-500/15 ring-2 ring-emerald-600 dark:ring-emerald-400'
const loading = ref(true)
const saving = ref(false)
const loadError = ref('')
const saveError = ref('')
const savedFromStrapi = ref(false)
const { canUndo, canRedo, undo, redo, reset, isDirty } = useUndoHistory(form)
const field = 'w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-black/50 border border-current/15 text-sm focus:outline-none focus:border-[#00A854]'
const small = 'rounded-lg border border-current/15 bg-white dark:bg-white/5 px-2.5 py-1.5 text-xs font-bold disabled:opacity-30 cursor-pointer hover:bg-current/5'

async function load() {
  loading.value = true
  loadError.value = ''
  try {
    const res = await $fetch<{ data: unknown }>('/api/admin/contact-page')
    savedFromStrapi.value = Boolean(res?.data)
    // ยังไม่เคยบันทึก = เริ่มจากข้อความเดิมของหน้าเว็บ
    form.value = mergeContactPage(res?.data)
  } catch (err: any) {
    loadError.value = 'โหลดข้อมูลไม่สำเร็จ: ' + (err?.data?.statusMessage || err?.statusMessage || 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้')
    form.value = mergeContactPage(null)
  } finally {
    loading.value = false
    await nextTick()
    reset()
  }
}

function moveItem<T>(list: T[], index: number, direction: -1 | 1) {
  const to = index + direction
  if (to < 0 || to >= list.length) return
  ;[list[index], list[to]] = [list[to]!, list[index]!]
}

const problems = computed(() => {
  const list: string[] = []
  form.value.phones.forEach((p, i) => { if (p.number.trim() && !isValidPhone(p.number)) list.push(`เบอร์โทรที่ ${i + 1} ไม่ถูกต้อง`) })
  form.value.emails.forEach((e, i) => { if (e.address.trim() && !isValidEmail(e.address)) list.push(`อีเมลที่ ${i + 1} ไม่ถูกต้อง`) })
  for (const key of ['mapUrl', 'directionsUrl'] as const) {
    if (form.value[key].trim() && !/^https?:\/\//.test(form.value[key].trim())) list.push('ลิงก์แผนที่ต้องขึ้นต้นด้วย https://')
  }
  for (const key of ['youtubeUrl', 'facebookUrl'] as const) {
    const v = form.value[key]?.trim()
    if (v && !isValidSocialUrl(key, v)) list.push((key === 'youtubeUrl' ? 'ลิงก์ YouTube' : 'ลิงก์ Facebook') + 'ต้องขึ้นต้นด้วย https:// และเป็นเว็บของ ' + (key === 'youtubeUrl' ? 'YouTube' : 'Facebook'))
  }
  return list
})

async function save() {
  if (saving.value || loading.value) return
  saveError.value = ''
  if (problems.value.length) {
    saveError.value = problems.value.join(' · ')
    return
  }
  if (!await confirmAdminAction({
    title: 'ยืนยันการบันทึก',
    message: 'บันทึกหน้าติดต่อเราและอัปเดตข้อมูลบนหน้าเว็บใช่หรือไม่?'
  })) return
  saving.value = true
  try {
    const body = {
      ...form.value,
      phones: form.value.phones.filter(p => p.number.trim()),
      emails: form.value.emails.filter(e => e.address.trim()),
      trustBadges: form.value.trustBadges.filter(t => t.trim()),
      topicOptions: form.value.topicOptions.filter(t => t.trim())
    }
    await $fetch('/api/admin/contact-page', { method: 'PUT', body })
    savedFromStrapi.value = true
    showToast('บันทึกหน้าติดต่อเราเรียบร้อยแล้ว หน้าเว็บจะอัปเดตทันที')
    notifyContentChanged('api::contact-page.contact-page')
    reset()
  } catch (err: any) {
    saveError.value = 'บันทึกไม่สำเร็จ: ' + (err?.data?.statusMessage || err?.data?.message || err?.statusMessage || 'เกิดข้อผิดพลาด')
  } finally {
    saving.value = false
  }
}

// คีย์ลัดย้อนกลับ/ทำซ้ำ (เหมือนหน้าต่างแก้ข่าว/สินค้า: ในช่องข้อความใช้การย้อนกลับของเบราว์เซอร์)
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

defineEmits<{ back: [] }>()
defineExpose({ isDirty })
</script>

<template>
  <div class="space-y-5">
    <AdminEditorHeader back-label="กลับหน้ารายการ" notifications section="หน้าติดต่อเรา" title="ติดต่อสอบถามหรือขอคำปรึกษา" description="ปรับปรุงข้อมูลหน้าติดต่อเรา ช่องทางติดต่อ และแบบฟอร์มขอรับคำปรึกษา" @back="$emit('back')">
      <template #actions>
        <button type="button" class="p-2 rounded-xl bg-black/5 dark:bg-white/10 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed" :disabled="!canUndo" title="ย้อนกลับ (Ctrl/⌘ + Z)" aria-label="ย้อนกลับ" @click="undo"><Undo2 class="w-4 h-4" /></button>
        <button type="button" class="p-2 rounded-xl bg-black/5 dark:bg-white/10 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed" :disabled="!canRedo" title="ทำซ้ำ (Ctrl/⌘ + Shift + Z หรือ Ctrl + Y)" aria-label="ทำซ้ำ" @click="redo"><Redo2 class="w-4 h-4" /></button>
        <button type="button" class="p-2 rounded-xl bg-black/5 dark:bg-white/10 cursor-pointer" title="โหลดข้อมูลล่าสุด" aria-label="โหลดข้อมูลล่าสุด" :disabled="loading || saving" @click="load"><RefreshCw class="w-4 h-4" :class="loading && 'animate-spin'" /></button>
        <a href="/contact" target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 rounded-xl border border-current/15 px-3 py-2 text-xs font-bold hover:bg-current/5"><ExternalLink class="w-3.5 h-3.5" />ดูหน้าเว็บ</a>
        <button type="button" :disabled="saving || loading" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#00C864] text-[#022C22] hover:bg-[#00b359] font-bold text-xs cursor-pointer shadow-md disabled:opacity-50" title="บันทึก (Ctrl/⌘ + S)" @click="save">
          <Save class="w-4 h-4" />{{ saving ? 'กำลังบันทึก...' : 'บันทึกและเผยแพร่' }}
        </button>
      </template>

    </AdminEditorHeader>
    <div class="mx-auto max-w-7xl space-y-5 px-5 pb-6 sm:px-8 lg:px-10">
      <AdminHowTo tab="contact" />
      <p class="text-xs opacity-60">{{ loading ? 'กำลังโหลด…' : savedFromStrapi ? 'แสดงข้อมูลที่บันทึกไว้ในระบบ' : 'ยังไม่เคยบันทึก: แสดงข้อความเดิมของหน้าเว็บ' }}</p>
      <p v-if="loadError" role="alert" class="rounded-xl bg-amber-500/10 border border-amber-500/30 px-3.5 py-2 text-xs font-bold text-amber-700 dark:text-amber-300">{{ loadError }}</p>
      <p v-if="saveError" role="alert" class="rounded-xl bg-red-500/10 border border-red-500/30 px-3.5 py-2 text-xs font-bold text-red-600 dark:text-red-400">{{ saveError }}</p>

      <AdminContentEditorLayout :loading="loading" preview-label="/contact">
        <template #default="{ wide }">
          <div class="grid min-w-0 items-start gap-5" :class="wide ? 'lg:grid-cols-[14.5rem_minmax(0,1fr)]' : '2xl:grid-cols-[14.5rem_minmax(0,1fr)]'">
            <nav aria-label="สารบัญ" class="flex flex-wrap gap-1 rounded-2xl border border-current/10 bg-white p-2 dark:bg-[#061811]"
              :class="wide ? 'lg:sticky lg:top-0 lg:flex-col' : '2xl:sticky 2xl:top-0 2xl:flex-col'">
              <button v-for="item in contactOutline" :key="item.id" type="button"
                class="rounded-xl px-2.5 py-1.5 text-left text-xs font-semibold hover:bg-emerald-500/10"
                @click="goToSection(item.id)">{{ item.label }}</button>
            </nav>
          <div ref="editorContent" class="min-w-0 space-y-5" @focusin="activePreviewField = undefined">
          <template v-if="true">
          <div class="flex items-center gap-3 pt-2">
            <span class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300"><Settings2 class="size-5" aria-hidden="true" /></span>
            <div class="min-w-0"><h2 class="text-lg font-extrabold leading-snug">หัวเรื่องและมาตรฐาน</h2><p class="text-xs opacity-70">ส่วนบนสุดของหน้าติดต่อเรา เวลาทำการ และข้อความรับรอง</p></div>
          </div>
            <section id="contact-heading" tabindex="-1" class="scroll-mt-4 space-y-4 rounded-2xl border border-emerald-950/10 dark:border-white/10 bg-white dark:bg-[#061811] p-5 sm:p-6 shadow-sm">
              <div class="flex items-center gap-2.5 border-b border-current/10 pb-3">
                <span class="inline-flex size-6 items-center justify-center rounded-lg bg-[#00A854] text-xs font-extrabold text-white">1</span>
                <h3 class="text-sm font-extrabold text-[#008A45] dark:text-[#00FF88]">หัวเรื่องหน้าติดต่อเรา</h3>
                <AdminFieldWhere class="mt-1" :places="['ส่วนบนสุดของหน้า /contact (ป้าย หัวข้อ 2 บรรทัด คำแนะนำ)']" />
              </div>
              <div class="block text-xs font-bold" @focusin.stop="activePreviewField = 'badge'"><span class="mb-1 block">ป้ายเล็กด้านบน</span><AdminRichTextEditor v-model="form.badge" :rows="1" :maxlength="500" single-line links aria-label="ป้ายเล็กด้านบน" /></div>
              <div class="block text-xs font-bold" @focusin.stop="activePreviewField = 'heading'">
                <span class="mb-1 block">หัวข้อ</span>
                <AdminRichTextEditor v-model="heading" v-model:paragraph-format="form.headingFormat" paragraph-tools :rows="1" :maxlength="4000" single-line links aria-label="หัวข้อ" />
              </div>
              <div class="block text-xs font-bold" @focusin.stop="activePreviewField = 'intro'"><span class="mb-1 block">ข้อความแนะนำ</span><AdminRichTextEditor v-model="form.intro" v-model:paragraph-format="form.introFormat" paragraph-tools :rows="3" :maxlength="2000" aria-label="ข้อความแนะนำ" links /></div>
            </section>

            <section id="contact-hours" tabindex="-1" class="scroll-mt-4 space-y-4 rounded-2xl border border-emerald-950/10 dark:border-white/10 bg-white dark:bg-[#061811] p-5 sm:p-6 shadow-sm">
              <div class="flex items-center gap-2.5 border-b border-current/10 pb-3">
                <span class="inline-flex size-6 items-center justify-center rounded-lg bg-[#00A854] text-xs font-extrabold text-white">2</span>
                <h3 class="text-sm font-extrabold text-[#008A45] dark:text-[#00FF88]">เวลาทำการ</h3>
                <AdminFieldWhere class="mt-1" :places="['กล่องช่องทางติดต่อหน้า /contact', 'หน้าตำแหน่งที่ตั้ง']" />
              </div>
              <div class="block text-xs font-bold"><span class="mb-1 block">หัวข้อ</span><AdminRichTextEditor v-model="form.officeHoursTitle" :rows="1" :maxlength="500" single-line links aria-label="หัวข้อเวลาทำการ" /></div>
              <div class="block text-xs font-bold"><span class="mb-1 block">รายละเอียด</span><AdminRichTextEditor v-model="form.officeHours" :rows="2" :maxlength="2000" aria-label="รายละเอียดเวลาทำการ" links /></div>
            </section>

            <section id="contact-trust" tabindex="-1" class="scroll-mt-4 space-y-4 rounded-2xl border border-emerald-950/10 dark:border-white/10 bg-white dark:bg-[#061811] p-5 sm:p-6 shadow-sm">
              <div class="flex items-center justify-between border-b border-current/10 pb-3">
                <div class="flex items-center gap-2.5">
                  <span class="inline-flex size-6 items-center justify-center rounded-lg bg-[#00A854] text-xs font-extrabold text-white">3</span>
                  <div>
                    <h3 class="text-sm font-extrabold text-[#008A45] dark:text-[#00FF88]">มาตรฐานและการรับรอง (กล่องใต้แผนที่)</h3>
                    <AdminFieldWhere class="mt-1" :places="['กล่องรายการมีเครื่องหมายถูก คอลัมน์ซ้ายหน้า /contact']" />
                    <p class="text-[11px] opacity-60">บรรทัดละ 1 ข้อ ใช้ **ข้อความ** เพื่อทำตัวหนา</p>
                  </div>
                </div>
              </div>
              <div class="space-y-2">
                <div v-for="(_, i) in form.trustBadges" :key="i" class="flex items-center gap-2">
                  <AdminRichTextEditor v-model="form.trustBadges[i]" class="flex-1 min-w-0" :rows="1" :maxlength="300" single-line links aria-label="ข้อความรับรอง" />
                  <button type="button" :class="small" :disabled="i === 0" aria-label="เลื่อนขึ้น" @click="moveItem(form.trustBadges, i, -1)">↑</button>
                  <button type="button" :class="small" :disabled="i === form.trustBadges.length - 1" aria-label="เลื่อนลง" @click="moveItem(form.trustBadges, i, 1)">↓</button>
                  <button type="button" :class="small" class="text-red-600" aria-label="ลบ" @click="form.trustBadges.splice(i, 1)">×</button>
                </div>
              </div>
              <button type="button" :class="small" @click="form.trustBadges.push('')">+ เพิ่มข้อความ</button>
            </section>
          </template>

          <template v-if="true">
          <div class="flex items-center gap-3 pt-2">
            <span class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300"><Settings2 class="size-5" aria-hidden="true" /></span>
            <div class="min-w-0"><h2 class="text-lg font-extrabold leading-snug">ช่องทางติดต่อและแผนที่</h2><p class="text-xs opacity-70">เบอร์โทร อีเมล และที่อยู่สำนักงาน</p></div>
          </div>
            <section id="contact-channels" tabindex="-1" class="scroll-mt-4 space-y-4 rounded-2xl border border-emerald-950/10 dark:border-white/10 bg-white dark:bg-[#061811] p-5 sm:p-6 shadow-sm">
              <div class="flex items-center gap-2.5 border-b border-current/10 pb-3">
                <span class="inline-flex size-6 items-center justify-center rounded-lg bg-[#00A854] text-xs font-extrabold text-white">1</span>
                <h3 class="text-sm font-extrabold text-[#008A45] dark:text-[#00FF88]">ช่องทางการติดต่อโดยตรง</h3>
                <AdminFieldWhere class="mt-1" :places="['กล่องช่องทางติดต่อหน้า /contact', 'หน้าตำแหน่งที่ตั้ง', 'ส่วนท้ายเว็บทุกหน้า (เบอร์โทร)']" />
              </div>
              <div class="block text-xs font-bold"><span class="mb-1 block">หัวข้อกล่อง</span><AdminRichTextEditor v-model="form.channelsTitle" :rows="1" :maxlength="500" single-line links aria-label="หัวข้อกล่องช่องทางติดต่อ" /></div>
              <div class="space-y-2.5 rounded-xl bg-black/[0.02] dark:bg-white/[0.03] p-3.5 border border-current/10">
                <div class="block text-xs font-bold"><span class="mb-1 block">หัวข้อเบอร์โทร</span><AdminRichTextEditor v-model="form.phonesLabel" :rows="1" :maxlength="500" single-line links aria-label="หัวข้อเบอร์โทร" /></div>
                <div v-for="(phone, i) in form.phones" :key="i" class="flex flex-wrap items-center gap-2">
                  <input v-model="phone.number" :class="field" class="!w-auto flex-1 font-mono" placeholder="เช่น 0-2523-3559" maxlength="40" :aria-invalid="phone.number.trim() !== '' && !isValidPhone(phone.number)">
                  <input v-model="phone.label" :class="field" class="!w-32" placeholder="ป้าย เช่น ชั้น 2" maxlength="100">
                  <button type="button" :class="small" :disabled="i === 0" aria-label="เลื่อนขึ้น" @click="moveItem(form.phones, i, -1)">↑</button>
                  <button type="button" :class="small" :disabled="i === form.phones.length - 1" aria-label="เลื่อนลง" @click="moveItem(form.phones, i, 1)">↓</button>
                  <button type="button" :class="small" class="text-red-600" aria-label="ลบเบอร์โทร" @click="form.phones.splice(i, 1)">×</button>
                  <span v-if="phone.number.trim() && !isValidPhone(phone.number)" class="w-full text-[11px] text-red-600">ใส่ตัวเลข 6–15 หลัก (ใช้ - หรือเว้นวรรคคั่นได้)</span>
                </div>
                <button type="button" :class="small" @click="form.phones.push({ number: '', label: '' })">+ เพิ่มเบอร์โทร</button>
              </div>

              <div class="space-y-2.5 rounded-xl bg-black/[0.02] dark:bg-white/[0.03] p-3.5 border border-current/10">
                <div class="block text-xs font-bold"><span class="mb-1 block">หัวข้ออีเมล</span><AdminRichTextEditor v-model="form.emailsLabel" :rows="1" :maxlength="500" single-line links aria-label="หัวข้ออีเมล" /></div>
                <div v-for="(email, i) in form.emails" :key="i" class="flex flex-wrap items-center gap-2">
                  <input v-model="email.address" type="email" :class="field" class="!w-auto flex-1 font-mono" placeholder="name@igenco.co.th" maxlength="200">
                  <input v-model="email.label" :class="field" class="!w-32" placeholder="ป้าย (ไม่บังคับ)" maxlength="100">
                  <button type="button" :class="small" :disabled="i === 0" aria-label="เลื่อนขึ้น" @click="moveItem(form.emails, i, -1)">↑</button>
                  <button type="button" :class="small" :disabled="i === form.emails.length - 1" aria-label="เลื่อนลง" @click="moveItem(form.emails, i, 1)">↓</button>
                  <button type="button" :class="small" class="text-red-600" aria-label="ลบอีเมล" @click="form.emails.splice(i, 1)">×</button>
                  <span v-if="email.address.trim() && !isValidEmail(email.address)" class="w-full text-[11px] text-red-600">รูปแบบอีเมลไม่ถูกต้อง</span>
                </div>
                <button type="button" :class="small" @click="form.emails.push({ address: '', label: '' })">+ เพิ่มอีเมล</button>
              </div>
              <div class="space-y-3 border-t border-current/10 pt-4">
                <p class="text-xs font-extrabold">ลิงก์โซเชียล (ปุ่มที่ส่วนท้ายเว็บทุกหน้า)</p>
                <p class="text-[11px] opacity-60">ใส่ลิงก์ของช่องทางไหน ปุ่มนั้นจะขึ้นบนเว็บ ถ้าเว้นว่างปุ่มจะไม่แสดง ต้องขึ้นต้นด้วย https://</p>
                <label class="block text-xs font-bold">ลิงก์ช่อง YouTube<input v-model="form.youtubeUrl" :class="field" class="mt-1 font-mono" placeholder="https://www.youtube.com/@ชื่อช่อง" maxlength="500"></label>
                <label class="block text-xs font-bold">ลิงก์เพจ Facebook<input v-model="form.facebookUrl" :class="field" class="mt-1 font-mono" placeholder="https://www.facebook.com/ชื่อเพจ" maxlength="500"></label>
              </div>
            </section>

            <section id="contact-address" tabindex="-1" class="scroll-mt-4 space-y-4 rounded-2xl border border-emerald-950/10 dark:border-white/10 bg-white dark:bg-[#061811] p-5 sm:p-6 shadow-sm">
              <div class="flex items-center gap-2.5 border-b border-current/10 pb-3">
                <span class="inline-flex size-6 items-center justify-center rounded-lg bg-[#00A854] text-xs font-extrabold text-white">2</span>
                <div>
                  <h3 class="text-sm font-extrabold text-[#008A45] dark:text-[#00FF88]">ตำแหน่งที่ตั้งสำนักงาน</h3>
                <AdminFieldWhere class="mt-1" :places="['ปุ่มแผนที่หน้า /contact', 'หน้าตำแหน่งที่ตั้ง (ที่อยู่ + แผนที่)', 'ส่วนท้ายเว็บทุกหน้า (ที่อยู่)']" />
                  <p class="text-[11px] opacity-60">ที่อยู่และลิงก์แผนที่ใช้ร่วมกับหน้า "ตำแหน่งที่ตั้ง" และส่วนท้ายเว็บ</p>
                </div>
              </div>
              <div class="grid gap-3 sm:grid-cols-2">
                <div class="block text-xs font-bold"><span class="mb-1 block">หัวข้อการ์ด</span><AdminRichTextEditor v-model="form.locationTitle" :rows="1" :maxlength="500" single-line links aria-label="หัวข้อการ์ดที่ตั้ง" /></div>
                <div class="block text-xs font-bold"><span class="mb-1 block">คำอธิบายใต้หัวข้อ</span><AdminRichTextEditor v-model="form.locationSubtitle" :rows="1" :maxlength="500" single-line links aria-label="คำอธิบายใต้หัวข้อที่ตั้ง" /></div>
              </div>
              <div class="block text-xs font-bold"><span class="mb-1 block">ที่อยู่เต็ม</span><AdminRichTextEditor v-model="form.address" :rows="2" :maxlength="2000" aria-label="ที่อยู่เต็ม" /></div>
              <label class="block text-xs font-bold">ลิงก์ Google Maps (ปักหมุด)<input v-model="form.mapUrl" :class="field" class="mt-1 font-mono" placeholder="https://maps.app.goo.gl/..." maxlength="500"></label>
              <label class="block text-xs font-bold">ลิงก์นำทาง<input v-model="form.directionsUrl" :class="field" class="mt-1 font-mono" placeholder="https://www.google.com/maps/dir/?api=1&destination=..." maxlength="500"></label>
            </section>
          </template>

          <template v-if="true">
          <div class="flex items-center gap-3 pt-2">
            <span class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300"><Settings2 class="size-5" aria-hidden="true" /></span>
            <div class="min-w-0"><h2 class="text-lg font-extrabold leading-snug">แบบฟอร์มและ Google</h2><p class="text-xs opacity-70">ฟอร์มขอรับคำปรึกษา และชื่อหน้าที่ขึ้นใน Google</p></div>
          </div>
            <section id="contact-inquiry" tabindex="-1" class="scroll-mt-4 space-y-4 rounded-2xl border border-emerald-950/10 dark:border-white/10 bg-white dark:bg-[#061811] p-5 sm:p-6 shadow-sm">
              <div class="flex items-center gap-2.5 border-b border-current/10 pb-3">
                <span class="inline-flex size-6 items-center justify-center rounded-lg bg-[#00A854] text-xs font-extrabold text-white">1</span>
                <h3 class="text-sm font-extrabold text-[#008A45] dark:text-[#00FF88]">แบบฟอร์มขอรับคำปรึกษา</h3>
                <AdminFieldWhere class="mt-1" :places="['ฟอร์มคอลัมน์ขวาหน้า /contact (หัวข้อ คำอธิบาย ตัวเลือกหัวข้อเรื่อง)']" />
              </div>
              <div class="block text-xs font-bold"><span class="mb-1 block">หัวข้อแบบฟอร์ม</span><AdminRichTextEditor v-model="form.formTitle" :rows="1" :maxlength="500" single-line links aria-label="หัวข้อแบบฟอร์ม" /></div>
              <div class="block text-xs font-bold"><span class="mb-1 block">คำอธิบาย</span><AdminRichTextEditor v-model="form.formSubtitle" :rows="2" :maxlength="2000" aria-label="คำอธิบายแบบฟอร์ม" links /></div>
              <div class="space-y-2 pt-1">
                <div class="text-xs font-bold">ตัวเลือก "หัวข้อหรือโซลูชันที่ต้องการปรึกษา" ({{ form.topicOptions.length }})</div>
                <div v-for="(_, i) in form.topicOptions" :key="i" class="flex items-center gap-2">
                  <span class="w-6 text-right text-[11px] font-mono opacity-50">{{ i + 1 }}</span>
                  <input v-model="form.topicOptions[i]" :class="field" class="flex-1" maxlength="200">
                  <button type="button" :class="small" :disabled="i === 0" aria-label="เลื่อนขึ้น" @click="moveItem(form.topicOptions, i, -1)">↑</button>
                  <button type="button" :class="small" :disabled="i === form.topicOptions.length - 1" aria-label="เลื่อนลง" @click="moveItem(form.topicOptions, i, 1)">↓</button>
                  <button type="button" :class="small" class="text-red-600" aria-label="ลบตัวเลือก" @click="form.topicOptions.splice(i, 1)">×</button>
                </div>
                <button type="button" :class="small" @click="form.topicOptions.push('')">+ เพิ่มตัวเลือก</button>
              </div>
            </section>

            <section id="contact-seo" tabindex="-1" class="scroll-mt-4 space-y-4 rounded-2xl border border-emerald-950/10 dark:border-white/10 bg-white dark:bg-[#061811] p-5 sm:p-6 shadow-sm">
              <div class="flex items-center gap-2.5 border-b border-current/10 pb-3">
                <span class="inline-flex size-6 items-center justify-center rounded-lg bg-[#00A854] text-xs font-extrabold text-white">2</span>
                <h3 class="text-sm font-extrabold text-[#008A45] dark:text-[#00FF88]">SEO (ชื่อหน้าและคำอธิบายบน Google)</h3>
                <AdminFieldWhere class="mt-1" :places="['ผลค้นหา Google', 'แท็บเบราว์เซอร์']" />
              </div>
              <label class="block text-xs font-bold">หัวข้อ SEO<input v-model="form.seoTitle" :class="field" class="mt-1" maxlength="120"></label>
              <label class="block text-xs font-bold">คำอธิบาย SEO<textarea v-model="form.seoDescription" :class="field" class="mt-1" rows="2" maxlength="320" /></label>
            </section>
          </template>
          </div>
          </div>
        </template>
        <template #preview>
          <a href="/contact" target="_blank" rel="noopener" class="flex items-center justify-center rounded-xl border border-current/15 px-3 py-2 text-xs font-bold hover:border-[#00A854] hover:text-[#00A854]">เปิดดูหน้าจริงบนเว็บ (ข้อมูลที่บันทึกล่าสุด) ↗</a>

          <p v-if="activePreviewField" class="text-xs font-bold text-emerald-900 dark:text-emerald-200">กำลังแก้ไข · {{ previewFields[activePreviewField] }}</p>
          <div class="rounded-2xl border border-current/10 bg-emerald-950/[0.02] dark:bg-white/[0.03] p-4 space-y-2">
            <span v-if="form.badge || activePreviewField === 'badge'" class="inline-block rounded-full bg-[#00C864]/15 px-2.5 py-0.5 text-[10px] font-mono font-bold text-[#008A45] dark:text-[#00FF88]" :class="activePreviewField === 'badge' && previewHighlight">
              <FormattedText :text="form.badge || 'ยังไม่ได้กรอกป้าย'" />
            </span>
            <h4 class="text-lg font-extrabold leading-snug" :class="activePreviewField === 'heading' && previewHighlight" :style="paragraphTextStyle(form.headingFormat)">
              <FormattedText :text="heading || (activePreviewField === 'heading' ? 'ยังไม่ได้กรอกหัวข้อ' : '')" links />
            </h4>
            <div v-if="form.intro || activePreviewField === 'intro'" class="text-xs leading-relaxed" :class="activePreviewField === 'intro' ? previewHighlight : 'opacity-75'" :style="paragraphTextStyle(form.introFormat)">
              <FormattedText :text="form.intro || 'ยังไม่ได้กรอกข้อความแนะนำ'" links />
            </div>
          </div>

          <!-- Direct Channels & Location Preview -->
          <div class="rounded-2xl border border-current/10 bg-white dark:bg-[#041810] p-4 space-y-3 text-xs shadow-2xs">
            <div class="font-extrabold text-[#008A45] dark:text-[#00FF88]">{{ form.channelsTitle || 'ช่องทางการติดต่อโดยตรง' }}</div>

            <div v-if="form.phones.some(p => p.number.trim())" class="space-y-1">
              <div class="flex items-center gap-1.5 font-bold opacity-75"><Phone class="w-3.5 h-3.5 text-[#00A854]" />{{ form.phonesLabel || 'เบอร์โทรศัพท์' }}</div>
              <div class="flex flex-wrap gap-1.5 pl-5">
                <span v-for="(p, i) in form.phones.filter(x => x.number.trim())" :key="i" class="inline-flex items-center gap-1 rounded-lg bg-black/[0.04] dark:bg-white/10 px-2 py-0.5 font-mono text-[11px]">
                  {{ p.number }}<span v-if="p.label" class="opacity-60 font-sans">({{ p.label }})</span>
                </span>
              </div>
            </div>

            <div v-if="form.emails.some(e => e.address.trim())" class="space-y-1">
              <div class="flex items-center gap-1.5 font-bold opacity-75"><Mail class="w-3.5 h-3.5 text-[#00A854]" />{{ form.emailsLabel || 'อีเมล' }}</div>
              <div class="flex flex-wrap gap-1.5 pl-5">
                <span v-for="(e, i) in form.emails.filter(x => x.address.trim())" :key="i" class="inline-flex items-center gap-1 rounded-lg bg-black/[0.04] dark:bg-white/10 px-2 py-0.5 font-mono text-[11px]">
                  {{ e.address }}<span v-if="e.label" class="opacity-60 font-sans">({{ e.label }})</span>
                </span>
              </div>
            </div>

            <div v-if="form.officeHours" class="space-y-0.5 border-t border-current/10 pt-2.5">
              <div class="flex items-center gap-1.5 font-bold opacity-75"><Clock class="w-3.5 h-3.5 text-[#00A854]" />{{ form.officeHoursTitle || 'เวลาทำการ' }}</div>
              <div class="pl-5 opacity-75"><FormattedText :text="form.officeHours" links /></div>
            </div>

            <div v-if="form.address || form.locationTitle" class="space-y-1 border-t border-current/10 pt-2.5">
              <div class="flex items-center gap-1.5 font-bold opacity-75">
                <MapPin class="w-3.5 h-3.5 text-[#00A854]" />
                <span>{{ form.locationTitle }}</span>
                <span v-if="form.locationSubtitle" class="font-normal opacity-60">· {{ form.locationSubtitle }}</span>
              </div>
              <div v-if="form.address" class="pl-5 opacity-75"><FormattedText :text="form.address" /></div>
            </div>
          </div>

          <!-- Trust Badges Preview -->
          <div v-if="form.trustBadges.some(b => b.trim())" class="rounded-2xl border border-current/10 bg-emerald-50/50 dark:bg-emerald-950/25 p-3.5 space-y-1.5 text-xs">
            <div v-for="(badge, i) in form.trustBadges.filter(b => b.trim())" :key="i" class="flex items-start gap-2">
              <ShieldCheck class="w-3.5 h-3.5 text-[#00A854] shrink-0 mt-0.5" />
              <span class="opacity-85"><FormattedText :text="badge" /></span>
            </div>
          </div>

          <!-- Inquiry Form Preview -->
          <div class="rounded-2xl border border-current/10 bg-white dark:bg-[#041810] p-4 space-y-2.5 text-xs shadow-2xs">
            <div class="flex items-center gap-1.5 font-extrabold text-sm">
              <Send class="w-3.5 h-3.5 text-[#00A854]" />
              <span>{{ form.formTitle || 'กรอกแบบฟอร์มขอรับคำปรึกษา' }}</span>
            </div>
            <div v-if="form.formSubtitle" class="opacity-70"><FormattedText :text="form.formSubtitle" links /></div>
            <div class="rounded-xl border border-current/15 bg-black/[0.02] dark:bg-white/5 px-3 py-2 opacity-75">
              ตัวเลือกหัวข้อ ({{ form.topicOptions.filter(t => t.trim()).length }} รายการ):
              <span class="font-bold">{{ form.topicOptions.find(t => t.trim()) || '—' }}</span>
            </div>
          </div>
        </template>
      </AdminContentEditorLayout>
    </div>
  </div>
</template>
