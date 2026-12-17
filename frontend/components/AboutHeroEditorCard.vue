<script setup lang="ts">
import { ChevronDown, ChevronUp, Sparkles } from 'lucide-vue-next'
import type { AboutHeroStat } from '~/shared/aboutHero'

const title = defineModel<string>('title', { default: '' })
const accent = defineModel<string>('accent', { default: '' })
const lead = defineModel<string>('lead', { default: '' })
const stats = defineModel<AboutHeroStat[]>('stats', { default: () => [] })

const expanded = ref(false)
</script>

<template>
  <section class="rounded-2xl border border-slate-200/80 bg-white/90 shadow-xs dark:border-white/10 dark:bg-slate-900/75 overflow-hidden">
    <button
      type="button"
      class="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-black/[0.02] dark:hover:bg-white/[0.03] cursor-pointer"
      @click="expanded = !expanded"
    >
      <div class="flex items-center gap-2.5 min-w-0">
        <span class="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#00C864]/15 text-[#00A854]">
          <Sparkles class="size-4" />
        </span>
        <div class="min-w-0">
          <p class="text-xs font-black">ส่วนหัวสีเขียวด้านบน &amp; ตัวเลขเด่น 4 กล่อง</p>
          <p class="truncate text-[11px] opacity-60">{{ title }} · {{ accent }}</p>
        </div>
      </div>
      <span class="inline-flex items-center gap-1 rounded-lg border border-current/15 px-2.5 py-1 text-[11px] font-bold shrink-0">
        {{ expanded ? 'พับเก็บ' : 'แก้ไขส่วนหัว' }}
        <ChevronUp v-if="expanded" class="size-3.5" />
        <ChevronDown v-else class="size-3.5" />
      </span>
    </button>

    <div v-show="expanded" class="space-y-4 border-t border-slate-100 p-4 dark:border-slate-800">
      <div class="grid gap-3 sm:grid-cols-2">
        <label class="space-y-1 text-xs font-bold">
          <span>หัวข้อใหญ่</span>
          <input v-model="title" type="text" maxlength="200" class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold outline-none focus:border-[#00A854] dark:border-slate-700 dark:bg-slate-950" />
        </label>
        <label class="space-y-1 text-xs font-bold">
          <span>ข้อความเน้นสีเขียว</span>
          <input v-model="accent" type="text" maxlength="200" class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold outline-none focus:border-[#00A854] dark:border-slate-700 dark:bg-slate-950" />
        </label>
      </div>

      <label class="block space-y-1 text-xs font-bold">
        <span>คำอธิบายใต้หัวข้อ</span>
        <textarea v-model="lead" rows="2" maxlength="500" class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-normal outline-none focus:border-[#00A854] dark:border-slate-700 dark:bg-slate-950" />
      </label>

      <div v-if="stats.length" class="space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
        <p class="text-xs font-bold">ตัวเลขเด่น 4 กล่องด้านบน</p>
        <div class="grid gap-2.5 sm:grid-cols-2">
          <div
            v-for="(stat, idx) in stats"
            :key="idx"
            class="rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-slate-950/60 space-y-1.5"
          >
            <span class="text-[10px] font-extrabold uppercase tracking-wider opacity-60">กล่องที่ {{ idx + 1 }}</span>
            <input v-model="stat.value" type="text" placeholder="หัวข้อสั้น / ตัวเลข" class="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold outline-none focus:border-[#00A854] dark:border-slate-700 dark:bg-slate-900" />
            <input v-model="stat.label" type="text" placeholder="คำอธิบาย" class="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[#00A854] dark:border-slate-700 dark:bg-slate-900" />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
