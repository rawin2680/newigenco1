<script setup lang="ts">
// ช่องกรอกคำแปลภาษาอังกฤษ / จีน สำหรับสินค้าและข่าว
// ภาษาไทยยังกรอกในช่องปกติด้านบนเหมือนเดิม ช่องไหนเว้นว่าง หน้าเว็บภาษานั้นจะแสดงภาษาไทยแทน
// ค่าเก็บในรูปแบบ { en: { field: text }, zh: { field: text } } (ฟิลด์ชนิด lines เก็บเป็น array)

export interface TranslationField {
  key: string
  label: string
  type?: 'text' | 'textarea' | 'lines'
  /** ข้อความภาษาไทย ใช้แสดงเป็นตัวอย่างในช่อง */
  thai?: string
}

const props = defineProps<{ fields: TranslationField[] }>()
const model = defineModel<Record<string, Record<string, any>>>({ required: true })

const langs = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'zh', label: '中文 (จีน)', short: '中文' }
] as const
const active = ref<'en' | 'zh'>('en')

const bucket = (lang: string) => {
  if (!model.value || typeof model.value !== 'object') model.value = {}
  if (!model.value[lang] || typeof model.value[lang] !== 'object') model.value[lang] = {}
  return model.value[lang]
}

const getValue = (lang: string, field: TranslationField): string => {
  const value = model.value?.[lang]?.[field.key]
  if (field.type === 'lines') return Array.isArray(value) ? value.join('\n') : ''
  return typeof value === 'string' ? value : ''
}

const setValue = (lang: string, field: TranslationField, raw: string) => {
  const target = bucket(lang)
  if (field.type === 'lines') {
    // keep empty lines while typing; the server drops them when saving
    if (raw.trim()) target[field.key] = raw.split('\n')
    else delete target[field.key]
  } else if (raw.trim()) {
    target[field.key] = raw
  } else {
    delete target[field.key]
  }
}

const filledCount = (lang: string) =>
  props.fields.filter(field => getValue(lang, field).trim() !== '').length

const inputCls = 'mt-1 w-full px-3 py-2 rounded-xl bg-white dark:bg-black/50 border border-current/15 text-sm font-normal'
</script>

<template>
  <details class="rounded-2xl border border-sky-500/25 bg-sky-500/[0.04] p-3 sm:p-4 space-y-3">
    <summary class="cursor-pointer text-xs font-bold text-sky-800 dark:text-sky-300">
      คำแปลภาษาอังกฤษ / จีน (ไม่บังคับ)
      <span class="ml-1 font-normal opacity-70">EN {{ filledCount('en') }}/{{ fields.length }} · 中文 {{ filledCount('zh') }}/{{ fields.length }}</span>
    </summary>

    <p class="text-[11px] opacity-70 leading-relaxed">
      ช่องที่เว้นว่างไว้ หน้าเว็บภาษานั้นจะแสดงข้อความภาษาไทยแทน
    </p>

    <div role="tablist" class="inline-flex rounded-full border border-current/15 p-0.5 text-xs font-bold">
      <button
        v-for="lang in langs"
        :key="lang.code"
        type="button"
        role="tab"
        :aria-selected="active === lang.code"
        :class="['px-3 py-1 rounded-full cursor-pointer transition-colors', active === lang.code ? 'bg-sky-600 text-white' : 'opacity-70 hover:opacity-100']"
        @click="active = lang.code"
      >
        {{ lang.label }}
      </button>
    </div>

    <div v-for="lang in langs" v-show="active === lang.code" :key="lang.code" class="space-y-3" :lang="lang.code === 'zh' ? 'zh-CN' : 'en'">
      <label v-for="field in fields" :key="field.key" class="block text-xs font-bold">
        {{ field.label }} ({{ lang.short }})
        <textarea
          v-if="field.type === 'textarea' || field.type === 'lines'"
          :value="getValue(lang.code, field)"
          :rows="field.type === 'lines' ? 3 : 2"
          :placeholder="field.thai || (field.type === 'lines' ? 'บรรทัดละ 1 ข้อ' : '')"
          :class="inputCls"
          @input="setValue(lang.code, field, ($event.target as HTMLTextAreaElement).value)"
        />
        <input
          v-else
          type="text"
          :value="getValue(lang.code, field)"
          :placeholder="field.thai || ''"
          :class="inputCls"
          @input="setValue(lang.code, field, ($event.target as HTMLInputElement).value)"
        >
      </label>
    </div>
  </details>
</template>
