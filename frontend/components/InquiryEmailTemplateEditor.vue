<script setup lang="ts">
import { defaultInquiryEmailTemplate, INQUIRY_LOGO_MAX_BYTES, inquiryLogoMediaId, inquiryTemplateTextLimits, safeTemplateUrl, type InquiryEmailTemplateResult } from '~/shared/inquiryEmailTemplate'
import { inquiryReplyPreviewHtml, type EmailPreviewNode } from '~/shared/inquiryReply'

const ask = useAdminConfirmation()
const { showToast } = useTheme()
const form = ref({ ...defaultInquiryEmailTemplate })
const version = ref<string | null>(null)
const baseline = ref(JSON.stringify(form.value))
const loading = ref(true)
const saving = ref(false)
const uploadingLogo = ref(false)
const pendingLogo = shallowRef<File | null>(null)
const loaded = ref(false)
const error = ref('')
const sample = 'เรียน คุณลูกค้า\n\nขอบคุณที่ติดต่อ IGENCO ทางทีมงานได้รับเรื่องแล้ว และจะติดต่อกลับพร้อมรายละเอียดเพิ่มเติมครับ'
const previewContent = ref<EmailPreviewNode[]>()
const preview = computed(() => inquiryReplyPreviewHtml(sample, form.value, previewContent.value))
const isDirty = () => JSON.stringify(form.value) !== baseline.value
defineEmits<{ back: [] }>()
defineExpose({ isDirty })

const textFields = [
  { key: 'heading', label: 'หัวอีเมล' },
  { key: 'tagline', label: 'ข้อความใต้หัวอีเมล' },
  { key: 'preheader', label: 'ข้อความสั้นที่แสดงในกล่องจดหมาย' },
  { key: 'contactEmail', label: 'อีเมลติดต่อ' },
  { key: 'websiteUrl', label: 'เว็บไซต์บริษัท' },
  { key: 'actionLabel', label: 'ข้อความปุ่มลิงก์ (ไม่บังคับ)' },
  { key: 'actionUrl', label: 'ปลายทางปุ่ม (HTTPS)' }
] as const
const colorFields = [
  { key: 'accentColor', label: 'สีแถบหัวและปุ่ม' },
  { key: 'backgroundColor', label: 'สีพื้นหลัง' },
  { key: 'textColor', label: 'สีข้อความ' }
] as const

function selectLogo(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file || uploadingLogo.value || saving.value || pendingLogo.value) return
  error.value = ''
  pendingLogo.value = file
}

async function uploadLogo(file: File) {
  error.value = ''
  if (!['image/png', 'image/jpeg'].includes(file.type) || !file.size || file.size > INQUIRY_LOGO_MAX_BYTES) {
    error.value = 'เลือกไฟล์โลโก้ PNG หรือ JPG ขนาดไม่เกิน 512 KB'
    return
  }

  uploadingLogo.value = true
  const localUrl = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = localUrl
    await image.decode()

    const body = new FormData()
    body.append('files', file)
    const uploaded = await $fetch<{ url: string }[]>('/api/admin/upload', { method: 'POST', body })
    const path = uploaded[0]?.url || ''
    if (!inquiryLogoMediaId(path)) throw new Error('Missing uploaded logo')
    form.value.logoUrl = path
    pendingLogo.value = null
    showToast('อัปโหลดโลโก้แล้ว กดบันทึกเทมเพลตเพื่อใช้งาน')
  } catch {
    error.value = 'อัปโหลดโลโก้ไม่สำเร็จ กรุณาตรวจไฟล์แล้วลองอีกครั้ง'
  } finally {
    URL.revokeObjectURL(localUrl)
    uploadingLogo.value = false
  }
}

function useResult(result: InquiryEmailTemplateResult) {
  form.value = { ...result.data }
  version.value = result.version
  baseline.value = JSON.stringify(form.value)
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    useResult(await $fetch<InquiryEmailTemplateResult>('/api/admin/inquiry-email-template'))
    loaded.value = true
  } catch {
    error.value = 'โหลดเทมเพลตอีเมลไม่สำเร็จ'
  } finally {
    loading.value = false
  }
}

