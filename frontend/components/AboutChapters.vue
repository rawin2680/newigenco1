<script setup lang="ts">
import { Check } from 'lucide-vue-next'
import { resolveNewsImage } from '~/composables/useNews'
import type { StripItem } from '~/components/CardStrip.vue'
import { plainFormattedText, safeNewsUrl, selectNewsBlocks, type NewsBlock, paragraphGapStyle, paragraphTextStyle, type ParagraphFormat } from '~/shared/newsBlocks'

// แปลงบล็อกเนื้อหาเดิม (หัวข้อ/ย่อหน้า/แกลเลอรี) เป็นบทที่มีเลขใหญ่ ชื่อบทติดซ้าย เนื้อหาอ่านง่ายขวา
const props = defineProps<{ blocks: NewsBlock[]; label?: string; overview?: string; layout?: 'history' }>()
const strapiUrl = useRuntimeConfig().public.strapiUrl as string
const mediaUrl = (url: string) => {
  const value = safeNewsUrl(resolveNewsImage(url, strapiUrl))
  return /^(https?:\/\/|\/)/.test(value) ? value : ''
}
type Photo = { url: string; alt: string; caption: string }
type Block = { id: string; kind: 'paragraph'; text: string; format?: ParagraphFormat } | { id: string; kind: 'gallery'; photos: Photo[] }
type Chapter = { id: string; headId?: string; title: string; blocks: Block[] }
const cleanTitle = (s: string) => s.replace(/^\s*\d+\s*[·.:\-–)]\s*/, '').trim()
const content = computed(() => selectNewsBlocks((props.blocks || []).filter(b => ['heading', 'paragraph', 'gallery', 'image'].includes(b.type)), [], mediaUrl))
const chapters = computed(() => {
  const list: Chapter[] = []
  let current: Chapter | undefined
  const open = (title: string, headId?: string) => { current = { id: 'ac' + list.length, headId, title, blocks: [] }; list.push(current) }
  for (const b of content.value) {
    if (!b.visible) continue
    if (b.type === 'heading') { if (b.data.title.trim()) open(cleanTitle(b.data.title), b.id) }
    else if (b.type === 'paragraph') { if (b.data.text.trim()) { if (!current) open(''); current!.blocks.push({ id: b.id, kind: 'paragraph', text: b.data.text, format: b.data.paragraphFormat }) } }
    else {
      const photos = (b.data.media || []).map(m => ({ url: mediaUrl(m.url), alt: m.alt || '', caption: m.caption || '' })).filter(m => m.url)
      if (photos.length) { if (!current) open(''); current!.blocks.push({ id: b.id, kind: 'gallery', photos }) }
    }
  }
  return list.filter(c => c.title || c.blocks.length)
})
const numbered = computed(() => chapters.value.some(c => c.title))
const parts = (text: string) => text.split(/\n\s*\n/).map(g => g.trim()).filter(Boolean).map((g) => {
  const rows = g.split('\n').map(l => l.trim()).filter(Boolean)
  return rows.every(l => /^[-•]\s/.test(l)) ? { list: rows.map(l => l.replace(/^[-•]\s*/, '')) } : { text: g }
})
const plain = (text: string) => plainFormattedText(text).replace(/\*\*|\*/g, '').replace(/\s+/g, ' ').trim()
const cut = (text: string, n = 150) => (text.length > n ? text.slice(0, n).trim() + '…' : text)
const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
// ภาพรวมบททั้งหมดเป็นแถบการ์ดเลื่อน (ใช้ชื่อบท รูปแรก และย่อหน้าแรกของบทนั้น)
const overviewItems = computed<StripItem[]>(() => chapters.value.filter(c => c.title).map((c, i) => {
  const gallery = c.blocks.find(b => b.kind === 'gallery') as { photos: Photo[] } | undefined
  const para = c.blocks.find(b => b.kind === 'paragraph') as { text: string } | undefined
  const firstText = para ? parts(para.text).find(p => 'text' in p) as { text: string } | undefined : undefined
  return { key: c.id, title: c.title, tag: String(i + 1).padStart(2, '0'), image: gallery?.photos[0]?.url, value: gallery ? undefined : String(i + 1).padStart(2, '0'), desc: firstText ? cut(plain(firstText.text)) : '' }
}))
// รายการหัวข้อย่อย (ตั้งแต่ 3 ข้อ) แสดงเป็นแถบการ์ดเลื่อนแทนช่องสี่เหลี่ยมธรรมดา
const stripItems = (list: string[], base: string): StripItem[] => list.map((line, i) => {
  const m = line.match(/^\*\*(.+?)\*\*[\s:：\-—]*([\s\S]*)$/)
  const title = m ? plain(m[1]!).replace(/[:：]$/, '') : cut(plain(line), 60)
  return { key: base + i, title, desc: m ? plain(m[2]!) : '', value: String(i + 1).padStart(2, '0') }
})
</script>

