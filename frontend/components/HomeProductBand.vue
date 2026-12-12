<script setup lang="ts">
// แถบชื่อผลิตภัณฑ์ตัวใหญ่วิ่งบนหน้าแรก ชื่อดึงจากสินค้าจริงใน CMS
import { computed } from 'vue'
import { useStrapiContent } from '~/composables/useStrapiContent'
import { useStablePublishedData } from '~/composables/useStablePublishedData'

const { getProducts } = useStrapiContent()
const products = await useStablePublishedData('all-products-page', getProducts)

// ตัดคำอธิบายในวงเล็บและส่วนหลังขีดออก เช่น "HR.ai (ระบบ...)" -> "HR.ai"
const shortName = (name: string) => name.split(/\s+[(（–-]\s*/)[0]!.trim()
const names = computed(() => (products.value || []).map(p => shortName(p.name || '')).filter(Boolean))
</script>

<template>
  <div v-if="names.length" class="pb-band" aria-hidden="true">
    <div class="pb-track">
      <div v-for="copy in 2" :key="copy" class="pb-row">
        <template v-for="(name, i) in names" :key="`${copy}-${name}`">
          <span :class="i % 3 === 1 ? 'pb-solid' : 'pb-outline'">{{ name }}</span>
          <span class="pb-dot">·</span>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pb-band { position: relative; z-index: 10; overflow: hidden; background: #022c22; padding: 2rem 0; white-space: nowrap; }
.pb-track { display: flex; width: max-content; animation: pb-scroll 45s linear infinite; }
.pb-band:hover .pb-track { animation-play-state: paused; }
.pb-row { display: flex; align-items: center; gap: 1.5rem; padding-right: 1.5rem; }
.pb-outline, .pb-solid, .pb-dot { font-size: clamp(2.6rem, 5.5vw, 4.75rem); font-weight: 900; line-height: 1.1; letter-spacing: -.02em; }
.pb-outline { color: transparent; -webkit-text-stroke: 1.5px rgb(110 235 176 / .55); }
.pb-solid { color: #00ff88; }
.pb-dot { color: rgb(110 235 176 / .4); }
@keyframes pb-scroll { from { transform: translateX(0); } to { transform: translateX(-50%); } }
@media (prefers-reduced-motion: reduce) { .pb-track { animation: none; } }
</style>
