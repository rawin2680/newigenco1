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
      <textarea v-else
        :value="bySource.get(original)?.[language] ?? ''"
        :lang="language === 'zh' ? 'zh-CN' : 'en'"
        :rows="original.length > 120 ? 4 : 2"
        :disabled="disabled"
        :placeholder="language === 'en' ? 'กรอกคำแปลภาษาอังกฤษ...' : 'กรอกคำแปลภาษาจีน...'"
        class="w-full rounded-xl border border-current/15 bg-white dark:bg-black/50 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#00A854]"
        @input="updateTranslation(original, ($event.target as HTMLTextAreaElement).value)"
      />
    </div>
  </section>
</template>
