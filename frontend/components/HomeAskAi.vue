<script setup lang="ts">
// กล่อง "ถาม AI" ก่อนฟอร์มติดต่อบนหน้าแรก
// กดส่งแล้วจะเปิดหน้าต่าง AI Assistant (AiAssistantWidget) พร้อมคำถาม ผ่าน event 'igenco:ask-ai'
import { ref } from 'vue'
import { Sparkles } from 'lucide-vue-next'

const { t } = useSiteText()
const question = ref('')

const suggestions = [
  { key: 'askSuggestQueue', q: 'iGenQ คิว queue' },
  { key: 'askSuggestHr', q: 'HR' },
  { key: 'askSuggestErp', q: 'ERP' },
  { key: 'askSuggestOffice', q: 'e-office' },
  { key: 'askSuggestContact', q: 'demo ติดต่อ' }
] as const

const ask = (text?: string) => {
  const q = (text ?? question.value).trim()
  if (!q || !import.meta.client) return
  window.dispatchEvent(new CustomEvent('igenco:ask-ai', { detail: q }))
  if (!text) question.value = ''
}
</script>

<template>
  <section id="ask-ai" class="aa-section no-heading-bar scroll-mt-20">
    <div class="aa-wrap">
      <p class="aa-eyebrow">{{ t('askEyebrow') }}</p>
      <h2 class="aa-title">{{ t('askTitle') }} <em>{{ t('askTitleHighlight') }}</em></h2>
      <p class="aa-text">{{ t('askText') }}</p>

      <form class="aa-prompt" @submit.prevent="ask()">
        <input v-model="question" type="text" :placeholder="t('askPlaceholder')" :aria-label="t('askButton')">
        <button type="submit" class="aa-btn" :disabled="!question.trim()">
          <span>{{ t('askButton') }}</span>
          <Sparkles class="size-4" />
        </button>
      </form>

      <div class="aa-suggest">
        <button v-for="s in suggestions" :key="s.key" type="button" @click="ask(s.q)">{{ t(s.key) }}</button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.aa-section { position: relative; z-index: 10; padding: 5.5rem 0; background: radial-gradient(800px 400px at 50% 0%, rgb(0 200 100 / .15), transparent 70%), #fff; color: #0a2e21; text-align: center; }
:root.dark .aa-section { background: radial-gradient(800px 400px at 50% 0%, rgb(0 200 100 / .18), transparent 70%), #06120d; color: #e8f5ee; }
.aa-wrap { margin: 0 auto; max-width: 1280px; padding: 0 2.5rem; }
.aa-eyebrow { margin-bottom: .6rem; font-size: .8rem; font-weight: 700; letter-spacing: .25em; text-transform: uppercase; color: #00a854; }
.aa-title { margin: 0 0 .9rem; font-size: clamp(1.9rem, 4vw, 2.75rem); font-weight: 900; line-height: 1.25; }
.aa-title em { font-style: normal; color: #00a854; }
:root.dark .aa-title em, :root.dark .aa-eyebrow { color: #6eebb0; }
.aa-text { margin: 0 auto; max-width: 42rem; font-size: 1.05rem; line-height: 1.7; color: #475569; }
:root.dark .aa-text { color: rgb(232 245 238 / .72); }

.aa-prompt { margin: 2.1rem auto 0; display: flex; max-width: 760px; align-items: center; gap: .9rem; border-radius: 1.5rem; border: 1.5px solid #b7f5d5; background: #fff; padding: .6rem .6rem .6rem 1.5rem; box-shadow: 0 20px 50px rgb(0 122 66 / .14); }
:root.dark .aa-prompt { border-color: rgb(110 235 176 / .3); background: #0c1d16; box-shadow: none; }
.aa-prompt input { min-width: 0; flex: 1; border: none; background: transparent; font-size: 1rem; color: inherit; outline: none; }
.aa-prompt input::placeholder { color: #94a3b8; }
.aa-btn { display: inline-flex; flex: none; align-items: center; gap: .5rem; border-radius: 1rem; background: #00c864; padding: .95rem 1.6rem; font-size: .95rem; font-weight: 800; color: #022c22; transition: transform .2s, background .2s; }
.aa-btn:hover:not(:disabled) { background: #00ff88; transform: translateY(-2px); }
.aa-btn:disabled { opacity: .55; cursor: not-allowed; }

.aa-suggest { margin-top: 1.1rem; display: flex; flex-wrap: wrap; justify-content: center; gap: .6rem; }
.aa-suggest button { border-radius: 9999px; border: 1px solid #d3f8e4; background: #f5faf7; padding: .5rem 1rem; font-size: .875rem; font-weight: 600; color: #007a42; transition: border-color .2s, transform .2s; }
.aa-suggest button:hover { border-color: #00a854; transform: translateY(-2px); }
:root.dark .aa-suggest button { border-color: rgb(110 235 176 / .2); background: rgb(110 235 176 / .08); color: #6eebb0; }

@media (max-width: 639px) {
  .aa-section { padding: 4rem 0; }
  .aa-wrap { padding: 0 1.25rem; }
  .aa-prompt { flex-direction: column; align-items: stretch; padding: .9rem; }
  .aa-prompt input { padding: .3rem .2rem; }
  .aa-btn { justify-content: center; }
}
</style>