async function save() {
  if (saving.value || uploadingLogo.value || pendingLogo.value || !loaded.value || !isDirty()) return
  error.value = ''
  const data = { ...form.value }
  if (!data.signature.trim()) {
    error.value = 'กรุณากรอกลายเซ็นท้ายอีเมล'
    return
  }
  if ([data.websiteUrl, data.actionUrl].some(url => url.trim() && !safeTemplateUrl(url.trim())) ||
      (data.logoUrl.trim() && !inquiryLogoMediaId(data.logoUrl.trim()) && !safeTemplateUrl(data.logoUrl.trim()))) {
    error.value = 'กรุณาใช้ลิงก์ที่ขึ้นต้นด้วย https:// สำหรับเว็บไซต์ โลโก้ และปุ่ม'
    return
  }
  if (Boolean(data.actionLabel.trim()) !== Boolean(data.actionUrl.trim())) {
    error.value = 'กรอกข้อความปุ่มและลิงก์ให้ครบทั้งสองช่อง หรือล้างทั้งสองช่อง'
    return
  }
  if (!await ask({
    title: 'ยืนยันบันทึกเทมเพลตอีเมล',
    message: 'ใช้งานเทมเพลตนี้กับอีเมลตอบลูกค้าฉบับถัดไปใช่หรือไม่?'
  })) return
  saving.value = true
  try {
    useResult(await $fetch<InquiryEmailTemplateResult>('/api/admin/inquiry-email-template', {
      method: 'PUT', body: { data, version: version.value }
    }))
    showToast('บันทึกเทมเพลตอีเมลแล้ว')
  } catch (err: any) {
    error.value = err?.data?.message || 'บันทึกเทมเพลตไม่สำเร็จ'
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>

<template>
  <div>
    <AdminEditorHeader notifications section="ข้อความติดต่อลูกค้า" title="เทมเพลตอีเมลตอบลูกค้า" @back="$emit('back')">
      <template #actions>
        <button v-if="!loading && loaded" type="submit" form="inquiry-email-template-form" :disabled="saving || uploadingLogo || !!pendingLogo || !isDirty()" class="rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50">{{ saving ? 'กำลังบันทึก…' : 'บันทึกเทมเพลต' }}</button>
      </template>
    </AdminEditorHeader>
    <div class="mx-auto max-w-7xl px-5 py-6 sm:px-8 lg:px-10">
      <AdminHowTo tab="email-template" class="mb-5" />
      <p v-if="loading" role="status" class="text-sm">กำลังโหลดเทมเพลต…</p>
      <div v-else-if="!loaded" class="space-y-2">
        <p role="alert" class="text-sm text-red-700 dark:text-red-300">{{ error }}</p>
        <button type="button" class="text-sm font-bold underline" @click="load">ลองโหลดอีกครั้ง</button>
      </div>
      <div v-else class="grid items-start gap-5 xl:grid-cols-2">
        <form id="inquiry-email-template-form" class="relative space-y-5 rounded-2xl border border-current/10 bg-white/75 p-5 dark:bg-white/5" :aria-busy="saving || uploadingLogo" @submit.prevent="save">
          <OperationLoadingOverlay :message="saving ? 'กำลังบันทึกเทมเพลต…' : uploadingLogo ? 'กำลังอัปโหลดโลโก้…' : ''" />
          <p class="text-sm opacity-75">การเปลี่ยนแปลงจะใช้กับอีเมลตอบลูกค้าที่ส่งหลังจากบันทึก</p>
          <fieldset :disabled="saving || uploadingLogo" class="grid gap-4 sm:grid-cols-2">
            <label v-for="field in textFields" :key="field.key" class="block space-y-1">
              <span class="text-xs font-bold">{{ field.label }}</span>
              <input
                v-model="form[field.key]"
                :type="field.key === 'contactEmail' ? 'email' : field.key.endsWith('Url') ? 'url' : 'text'"
                :required="field.key === 'heading'"
                :maxlength="inquiryTemplateTextLimits[field.key]"
                class="w-full rounded-xl border border-current/15 bg-transparent px-3 py-2 text-sm"
              >
            </label>
            <div class="space-y-2 rounded-xl border border-current/10 p-3 sm:col-span-2">
              <label class="block space-y-1">
                <span class="text-xs font-bold">ลิงก์รูปโลโก้ (HTTPS)</span>
                <input v-model="form.logoUrl" type="text" :maxlength="inquiryTemplateTextLimits.logoUrl" class="w-full rounded-xl border border-current/15 bg-transparent px-3 py-2 text-sm">
              </label>
              <div class="flex flex-wrap items-center gap-3 text-xs">
                <label class="cursor-pointer rounded-xl bg-emerald-500/10 px-3 py-2 font-bold focus-within:ring-2 focus-within:ring-emerald-600">
                  {{ uploadingLogo ? 'กำลังอัปโหลด…' : 'อัปโหลดรูปจากเครื่อง' }}
                  <input type="file" accept="image/png,image/jpeg" class="sr-only" :disabled="!!pendingLogo" @change="selectLogo">
                </label>
                <span class="opacity-75">PNG หรือ JPG ไม่เกิน 512 KB</span>
                <button v-if="form.logoUrl" type="button" class="ml-auto underline" @click="form.logoUrl = ''">เอาโลโก้ออก</button>
              </div>
              <AdminPhotoCropDialog v-if="pendingLogo" :file="pendingLogo" :busy="uploadingLogo" output-type="image/png" :max-width="320" background="" frame-name="โลโก้ในอีเมล" where="ของโลโก้ในอีเมลตอบกลับ" title="จัดโลโก้"
                @apply="uploadLogo" @cancel="pendingLogo = null; error = ''" />
            </div>
            <div class="block space-y-1 sm:col-span-2">
              <span class="text-xs font-bold">ลายเซ็นท้ายอีเมล</span>
              <AdminRichTextEditor v-model="form.signature" required :maxlength="inquiryTemplateTextLimits.signature" :rows="3" aria-label="ลายเซ็นท้ายอีเมล" />
            </div>
          </fieldset>
          <fieldset :disabled="saving" class="space-y-3">
            <legend class="text-sm font-extrabold">สีและขนาดตัวอักษร</legend>
            <div class="flex flex-wrap gap-x-5 gap-y-3">
              <label v-for="field in colorFields" :key="field.key" class="flex items-center gap-2 text-xs font-bold">
                <input v-model="form[field.key]" type="color" class="size-8 cursor-pointer rounded-lg">
                {{ field.label }}
              </label>
            </div>
            <div class="grid gap-3 sm:grid-cols-2">
              <label class="text-xs font-bold">ขนาดหัวอีเมล (18–36 px)
                <input v-model.number="form.headingSize" required type="number" min="18" max="36" class="mt-1 w-full rounded-xl border border-current/15 bg-transparent px-3 py-2 text-sm">
              </label>
              <label class="text-xs font-bold">ขนาดข้อความ (14–24 px)
                <input v-model.number="form.messageSize" required type="number" min="14" max="24" class="mt-1 w-full rounded-xl border border-current/15 bg-transparent px-3 py-2 text-sm">
              </label>
            </div>
          </fieldset>
          <p v-if="error" role="alert" class="text-sm text-red-700 dark:text-red-300">{{ error }}</p>
          <div class="flex flex-wrap items-center justify-between gap-3 border-t border-current/10 pt-4">
            <button type="button" :disabled="saving || uploadingLogo" class="text-xs font-bold underline" @click="form = { ...defaultInquiryEmailTemplate }">ใช้ดีไซน์เริ่มต้น</button>
          </div>
        </form>
        <section class="space-y-3 rounded-2xl border border-current/10 bg-white/75 p-4 dark:bg-white/5">
          <h2 class="text-sm font-extrabold">ตัวอย่างอีเมลที่ลูกค้าจะเห็น</h2>
          <EmailPreviewTextEditor :initial-text="sample" @input="previewContent = $event" />
          <InquiryEmailPreview :html="preview" label="ตัวอย่างเทมเพลตอีเมล" />
        </section>
      </div>
    </div>
  </div>
</template>
