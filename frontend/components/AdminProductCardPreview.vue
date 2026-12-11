<script setup lang="ts">
import { ArrowRight, Cpu } from 'lucide-vue-next'

// ตัวอย่างการ์ดสินค้าในหลังบ้าน: หน้าตาเหมือนการ์ด 3D ในหน้า /products และหน้าแรก (ย่อส่วน)
// ป้ายตัวเลขสีเหลือง A B C D ชี้ว่าแต่ละส่วนมาจากช่องไหนในฟอร์ม
defineProps<{ name: string; desc: string; category: string; image: string; accent: string }>()
const { categoryText } = useSiteText()
</script>

<template>
  <div class="apc rounded-2xl bg-[#f6f8fb] p-4 text-[#0b1424]" :style="{ '--pm': accent }">
    <div class="apc-card mx-auto">
      <div class="apc-shot relative overflow-hidden rounded-xl">
        <img v-if="image" :src="image" alt="" class="absolute inset-3 h-[calc(100%-1.5rem)] w-[calc(100%-1.5rem)] object-contain">
        <Cpu v-else class="absolute left-1/2 top-1/2 size-8 -translate-x-1/2 -translate-y-1/2 text-[var(--pm)]" />
        <span class="apc-pin left-2 top-2">A</span>
      </div>
      <div class="mt-2.5 flex items-end justify-between gap-2">
        <span class="apc-num">01</span>
        <span class="relative">
          <span class="apc-tag">{{ categoryText(category || 'Enterprise Software') }}</span>
          <span class="apc-pin -right-1.5 -top-2.5">B</span>
        </span>
      </div>
    </div>
    <div class="mt-4 text-center">
      <h4 class="relative inline-block text-lg font-black leading-snug tracking-tight">
        <FormattedText :text="name || 'ชื่อสินค้า / บริการ...'" />
        <span class="apc-pin -right-5 -top-1">C</span>
      </h4>
      <p class="relative mx-auto mt-1.5 line-clamp-2 max-w-[34ch] text-xs leading-relaxed text-slate-600">
        <FormattedText :text="desc || 'คำอธิบายย่อที่แสดงใต้ชื่อ...'" />
        <span class="apc-pin -right-4 top-0">D</span>
      </p>
      <span class="apc-cta mt-3">ดูรายละเอียด<ArrowRight class="size-3.5" /></span>
    </div>
    <ul class="mt-4 grid grid-cols-2 gap-x-3 gap-y-1 border-t border-slate-900/10 pt-3 text-[10.5px] text-slate-600">
      <li><b class="apc-key">A</b> รูปภาพสินค้า</li>
      <li><b class="apc-key">B</b> หมวดหมู่</li>
      <li><b class="apc-key">C</b> ชื่อสินค้า</li>
      <li><b class="apc-key">D</b> คำอธิบายย่อ</li>
    </ul>
  </div>
</template>

<style scoped>
.apc-card { width: min(100%, 15rem); border-radius: 1.2rem; border: 1px solid rgb(15 23 42 / .08); background: #fff; padding: .6rem .6rem .75rem; box-shadow: 0 20px 40px -28px color-mix(in srgb, var(--pm) 70%, #0b1424); }
.apc-shot { height: 9.5rem; background-color: #f1f5f9; background-image: radial-gradient(rgb(15 23 42 / .09) 1px, transparent 1px); background-size: 14px 14px; border: 1px solid rgb(15 23 42 / .06); }
.apc-num { font-size: 2rem; font-weight: 900; line-height: .9; letter-spacing: -.04em; color: var(--pm); }
.apc-tag { display: inline-block; max-width: 9rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; border-radius: 9999px; border: 1px solid color-mix(in srgb, var(--pm) 30%, transparent); background: color-mix(in srgb, var(--pm) 8%, white); padding: .2rem .55rem; font-size: .62rem; font-weight: 800; color: var(--pm); }
.apc-cta { display: inline-flex; align-items: center; gap: .35rem; border-radius: 9999px; padding: .5rem 1.1rem; font-size: .75rem; font-weight: 800; color: #fff; background: linear-gradient(135deg, var(--pm), color-mix(in srgb, var(--pm) 72%, #0b1424)); }
.apc-pin, .apc-key { display: inline-grid; place-items: center; width: 1.05rem; height: 1.05rem; border-radius: 9999px; background: #facc15; color: #422006; font-size: .6rem; font-weight: 900; font-style: normal; }
.apc-pin { position: absolute; box-shadow: 0 0 0 2px #fff; }
.apc-key { margin-right: .25rem; }
</style>