<template>
  <div>
    <section v-if="overview && overviewItems.length >= 3" class="pb-10">
      <p class="mb-2 text-center text-xs font-bold tracking-[0.18em] text-[#00a854]">{{ overview }}</p>
      <CardStrip :items="overviewItems" :label="overview" :height="330" cta="" :detail="false" />
    </section>
    <article v-for="(chapter, index) in chapters" :id="chapter.id" :data-block-id="chapter.headId || chapter.blocks[0]?.id" :key="chapter.id" class="relative grid scroll-mt-28 gap-6 border-t border-slate-900/10 py-10 lg:gap-14 lg:py-14" :class="[numbered && !layout ? 'lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]' : '', layout === 'history' ? 'history-chapter' : '']">
      <header v-if="numbered" :class="layout ? 'history-chapter-heading' : 'lg:sticky lg:top-28 lg:self-start'">
        <span class="ab-num" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
        <h2 class="text-[clamp(1.5rem,2.6vw,2.2rem)] font-black leading-[1.2] tracking-tight"><FormattedText :text="chapter.title" /></h2>
      </header>
      <div class="min-w-0 space-y-6" :class="{ 'history-chapter-body': layout === 'history' }">
        <template v-for="block in chapter.blocks" :key="block.id">
          <div v-if="block.kind === 'paragraph'" :data-block-id="block.id" :class="paragraphGapStyle(block.format) ? 'space-y-[var(--paragraph-gap)]' : 'space-y-5'" :style="paragraphGapStyle(block.format)">
            <template v-for="(part, pIndex) in parts(block.text)" :key="pIndex">
              <CardStrip v-if="part.list && part.list.length >= 3" :items="stripItems(part.list, chapter.id + '-' + pIndex + '-')" :label="plainFormattedText(chapter.title)" :height="320" class="py-4" />
              <ul v-else-if="part.list" class="grid gap-3 sm:grid-cols-2">
                <li v-for="(line, lIndex) in part.list" :key="lIndex" class="ab-tile flex gap-3 rounded-2xl p-4 text-base leading-relaxed">
                  <span class="mt-0.5 grid size-6 shrink-0 place-items-center rounded-lg bg-[#00a854]/15 text-[#00a854]"><Check class="size-3.5" stroke-width="3" /></span>
                  <span class="min-w-0 flex-1" :style="paragraphTextStyle(block.format)"><FormattedText :text="line" links /></span>
                </li>
              </ul>
              <p v-else class="ab-prose whitespace-pre-wrap" :style="paragraphTextStyle(block.format)" :class="{ 'max-w-none': block.format?.alignment, 'ab-prose--lead': index === 0 && pIndex === 0 }"><FormattedText :text="part.text" links /></p>
            </template>
          </div>
          <ProductMediaFrame v-else :class="{ 'history-gallery': layout === 'history' }" :data-block-id="block.id" :photos="block.photos" :label="plainFormattedText(chapter.title) || label || ''" />
        </template>
      </div>
    </article>
  </div>
</template>

<style scoped>
.history-chapter { margin-bottom: 1.25rem; padding: clamp(1.1rem, 3vw, 2rem); border: 1px solid white; border-radius: 1.25rem; background: linear-gradient(125deg, #dff5ef, #f5faff 46%); box-shadow: 0 12px 32px #14385012; }
.history-chapter :deep(.ab-prose) { color: #334155; line-height: 1.85; }
.history-chapter :deep(.ab-num) { display: block; margin-bottom: .55rem; font-size: clamp(2.8rem, 5.5vw, 4.75rem); font-weight: 900; line-height: 1; color: #087d56; }
:global(.dark) .history-chapter { background: linear-gradient(125deg, #11372f, #152f40); border-color: #345261; }
:global(.dark) .history-chapter :deep(.ab-prose) { color: #e2e8f0; }
:global(.dark) .history-chapter :deep(.ab-num) { color: #6ee7b7; }
@media (min-width: 1024px) {
  .history-chapter:has(.history-chapter-heading) { grid-template-columns: minmax(0, 1fr) minmax(0, 2.4fr); gap: 2rem; }
  .history-chapter-heading { align-self: start; padding-inline-end: 1.35rem; border-inline-end: 1px solid #4e788744; }
  .history-chapter-body:has(> .history-gallery:last-child:nth-child(2)) { display: grid; grid-template-columns: 1fr minmax(0, .9fr); align-items: start; gap: 1.25rem; }
  .history-chapter-body:has(> .history-gallery:last-child:nth-child(2)) > * { margin-top: 0; }
  .history-chapter:nth-of-type(even) .history-chapter-body:has(> .history-gallery:last-child:nth-child(2)) > .history-gallery { grid-area: 1 / 1; }
  .history-chapter:nth-of-type(even) { background-image: linear-gradient(245deg, #dff5ef, #f5faff 46%); }
  :global(.dark) .history-chapter:nth-of-type(even) { background-image: linear-gradient(245deg, #11372f, #152f40); }
}
</style>
