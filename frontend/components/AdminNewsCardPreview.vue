<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next'

// ตัวอย่างการ์ดข่าวในหลังบ้าน: หน้าตาเหมือนการ์ดในหน้า /news (ย่อส่วน) พร้อมป้าย A-E ชี้ว่ามาจากช่องไหน
defineProps<{ title: string; desc: string; category: string; date: string; image: string }>()
const { categoryText } = useSiteText()
</script>

<template>
  <div class="anc rounded-2xl bg-[#f6f8fb] p-4 text-[#0b1424]">
    <div class="anc-card mx-auto">
      <div class="relative aspect-[16/10] overflow-hidden rounded-xl bg-slate-200">
        <img v-if="image" :src="image" alt="" class="absolute inset-0 h-full w-full object-cover">
        <span class="anc-pin left-2 top-2">A</span>
      </div>
      <div class="mt-2.5 flex items-center justify-between gap-2">
        <span class="anc-num">01</span>
        <span class="relative"><span class="anc-tag">{{ date || 'วันที่' }}</span><span class="anc-pin -right-1.5 -top-2.5">B</span></span>
      </div>
      <p class="relative mt-2 inline-block font-mono text-[10px] font-bold tracking-widest text-slate-500">{{ categoryText(category || 'ข่าวประชาสัมพันธ์') }}<span class="anc-pin -right-5 -top-0.5">C</span></p>
      <h4 class="relative mt-1 line-clamp-2 pr-4 text-sm font-extrabold leading-snug"><FormattedText :text="title || 'หัวข้อข่าว...'" /><span class="anc-pin right-0 top-0">D</span></h4>
      <p class="relative mt-1.5 line-clamp-3 pr-4 text-xs leading-relaxed text-slate-600"><FormattedText :text="desc || 'เนื้อหาย่อ...'" /><span class="anc-pin right-0 top-0">E</span></p>
      <span class="mt-3 inline-flex items-center gap-1 text-xs font-extrabold text-[#00a854]">ดูรายละเอียด<ArrowRight class="size-3.5" /></span>
    </div>
    <ul class="mt-4 grid grid-cols-2 gap-x-3 gap-y-1 border-t border-slate-900/10 pt-3 text-[10.5px] text-slate-600">
      <li><b class="anc-key">A</b> รูปภาพการ์ดข่าว</li>
      <li><b class="anc-key">B</b> วันที่แสดงผล</li>
      <li><b class="anc-key">C</b> หมวดหมู่</li>
      <li><b class="anc-key">D</b> หัวข้อข่าว</li>
      <li><b class="anc-key">E</b> เนื้อหาย่อ</li>
    </ul>
  </div>
</template>

<style scoped>
.anc-card { width: min(100%, 16rem); border-radius: 1.2rem; border: 1px solid rgb(15 23 42 / .08); background: #fff; padding: .6rem .6rem .8rem; box-shadow: 0 20px 40px -28px #00a854; }
.anc-num { font-size: 1.8rem; font-weight: 900; line-height: .9; letter-spacing: -.04em; color: #00a854; }
.anc-tag { display: inline-block; max-width: 9rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; border-radius: 9999px; border: 1px solid rgb(0 168 84 / .3); background: #ecfdf3; padding: .2rem .55rem; font-size: .62rem; font-weight: 800; color: #00a854; }
.anc-pin, .anc-key { display: inline-grid; place-items: center; width: 1.05rem; height: 1.05rem; border-radius: 9999px; background: #facc15; color: #422006; font-size: .6rem; font-weight: 900; font-style: normal; font-family: system-ui, sans-serif; letter-spacing: 0; }
.anc-pin { position: absolute; box-shadow: 0 0 0 2px #fff; }
.anc-key { margin-right: .25rem; }
</style>
