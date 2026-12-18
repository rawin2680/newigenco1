<script setup lang="ts">
/**
 * พรีวิวหน้าเว็บแบบ Direct Vue Component (ไม่ใช้ iframe)
 * ช่วยตัดปัญหาการโหลดไฟล์ JS/CSS ซ้ำ 30+ ไฟล์ และป้องกัน Error 503 / อาการกระพริบ
 */
import type { NewsBlock } from '~/shared/newsBlocks'
import type { AboutHeroStat } from '~/shared/aboutHero'

const props = defineProps<{
  blocks: NewsBlock[]
  label?: string
  layout?: 'history'
  heroTitle?: string
  heroAccent?: string
  heroLead?: string
  heroStats?: AboutHeroStat[]
  focusId?: string
}>()

const emit = defineEmits<{ pick: [blockId: string] }>()

const viewport = ref(1280)
const box = ref<HTMLElement | null>(null)
const inner = ref<HTMLElement | null>(null)
const boxWidth = ref(0)
const contentHeight = ref(900)

const scale = computed(() => (boxWidth.value ? Math.min(1, boxWidth.value / viewport.value) : 0.3))
const scaledHeight = computed(() => Math.max(280, Math.round(contentHeight.value * scale.value)))

function onPreviewClick(event: MouseEvent) {
  const el = (event.target as Element | null)?.closest?.('[data-block-id]')
  const id = el?.getAttribute('data-block-id')
  if (!id) return
  event.preventDefault()
  event.stopPropagation()
  emit('pick', id)
}

let boxObserver: ResizeObserver | undefined
let innerObserver: ResizeObserver | undefined
let prevWidth = 0
let lastResizeAt = 0
let rafId: number | undefined

function syncFocusHighlight() {
  const root = inner.value
  if (!root) return
  for (const prev of root.querySelectorAll('.pv-focused')) {
    prev.classList.remove('pv-focused')
  }
  if (!props.focusId) return
  const safeId = typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(props.focusId) : props.focusId.replace(/["\\]/g, '\\$&')
  const target = root.querySelector(`[data-block-id="${safeId}"]`) as HTMLElement | null
  if (!target) return
  target.classList.add('pv-focused')
  target.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' })
}

watch(() => [props.focusId, props.blocks] as const, () => nextTick(syncFocusHighlight), { immediate: true, deep: true })

onMounted(() => {
  nextTick(syncFocusHighlight)
  if (box.value) {
    boxObserver = new ResizeObserver(([entry]) => {
      const nextWidth = Math.floor(entry?.contentRect.width || 0)
      if (!nextWidth || Math.abs(nextWidth - boxWidth.value) < 2) return
      const now = performance.now()
      if (nextWidth === prevWidth && now - lastResizeAt < 300) {
        boxWidth.value = Math.min(nextWidth, boxWidth.value)
        return
      }
      prevWidth = boxWidth.value
      lastResizeAt = now
      if (rafId) cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(() => {
        boxWidth.value = nextWidth
      })
    })
    boxObserver.observe(box.value)
  }

  if (inner.value) {
    innerObserver = new ResizeObserver(([entry]) => {
      const h = Math.ceil(entry?.contentRect.height || 0)
      if (h > 100 && Math.abs(h - contentHeight.value) > 4) {
        contentHeight.value = h
      }
    })
    innerObserver.observe(inner.value)
  }
})

onBeforeUnmount(() => {
  boxObserver?.disconnect()
  innerObserver?.disconnect()
  if (rafId) cancelAnimationFrame(rafId)
})
</script>

<template>
  <div class="space-y-3">
    <div class="flex flex-wrap gap-2" aria-label="ขนาดหน้าจอตัวอย่าง">
      <button
        v-for="device in [{ name: 'มือถือ', width: 390 }, { name: 'แท็บเล็ต', width: 768 }, { name: 'เดสก์ท็อป', width: 1280 }]"
        :key="device.width"
        type="button"
        :aria-pressed="viewport === device.width"
        class="rounded-xl border border-current/15 px-3 py-1.5 text-xs font-bold cursor-pointer transition"
        :class="viewport === device.width ? 'bg-[#00C864] text-[#022C22] border-[#00C864]' : 'hover:bg-current/5'"
        @click="viewport = device.width"
      >
        {{ device.name }}
      </button>
    </div>

    <p v-if="focusId !== undefined" class="text-[11px] opacity-60">กดส่วนไหนในตัวอย่าง เพื่อไปแก้ส่วนนั้นทางซ้าย</p>

    <div
      ref="box"
      class="rounded-xl border border-current/15 bg-white overflow-hidden"
      :style="{ height: scaledHeight + 'px' }"
    >
      <div
        ref="inner"
        class="pv-edit origin-top-left bg-[#f6f8fb] text-[#0b1424]"
        :style="{ width: viewport + 'px', transform: scale < 1 ? `scale(${scale})` : undefined }"
        @click="onPreviewClick"
      >
        <header v-if="heroTitle || heroAccent || heroLead" class="pv-hero px-8 py-10 text-white">
          <div class="mx-auto max-w-[1180px]">
            <span v-if="label" class="inline-block rounded-full border border-emerald-300/50 px-3 py-1 text-xs font-bold text-emerald-100">
              {{ label }}
            </span>
            <h1 class="mt-3 font-display text-4xl font-black leading-tight tracking-tight">
              {{ heroTitle }}
              <span v-if="heroAccent" class="mt-1 block text-3xl text-emerald-300">
                {{ heroAccent }}
              </span>
            </h1>
            <p v-if="heroLead" class="mt-3 max-w-2xl text-base leading-relaxed text-emerald-50/85">
              {{ heroLead }}
            </p>
            <ul v-if="heroStats?.length" class="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
              <li v-for="(stat, idx) in heroStats" :key="idx" class="pv-stat">
                <strong class="block font-display text-lg font-black">{{ stat.value }}</strong>
                <span class="mt-1 block text-xs leading-snug text-emerald-50/80">{{ stat.label }}</span>
              </li>
            </ul>
          </div>
        </header>

        <div class="mx-auto max-w-[1180px] px-8 py-10">
          <AboutChapters v-if="blocks && blocks.length" :blocks="blocks" :label="label" :layout="layout" />
          <div v-else class="rounded-2xl border-2 border-dashed border-emerald-600/25 bg-white p-10 text-center text-sm font-bold text-slate-500">
            ยังไม่มีเนื้อหา — กดปุ่ม + หัวข้อ / + ข้อความ / + รูปภาพ ทางซ้ายเพื่อเพิ่มเนื้อหา
          </div>
        </div>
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
.pv-edit :deep([data-block-id]) {
  cursor: pointer;
}
.pv-edit :deep([data-block-id]:hover) {
  outline: 2px dashed rgb(0 168 84 / 0.55);
  outline-offset: 6px;
  border-radius: 12px;
}
.pv-edit :deep([data-block-id].pv-focused) {
  outline: 4px solid #00a854;
  outline-offset: 8px;
  border-radius: 14px;
  background-color: rgb(0 200 100 / 0.12);
  box-shadow: 0 0 0 10px rgb(0 200 100 / 0.12);
  transition: outline-color 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease;
}
</style>
