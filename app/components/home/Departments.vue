<script setup lang="ts">
import { departments } from '~/data/home'

/**
 * Use-case switcher: แท็บแนวตั้งด้านซ้าย + แผงรายละเอียดด้านขวา
 * ใช้ ARIA tabs pattern เต็มรูปแบบ + รองรับลูกศรขึ้น/ลง (แท็บเรียงแนวตั้ง)
 */
const active = ref(0)
const tabRefs = ref<HTMLButtonElement[]>([])
const items = departments.items

function focusTab(i: number) {
  const next = (i + items.length) % items.length
  active.value = next
  nextTick(() => tabRefs.value[next]?.focus())
}

function onKeydown(e: KeyboardEvent, i: number) {
  const map: Record<string, () => void> = {
    ArrowDown: () => focusTab(i + 1),
    ArrowRight: () => focusTab(i + 1),
    ArrowUp: () => focusTab(i - 1),
    ArrowLeft: () => focusTab(i - 1),
    Home: () => focusTab(0),
    End: () => focusTab(items.length - 1),
  }
  const fn = map[e.key]
  if (fn) { e.preventDefault(); fn() }
}

const current = computed(() => items[active.value]!)
</script>

<template>
  <IgSection tone="base">
    <IgSectionHeading :title="departments.title" :lead="departments.lead" />

    <div class="mt-12 overflow-hidden rounded-[1.75rem] border border-line bg-surface-soft p-3 lg:p-4">
      <div class="grid gap-3 lg:grid-cols-[240px_1fr] lg:gap-4">
        <div
          role="tablist"
          aria-orientation="vertical"
          aria-label="เลือกฝ่ายงาน"
          class="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible"
        >
          <button
            v-for="(d, i) in items"
            :id="`dept-tab-${d.key}`"
            :key="d.key"
            :ref="el => { if (el) tabRefs[i] = el as HTMLButtonElement }"
            type="button"
            role="tab"
            :aria-selected="active === i"
            :aria-controls="`dept-panel-${d.key}`"
            :tabindex="active === i ? 0 : -1"
            class="flex shrink-0 items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-medium transition-colors"
            :class="active === i
              ? 'bg-accent-solid text-accent-on'
              : 'text-fg-muted hover:bg-surface-muted hover:text-fg'"
            @click="active = i"
            @keydown="onKeydown($event, i)"
          >
            <IgIcon :name="d.icon" :size="18" class="shrink-0" />
            {{ d.label }}
          </button>
        </div>

        <div
          :id="`dept-panel-${current.key}`"
          role="tabpanel"
          :aria-labelledby="`dept-tab-${current.key}`"
          tabindex="0"
          class="rounded-[1.5rem] border border-line bg-surface p-6 lg:p-8"
        >
          <!-- :key ทำให้ ig-pop / ig-item เล่นใหม่ทุกครั้งที่สลับแท็บ -->
          <div :key="current.key">
            <span class="ig-pop inline-flex size-11 items-center justify-center rounded-2xl bg-accent-solid text-accent-on">
              <IgIcon :name="current.icon" :size="21" />
            </span>

            <h3 class="ig-item mt-5 text-xl font-bold text-fg lg:text-2xl" style="--i: 1">
              {{ current.title }}
            </h3>

            <div class="ig-item" style="--i: 2">
              <p class="mt-6 text-[11px] font-semibold tracking-[0.14em] text-fg-faint uppercase">
                {{ departments.promptLabel }}
              </p>
              <p class="mt-2.5 rounded-xl border border-line bg-surface-soft px-5 py-4 text-sm text-fg-body">
                {{ current.prompt }}
              </p>
            </div>

            <div class="ig-item" style="--i: 3">
              <p class="mt-6 flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-fg-subtle uppercase">
                <IgIcon name="sparkle" :size="14" class="text-accent-fg" />
                {{ departments.actionLabel }}
              </p>
              <p class="mt-2.5 rounded-xl bg-surface-inverse px-5 py-4 text-sm leading-relaxed text-on-inverse">
                <span class="font-bold text-accent-solid">IGEN Platform AI:</span>
                {{ current.answer }}
              </p>
            </div>

            <p class="ig-item mt-4 text-xs text-fg-faint" style="--i: 4">
              ตัวอย่างข้างต้นสร้างขึ้นเพื่อสาธิตรูปแบบการตอบ ไม่ใช่ข้อมูลจากหน่วยงานจริง
            </p>
          </div>
        </div>
      </div>
    </div>
  </IgSection>
</template>
