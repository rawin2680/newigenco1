<script setup lang="ts">
import { Lightbulb, MapPin, ChevronUp, ExternalLink } from 'lucide-vue-next'
import { adminGuides } from '~/shared/adminGuides'

// กล่อง "วิธีใช้หน้านี้" ด้านบนของแต่ละเมนูหลังบ้าน (ย่อเก็บได้ จำค่าไว้ในเครื่องแยกตามเมนู)
const props = defineProps<{ tab: string }>()
const guide = computed(() => adminGuides[props.tab])
const storageKey = computed(() => 'igenco-admin-howto-hidden:' + props.tab)
const hidden = ref(false)
onMounted(() => { hidden.value = localStorage.getItem(storageKey.value) === '1' })
watch(storageKey, key => { if (import.meta.client) hidden.value = localStorage.getItem(key) === '1' })
function toggle() {
  hidden.value = !hidden.value
  localStorage.setItem(storageKey.value, hidden.value ? '1' : '0')
}
</script>

<template>
  <section v-if="guide" class="rounded-2xl border border-emerald-600/20 bg-emerald-500/[0.06] dark:bg-emerald-400/[0.05] text-sm" aria-label="วิธีใช้หน้านี้">
    <button type="button" class="flex w-full items-center gap-2.5 px-4 py-3 text-left cursor-pointer" :aria-expanded="!hidden" @click="toggle">
      <span class="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#00A854] text-white"><Lightbulb class="size-4" /></span>
      <span class="min-w-0 flex-1">
        <span class="block text-[11px] font-bold uppercase tracking-wide text-[#007a3d] dark:text-[#5dffa8]">วิธีใช้หน้านี้</span>
        <span class="block font-extrabold leading-snug">{{ guide.title }}</span>
      </span>
      <span class="shrink-0 text-xs font-bold opacity-70">{{ hidden ? 'เปิดดู' : 'ซ่อน' }}</span>
      <ChevronUp class="size-4 shrink-0 transition-transform" :class="hidden && 'rotate-180'" />
    </button>
    <div v-show="!hidden" class="grid gap-4 border-t border-emerald-600/15 px-4 pb-4 pt-3 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <ol class="space-y-2">
        <li v-for="(step, i) in guide.steps" :key="i" class="flex gap-2.5">
          <span class="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-[#00A854] font-mono text-[11px] font-extrabold text-white">{{ i + 1 }}</span>
          <span class="pt-0.5 leading-relaxed">{{ step }}</span>
        </li>
      </ol>
      <div class="space-y-3">
        <div v-if="guide.where?.length">
          <p class="mb-1.5 text-[11px] font-bold opacity-70">แสดงบนเว็บที่</p>
          <div class="flex flex-wrap gap-1.5">
            <template v-for="place in guide.where" :key="place.label">
              <a v-if="place.href" :href="place.href" target="_blank" rel="noopener"
                class="inline-flex items-center gap-1 rounded-full border border-emerald-600/25 bg-white dark:bg-white/5 px-2.5 py-1 text-xs font-bold text-[#007a3d] dark:text-[#5dffa8] hover:border-[#00A854]">
                <MapPin class="size-3" />{{ place.label }}<ExternalLink class="size-3 opacity-60" />
              </a>
              <span v-else class="inline-flex items-center gap-1 rounded-full border border-emerald-600/25 bg-white dark:bg-white/5 px-2.5 py-1 text-xs font-bold text-[#007a3d] dark:text-[#5dffa8]">
                <MapPin class="size-3" />{{ place.label }}
              </span>
            </template>
          </div>
        </div>
        <ul v-if="guide.tips?.length" class="space-y-1 text-xs leading-relaxed opacity-80">
          <li v-for="(tip, i) in guide.tips" :key="i" class="flex gap-1.5"><span aria-hidden="true">💡</span><span>{{ tip }}</span></li>
        </ul>
      </div>
    </div>
  </section>
</template>
