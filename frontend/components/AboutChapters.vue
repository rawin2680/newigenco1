<script setup lang="ts">
import { Check } from 'lucide-vue-next'
import { resolveNewsImage } from '~/composables/useNews'
import { safeNewsUrl, selectNewsBlocks, type NewsBlock } from '~/shared/newsBlocks'

// แปลงบล็อกเนื้อหาเดิม (หัวข้อ/ย่อหน้า/แกลเลอรี) เป็นบทที่มีเลขใหญ่ ชื่อบทติดซ้าย เนื้อหาอ่านง่ายขวา
const props = defineProps<{ blocks: NewsBlock[]; label?: string }>()
const strapiUrl = useRuntimeConfig().public.strapiUrl as string
const mediaUrl = (url: string) => {
  const value = safeNewsUrl(resolveNewsImage(url, strapiUrl))
  return /^(https?:\/\/|\/)/.test(value) ? value : ''
}
type Photo = { url: string; alt: string; caption: string }
type Block = { id: string; kind: 'paragraph'; text: string } | { id: string; kind: 'gallery'; photos: Photo[] }
type Chapter = { id: string; title: string; blocks: Block[] }
const cleanTitle = (s: string) => s.replace(/^\s*\d+\s*[·.:\-–)]\s*/, '').trim()
const content = computed(() => selectNewsBlocks((props.blocks || []).filter(b => ['heading', 'paragraph', 'gallery', 'image'].includes(b.type)), [], mediaUrl))
const chapters = computed(() => {
  const list: Chapter[] = []
  let current: Chapter | undefined
  const open = (title: string) => { current = { id: 'ac' + list.length, title, blocks: [] }; list.push(current) }
  for (const b of content.value) {
    if (!b.visible) continue
    if (b.type === 'heading') { if (b.data.title.trim()) open(cleanTitle(b.data.title)) }
    else if (b.type === 'paragraph') { if (b.data.text.trim()) { if (!current) open(''); current!.blocks.push({ id: b.id, kind: 'paragraph', text: b.data.text }) } }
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
</script>

<template>
  <div>
    <article v-for="(chapter, index) in chapters" :id="chapter.id" :key="chapter.id" class="relative grid scroll-mt-28 gap-6 border-t border-slate-900/10 py-10 lg:gap-14 lg:py-14" :class="numbered ? 'lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]' : ''">
      <header v-if="numbered" class="lg:sticky lg:top-28 lg:self-start">
        <span class="ab-num" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
        <h2 class="text-[clamp(1.5rem,2.6vw,2.2rem)] font-black leading-[1.2] tracking-tight">{{ chapter.title }}</h2>
      </header>
      <div class="min-w-0 space-y-6">
        <template v-for="block in chapter.blocks" :key="block.id">
          <div v-if="block.kind === 'paragraph'" class="space-y-5">
            <template v-for="(part, pIndex) in parts(block.text)" :key="pIndex">
              <ul v-if="part.list" class="grid gap-3 sm:grid-cols-2">
                <li v-for="(line, lIndex) in part.list" :key="lIndex" class="ab-tile flex gap-3 rounded-2xl p-4 text-base leading-relaxed">
                  <span class="mt-0.5 grid size-6 shrink-0 place-items-center rounded-lg bg-[#00a854]/15 text-[#00a854]"><Check class="size-3.5" stroke-width="3" /></span>
                  <span class="min-w-0"><FormattedText :text="line" links /></span>
                </li>
              </ul>
              <p v-else class="ab-prose whitespace-pre-wrap" :class="{ 'ab-prose--lead': index === 0 && pIndex === 0 }"><FormattedText :text="part.text" links /></p>
            </template>
          </div>
          <ProductMediaFrame v-else :photos="block.photos" :label="chapter.title || label || ''" />
        </template>
      </div>
    </article>
  </div>
</template>
