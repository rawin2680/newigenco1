<script setup lang="ts">
import { Bold, Italic, Link2, List, LoaderCircle, Paperclip, Send } from 'lucide-vue-next'
import { inquiryReplyPreviewHtml, REPLY_MESSAGE_LIMIT, REPLY_PDF_LIMIT, REPLY_SUBJECT, REPLY_SUBJECT_LIMIT, safeReplyLink } from '~/shared/inquiryReply'
import type { InquiryEmailTemplateResult } from '~/shared/inquiryEmailTemplate'

const props = defineProps<{
  documentId: string
  recipient: string
  customerName?: string
  originalMessage?: string
  contactedAt?: string
  lastRepliedAt?: string | null
}>()
const emit = defineEmits<{ close: []; sent: [lastRepliedAt: string | null] }>()
const busy = defineModel<boolean>('busy', { required: true })
const confirm = useAdminConfirmation()
const subject = ref(REPLY_SUBJECT)
const message = ref('')
const editor = ref<HTMLTextAreaElement | null>(null)
const template = ref<InquiryEmailTemplateResult | null>(null)
const templateLoading = ref(true)
const preview = computed(() => template.value ? inquiryReplyPreviewHtml(message.value, template.value.data) : '')
const error = ref('')
const sent = ref(false)
const showCopies = ref(false)
const cc = ref('')
const bcc = ref('')
const showLink = ref(false)
const linkValue = ref('')
const linkRange = ref({ start: 0, end: 0 })
const attachment = ref<File | null>(null)
const dateTime = (value: string) => new Date(value).toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' })
const greeting = computed(() => props.customerName?.trim() ? `เรียน คุณ${props.customerName.trim()}\n\n` : 'เรียนลูกค้า\n\n')
const templates = [
  { label: 'แจ้งว่าได้รับเรื่องแล้ว', text: 'ขอบคุณที่ติดต่อ IGENCO ทางทีมงานได้รับเรื่องแล้วและจะติดต่อกลับพร้อมรายละเอียดเพิ่มเติมครับ' },
  { label: 'ขอข้อมูลเพิ่มเติม', text: 'เพื่อให้ทีมงานแนะนำโซลูชันได้เหมาะสม รบกวนแจ้งความต้องการหลัก จำนวนผู้ใช้งาน และช่วงเวลาที่สะดวกให้ติดต่อกลับครับ' },
  { label: 'นัดสาธิตระบบ', text: 'ทีมงาน IGENCO ยินดีนัดสาธิตระบบและพูดคุยเกี่ยวกับความต้องการของคุณ รบกวนแจ้งวันและเวลาที่สะดวก แล้วทีมงานจะติดต่อกลับเพื่อยืนยันนัดหมายครับ' }
]
let lastAttempt: { payload: string; requestId: string } | undefined

async function loadTemplate() {
  templateLoading.value = true
  try {
    template.value = await $fetch<InquiryEmailTemplateResult>('/api/admin/inquiry-email-template')
  } catch {
    template.value = null
  } finally {
    templateLoading.value = false
  }
}

onMounted(loadTemplate)

function applyTemplate(event: Event) {
  const select = event.target as HTMLSelectElement
  const template = templates[Number(select.value)]
  if (template && select.value) {
    const next = message.value.trim()
      ? message.value.trimEnd() + '\n\n' + template.text
      : greeting.value + template.text
    if (next.length <= REPLY_MESSAGE_LIMIT) message.value = next
  }
  select.value = ''
}

function chooseAttachment(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (file) {
    if (!/\.pdf$/i.test(file.name) || file.size > REPLY_PDF_LIMIT || !file.size) {
      error.value = 'แนบได้เฉพาะไฟล์ PDF ขนาดไม่เกิน 2 MB'
    } else {
      attachment.value = file
      error.value = ''
    }
  }
  input.value = ''
}

function openLink() {
  if (!editor.value) return
  linkRange.value = { start: editor.value.selectionStart, end: editor.value.selectionEnd }
  linkValue.value = ''
  showLink.value = true
}

