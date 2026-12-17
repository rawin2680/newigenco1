<script setup lang="ts">
import { contentTranslationFields, type ContentTranslation } from '~/shared/contentTranslations'

const props = defineProps<{
  language: 'en' | 'zh'
  source: Record<string, unknown>
  disabled?: boolean
}>()
const translations = defineModel<ContentTranslation[]>({ required: true })

const labels: Record<string, string> = {
  name: 'ชื่อสินค้า', title: 'หัวข้อ', excerpt: 'เนื้อหาย่อ', shortDesc: 'คำอธิบายย่อ',
  fullDetails: 'รายละเอียดเต็ม', text: 'ข้อความ / รายละเอียด', subtitle: 'หัวข้อย่อย',
  features: 'จุดเด่น', badge: 'ป้ายบนการ์ด', label: 'ป้ายข้อความ / ปุ่ม', alt: 'ข้อความแทนรูป',
  caption: 'คำบรรยายรูป', columns: 'หัวคอลัมน์', rows: 'ข้อความในตาราง',
  detailHeading: 'หัวข้อหน้ารายละเอียด', content: 'เนื้อหาข่าว', fullContent: 'เนื้อหาข่าว',
  seoTitle: 'หัวข้อ SEO', seoDescription: 'คำอธิบาย SEO'
}
const richFields = new Set(['excerpt', 'shortDesc', 'fullDetails', 'text', 'features', 'caption', 'content', 'fullContent', 'detailHeading'])
const fields = computed(() => [...contentTranslationFields(props.source)])
const bySource = computed(() => new Map(translations.value.map(item => [item.source.trim(), item])))
const textareas = new Map<string, HTMLTextAreaElement>()

async function insertTranslation(source: string, text: string) {
  const field = textareas.get(source)
  if (!field || field.matches(':disabled')) return
  const start = field.selectionStart
  const end = field.selectionEnd
  const value = field.value
  updateTranslation(source, value.slice(0, start) + text + value.slice(end))
  await nextTick()
  if (textareas.get(source) !== field) return
  field.focus()
  field.setSelectionRange(start + text.length, start + text.length)
}

// Template expressions cannot see browser globals like HTMLTextAreaElement, so the check lives here.
function trackTextarea(source: string, element: unknown) {
  if (element instanceof HTMLTextAreaElement) textareas.set(source, element)
  else textareas.delete(source)
}

const translating = ref(false)
const translateMessage = ref('')

// Fills only the empty boxes of this language. Text an admin already typed is kept.
async function autoTranslate() {
  const empty = fields.value.map(([text]) => text).filter(text => !bySource.value.get(text)?.[props.language])
  if (!empty.length) { translateMessage.value = 'ทุกช่องมีคำแปลแล้ว'; return }
  translating.value = true
  translateMessage.value = ''
  try {
    const result = await $fetch<{ data: Record<string, string> }>('/api/admin/translate', {
      method: 'POST', body: { language: props.language, texts: empty }
    })
    const next = new Map(translations.value.map(item => [item.source.trim(), { ...item }]))
    let count = 0
    for (const [text, value] of Object.entries(result.data)) {
      const entry = next.get(text) ?? { source: text, en: '', zh: '' }
      if (!entry[props.language]) { entry[props.language] = value; count++ }
      next.set(text, entry)
    }
    translations.value = [...next.values()]
    translateMessage.value = count ? `แปลให้ ${count} ช่องแล้ว ตรวจแก้ได้ก่อนบันทึก` : 'แปลไม่สำเร็จ ลองใหม่อีกครั้ง'
  } catch {
    translateMessage.value = 'แปลไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วลองใหม่'
  } finally {
    translating.value = false
  }
}

function updateTranslation(source: string, value: string) {
  const current = bySource.value.get(source)
  translations.value = [
    ...translations.value.filter(item => item.source.trim() !== source),
    { source, en: current?.en ?? '', zh: current?.zh ?? '', [props.language]: value }
  ]
}
</script>

<template>
  <section class="space-y-4 rounded-2xl border border-emerald-950/10 dark:border-white/10 bg-white dark:bg-[#061811] p-5 sm:p-6 shadow-sm">
    <div class="border-b border-current/10 pb-3.5">
      <h4 class="text-sm font-extrabold text-[#008A45] dark:text-[#00FF88]">{{ language === 'en' ? 'คำแปลภาษาอังกฤษ (EN)' : 'คำแปลภาษาจีน (ZH)' }}</h4>
      <p class="text-[11px] opacity-65 mt-0.5">วางคำแปลข้างข้อความต้นฉบับ ช่องที่เว้นว่างจะแสดงภาษาไทยบนเว็บ</p>
    </div>
    <div class="flex flex-wrap items-center gap-3">
      <button type="button" :disabled="disabled || translating || !fields.length"
        class="rounded-xl bg-[#00A854] px-4 py-2 text-xs font-bold text-white disabled:opacity-50" @click="autoTranslate">
        {{ translating ? 'กำลังแปล...' : 'แปลให้อัตโนมัติ' }}
      </button>
      <span class="text-[11px] opacity-70">{{ translateMessage || 'ระบบแปลช่องที่ว่างให้เอง (ตอนกดบันทึกก็แปลช่องที่ว่างให้อัตโนมัติ) คำแปลที่คุณพิมพ์เองจะไม่ถูกทับ' }}</span>
    </div>
    <p v-if="!fields.length" class="text-sm opacity-75">เพิ่มหัวข้อหรือข้อความในแท็บ TH ก่อน</p>
    <div v-for="[original, field] in fields" :key="original" class="block space-y-1.5 rounded-xl border border-current/10 bg-black/[0.015] dark:bg-white/[0.02] p-3.5">
      <span class="block text-xs font-extrabold text-[#008A45] dark:text-[#00FF88]">{{ labels[field] || 'ข้อความ' }}</span>
      <span class="block whitespace-pre-wrap break-words text-xs opacity-70"><FormattedText :text="original" /></span>
      <AdminRichTextEditor
        v-if="richFields.has(field)"
        :model-value="bySource.get(original)?.[language] ?? ''"
        :aria-label="labels[field] || 'ข้อความ'"
        :lang="language === 'zh' ? 'zh-CN' : 'en'"
        :rows="original.length > 120 ? 4 : 2"
        :disabled="disabled"
        :single-line="field === 'detailHeading'"
        :links="field === 'text' || field === 'fullDetails'"
        @update:model-value="updateTranslation(original, $event)"
      />
      <div v-else class="space-y-1">
        <VoiceInputButton :lang="language === 'zh' ? 'zh-CN' : 'en-US'" :disabled="disabled"
          @transcript="insertTranslation(original, $event)" />
        <textarea
        :ref="element => trackTextarea(original, element)"
        :value="bySource.get(original)?.[language] ?? ''"
        :lang="language === 'zh' ? 'zh-CN' : 'en'"
        :rows="original.length > 120 ? 4 : 2"
        :disabled="disabled"
        :placeholder="language === 'en' ? 'กรอกคำแปลภาษาอังกฤษ...' : 'กรอกคำแปลภาษาจีน...'"
        class="w-full rounded-xl border border-current/15 bg-white dark:bg-black/50 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#00A854]"
        @input="updateTranslation(original, ($event.target as HTMLTextAreaElement).value)"
        />
      </div>
    </div>
  </section>
</template>
