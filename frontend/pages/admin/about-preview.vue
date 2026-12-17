<script setup lang="ts">
import type { NewsBlock } from '~/shared/newsBlocks'
import type { AboutHeroStat } from '~/shared/aboutHero'

// หน้าดูตัวอย่างเนื้อหาหน้า "เกี่ยวกับเรา" และหัวข้อเว็บไซต์ ในหน้าต่างแก้ไข
// รับบล็อกที่กำลังแก้จากหลังบ้านผ่าน postMessage แล้ววาดด้วย AboutChapters ตัวเดียวกับหน้าเว็บจริง
definePageMeta({ layout: false })
usePreviewLink()
useSeoMeta({ robots: 'noindex, nofollow' })

const blocks = ref<NewsBlock[]>()
const label = ref('')
const heroTitle = ref('')
const heroAccent = ref('')
const heroLead = ref('')
const heroStats = ref<AboutHeroStat[]>([])

function receive(event: MessageEvent) {
  if (event.origin !== window.location.origin || event.source !== window.parent || event.data?.type !== 'igenco-about-preview') return
  blocks.value = event.data.blocks
  label.value = event.data.label || ''
  heroTitle.value = event.data.heroTitle || ''
  heroAccent.value = event.data.heroAccent || ''
  heroLead.value = event.data.heroLead || ''
  heroStats.value = Array.isArray(event.data.heroStats) ? event.data.heroStats : []
}
onMounted(() => {
  window.addEventListener('message', receive)
  if (window.parent !== window) window.parent.postMessage('igenco-about-preview-ready', window.location.origin)
})
onBeforeUnmount(() => window.removeEventListener('message', receive))
</script>

<template>
  <div class="min-h-screen bg-[#f6f8fb] text-[#0b1424]">
    <header v-if="heroTitle || heroAccent || heroLead" class="pv-hero px-6 py-10 text-white sm:px-10">
      <div class="mx-auto max-w-[1180px]">
        <span v-if="label" class="inline-block rounded-full border border-emerald-300/50 px-3 py-1 text-xs font-bold text-emerald-100">
          {{ label }}
        </span>
        <h1 class="mt-3 font-display text-3xl font-black leading-tight tracking-tight sm:text-5xl">
          {{ heroTitle }}
          <span v-if="heroAccent" class="mt-1 block text-2xl text-emerald-300 sm:text-4xl">
            {{ heroAccent }}
          </span>
        </h1>
        <p v-if="heroLead" class="mt-3 max-w-2xl text-sm leading-relaxed text-emerald-50/85 sm:text-base">
          {{ heroLead }}
        </p>
        <ul v-if="heroStats.length" class="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <li v-for="(stat, idx) in heroStats" :key="idx" class="pv-stat">
            <strong class="block font-display text-base font-black sm:text-lg">{{ stat.value }}</strong>
            <span class="mt-1 block text-xs leading-snug text-emerald-50/80">{{ stat.label }}</span>
          </li>
        </ul>
      </div>
    </header>

    <div class="mx-auto max-w-[1180px] px-5 py-10 sm:px-10">
      <AboutChapters v-if="blocks && blocks.length" :blocks="blocks" :label="label" :layout="useRoute().query.layout === 'default' ? undefined : 'history'" />
      <div v-else-if="blocks" class="rounded-2xl border-2 border-dashed border-emerald-600/25 bg-white p-10 text-center text-sm font-bold text-slate-500">
        ยังไม่มีเนื้อหา — กดปุ่ม + หัวข้อ / + ข้อความ / + รูปภาพ ทางซ้ายเพื่อเพิ่มเนื้อหา
      </div>
    </div>
  </div>
</template>

<style scoped>
.pv-hero {
  background: linear-gradient(90deg, #022015e0, #033222a6 52%, #02201566), url('/images/hero-datacenter-bg.jpg') center / cover no-repeat, #03261a;
}
.pv-stat {
  border: 1px solid #a3f4d039;
  border-radius: 1rem;
  padding: 0.9rem 1rem;
  background: linear-gradient(160deg, #063d29d2, #021810cf);
}
</style>