function insertLink() {
  const url = safeReplyLink(linkValue.value.trim())
  if (!url) { error.value = 'กรุณาใส่ลิงก์ที่ขึ้นต้นด้วย https:// หรือ http://'; return }
  const { start, end } = linkRange.value
  const label = message.value.slice(start, end).replace(/[\[\]\r\n]/g, ' ').trim() || 'เปิดลิงก์'
  const destination = url.replace(/[()]/g, char => char === '(' ? '%28' : '%29')
  const next = message.value.slice(0, start) + `[${label}](${destination})` + message.value.slice(end)
  if (next.length > REPLY_MESSAGE_LIMIT) return
  message.value = next
  showLink.value = false
  error.value = ''
}

async function format(style: 'bold' | 'italic' | 'list') {
  const input = editor.value
  if (!input || busy.value) return

  const original = message.value
  const start = input.selectionStart
  const end = input.selectionEnd
  let from = start
  let to = end
  let replacement: string
  let selectionStart: number
  let selectionEnd: number

  if (style === 'list') {
    from = original.lastIndexOf('\n', start - 1) + 1
    const nextBreak = original.indexOf('\n', end)
    to = nextBreak < 0 ? original.length : nextBreak
    const lines = original.slice(from, to).split('\n')
    const remove = lines.every(line => /^-\s/.test(line))
    replacement = lines.map(line => remove ? line.replace(/^-\s/, '') : /^-\s/.test(line) ? line : '- ' + line).join('\n')
    selectionStart = start === end ? from + replacement.length : from
    selectionEnd = from + replacement.length
  } else {
    const mark = style === 'bold' ? '**' : '*'
    replacement = mark + original.slice(start, end) + mark
    selectionStart = start + mark.length
    selectionEnd = end + mark.length
  }

  const next = original.slice(0, from) + replacement + original.slice(to)
  if (next.length > REPLY_MESSAGE_LIMIT) return
  message.value = next
  await nextTick()
  input.focus()
  input.setSelectionRange(selectionStart, selectionEnd)
}

async function send() {
  if (busy.value || sent.value || !template.value || templateLoading.value) return
  const fields = {
    documentId: props.documentId, subject: subject.value.trim(), message: message.value.trim(),
    cc: cc.value.split(/[,;\s]+/).filter(Boolean),
    bcc: bcc.value.split(/[,;\s]+/).filter(Boolean),
    templateVersion: template.value.version
  }
  if (!fields.subject || !fields.message) return
  if (!await confirm({
    title: 'ยืนยันการส่งอีเมล',
    message: `ส่งอีเมลเรื่อง “${fields.subject}” ถึง ${props.recipient} ใช่หรือไม่?` +
      (fields.cc.length ? ' CC: ' + fields.cc.join(', ') : '') +
      (fields.bcc.length ? ' BCC: ' + fields.bcc.join(', ') : '') +
      (attachment.value ? ' แนบไฟล์: ' + attachment.value.name : ''),
    confirmLabel: 'ยืนยันการส่ง'
  })) return

  busy.value = true
  error.value = ''
  try {
    let file
    if (attachment.value) {
      const selected = attachment.value
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result))
        reader.onerror = () => reject(new Error('อ่านไฟล์แนบไม่สำเร็จ'))
        reader.readAsDataURL(selected)
      })
      file = { filename: selected.name, content: dataUrl.split(',', 2)[1] }
    }
    const payload = JSON.stringify({ ...fields, attachment: file })
    if (lastAttempt?.payload !== payload) lastAttempt = { payload, requestId: crypto.randomUUID() }
    const result = await $fetch<{ lastRepliedAt: string | null }>('/api/admin/inquiry-reply', {
      method: 'POST', body: { ...fields, attachment: file, requestId: lastAttempt.requestId }, retry: 0
    })
    sent.value = true
    emit('sent', result.lastRepliedAt)
  } catch (err: any) {
    error.value = err?.data?.message || 'ส่งอีเมลไม่สำเร็จ กรุณาลองอีกครั้ง'
    if (err?.statusCode === 409) await loadTemplate()
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section class="space-y-4 border-t border-current/10 pt-4">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h3 class="text-base font-extrabold">ตอบอีเมลลูกค้า</h3>
      <span class="rounded-full px-2.5 py-1 text-xs font-bold" :class="lastRepliedAt || sent ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200' : 'bg-amber-500/15 text-amber-800 dark:text-amber-200'">
        {{ lastRepliedAt || sent ? 'ตอบทางอีเมลแล้ว' : 'ยังไม่ได้ตอบทางอีเมล' }}
      </span>
    </div>
    <p v-if="lastRepliedAt" class="text-xs opacity-75">ส่งล่าสุด {{ dateTime(lastRepliedAt) }}</p>
    <details v-if="originalMessage" open class="rounded-xl bg-current/5 p-3 text-sm">
      <summary class="cursor-pointer text-xs font-bold">ข้อความเดิมของลูกค้า <span v-if="contactedAt" class="ml-2 font-normal opacity-75">{{ dateTime(contactedAt) }}</span></summary>
      <p class="mt-2 max-h-28 overflow-y-auto whitespace-pre-wrap break-words">{{ originalMessage }}</p>
    </details>
    <p class="break-words text-sm"><span class="font-bold">ถึง</span> {{ recipient }}</p>
    <div v-if="sent" class="space-y-3">
      <p role="status" class="text-sm font-semibold text-emerald-700 dark:text-emerald-300">ส่งอีเมลเข้าสู่ระบบจัดส่งแล้ว</p>
      <button type="button" class="rounded-xl bg-current/5 px-4 py-2 text-sm font-bold" @click="emit('close')">กลับไปรายละเอียด</button>
    </div>
    <form v-else class="space-y-4" @submit.prevent="send">
      <button v-if="!showCopies" type="button" class="text-xs font-bold underline" @click="showCopies = true">เพิ่ม CC / BCC</button>
      <div v-if="showCopies" class="grid gap-2 sm:grid-cols-2">
        <label class="text-xs font-bold">CC<input v-model="cc" :disabled="busy" class="mt-1 w-full rounded-xl border border-current/15 bg-transparent px-3 py-2 text-sm" placeholder="แยกด้วยเครื่องหมายจุลภาค"></label>
        <label class="text-xs font-bold">BCC<input v-model="bcc" :disabled="busy" class="mt-1 w-full rounded-xl border border-current/15 bg-transparent px-3 py-2 text-sm" placeholder="แยกด้วยเครื่องหมายจุลภาค"></label>
      </div>
      <label class="block space-y-1">
        <span class="text-xs font-bold">หัวข้ออีเมล</span>
        <input v-model="subject" required :maxlength="REPLY_SUBJECT_LIMIT" :disabled="busy" class="w-full rounded-xl border border-current/15 bg-transparent px-3.5 py-2.5 text-sm">
      </label>
      <select aria-label="เลือกข้อความสำเร็จรูป" :disabled="busy" class="max-w-full rounded-xl border border-current/15 bg-white px-3 py-2 text-xs dark:bg-[#03150e]" @change="applyTemplate">
        <option value="">เลือกข้อความสำเร็จรูป…</option>
        <option v-for="(item, index) in templates" :key="item.label" :value="index">{{ item.label }}</option>
      </select>
      <div class="space-y-1">
        <label for="inquiry-reply-message" class="text-xs font-bold">ข้อความ</label>
        <div class="rounded-xl border border-current/15 focus-within:ring-2 focus-within:ring-emerald-600/50">
          <textarea id="inquiry-reply-message" ref="editor" v-model="message" required rows="6" :maxlength="REPLY_MESSAGE_LIMIT" :disabled="busy" class="block w-full rounded-t-xl bg-transparent px-3.5 py-2.5 text-sm outline-none" />
          <div role="group" aria-label="จัดรูปแบบข้อความ" class="flex gap-1 border-t border-current/10 px-2 py-1.5">
            <button type="button" :disabled="busy" title="ตัวหนา" aria-label="ตัวหนา" class="rounded-lg p-2 hover:bg-current/10" @mousedown.prevent @click="format('bold')"><Bold class="size-4" aria-hidden="true" /></button>
            <button type="button" :disabled="busy" title="ตัวเอียง" aria-label="ตัวเอียง" class="rounded-lg p-2 hover:bg-current/10" @mousedown.prevent @click="format('italic')"><Italic class="size-4" aria-hidden="true" /></button>
            <button type="button" :disabled="busy" title="รายการหัวข้อย่อย" aria-label="รายการหัวข้อย่อย" class="rounded-lg p-2 hover:bg-current/10" @mousedown.prevent @click="format('list')"><List class="size-4" aria-hidden="true" /></button>
            <button type="button" :disabled="busy" title="แทรกลิงก์" aria-label="แทรกลิงก์" class="rounded-lg p-2 hover:bg-current/10" @mousedown.prevent @click="openLink"><Link2 class="size-4" aria-hidden="true" /></button>
          </div>
        </div>
      </div>
      <div v-if="showLink" class="flex flex-wrap gap-2">
        <input v-model="linkValue" :disabled="busy" aria-label="ที่อยู่ลิงก์" placeholder="https://…" class="min-w-0 flex-1 rounded-xl border border-current/15 bg-transparent px-3 py-2 text-sm" @keydown.enter.prevent="insertLink">
        <button type="button" :disabled="busy" class="rounded-xl bg-current/5 px-3 text-xs font-bold" @click="insertLink">แทรกลิงก์</button>
        <button type="button" class="px-2 text-xs underline" @click="showLink = false">ยกเลิก</button>
      </div>
      <div class="flex flex-wrap items-center gap-3 text-xs">
        <label class="inline-flex cursor-pointer items-center gap-1 font-bold">
          <Paperclip class="size-4" aria-hidden="true" /> แนบ PDF (ไม่เกิน 2 MB)
          <input type="file" accept=".pdf,application/pdf" :disabled="busy" class="sr-only" @change="chooseAttachment">
        </label>
        <span v-if="attachment" class="break-all">{{ attachment.name }}</span>
        <button v-if="attachment" type="button" :disabled="busy" class="underline" @click="attachment = null">เอาไฟล์ออก</button>
      </div>
      <p v-if="template" class="whitespace-pre-line text-xs opacity-75">{{ template.data.signature }}</p>
      <p v-if="templateLoading" role="status" class="text-xs">กำลังโหลดเทมเพลตอีเมล…</p>
      <p v-else-if="!template" role="alert" class="text-xs text-red-700 dark:text-red-300">
        โหลดเทมเพลตไม่สำเร็จ <button type="button" class="font-bold underline" @click="loadTemplate">ลองอีกครั้ง</button>
      </p>
      <details v-if="message.trim() && preview" class="rounded-xl bg-current/5 p-3 text-xs">
        <summary class="cursor-pointer font-bold">ดูตัวอย่างอีเมลที่ลูกค้าจะเห็น</summary>
        <InquiryEmailPreview :html="preview" label="ตัวอย่างอีเมลตอบลูกค้า" class="mt-3" />
      </details>
      <p v-if="error" role="alert" class="text-sm text-red-700 dark:text-red-300">{{ error }}</p>
      <div class="sticky bottom-0 z-10 flex flex-wrap justify-end gap-2 border-t border-current/10 bg-white py-3 dark:bg-[#03150e]">
        <button type="button" :disabled="busy" class="rounded-xl bg-current/5 px-4 py-2 text-xs font-bold disabled:opacity-50" @click="emit('close')">กลับไปรายละเอียด</button>
        <button type="submit" :disabled="busy || templateLoading || !template || !subject.trim() || !message.trim()" class="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white disabled:opacity-50">
          <LoaderCircle v-if="busy" class="size-4 animate-spin" aria-hidden="true" />
          <Send v-else class="size-4" aria-hidden="true" />
          {{ busy ? 'กำลังส่ง…' : 'ส่งอีเมล' }}
        </button>
      </div>
    </form>
  </section>
</template>
