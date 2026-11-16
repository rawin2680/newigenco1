<script setup lang="ts">
import { modes } from '~/data/home'
</script>

<template>
  <IgSection tone="soft">
    <!-- ซ้าย = หัวข้อ + รายการโหมด · ขวา = แผงจำลอง routing -->
    <div class="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
      <div>
        <h2 class="text-[26px] leading-tight lg:text-[36px]">
          {{ modes.title }}
        </h2>
        <p class="mt-5 text-[15px] leading-relaxed text-fg-muted">
          {{ modes.lead }}
        </p>

        <ul class="mt-9 space-y-5">
          <li v-for="t in modes.tiers" :key="t.title" class="flex gap-4">
            <span class="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-lime-500/15 text-accent-fg">
              <IgIcon :name="t.icon" :size="19" />
            </span>
            <div>
              <p class="text-[15px] font-bold text-fg">
                {{ t.title }}
              </p>
              <p class="mt-0.5 text-[13px] leading-relaxed text-fg-subtle">
                {{ t.description }}
              </p>
            </div>
          </li>
        </ul>
      </div>

      <div class="reveal rounded-[1.75rem] border border-line bg-surface p-6 shadow-[0_10px_40px_rgb(15_23_43/0.06)] lg:p-8">
        <div class="flex flex-wrap gap-2">
          <span
            v-for="b in modes.panel.badges"
            :key="b.name"
            class="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold"
            :class="{
              'bg-surface-muted text-fg-body': b.tone === 'default',
              'bg-accent-solid text-accent-on': b.tone === 'accent',
              'bg-surface-muted text-fg-faint': b.tone === 'muted',
            }"
          >
            {{ b.name }}
            <span class="font-normal opacity-70">{{ b.note }}</span>
          </span>
        </div>

        <div class="mt-6 rounded-2xl border border-line bg-surface-soft p-5">
          <p class="text-sm font-bold text-fg">
            {{ modes.panel.title }}
          </p>
          <ul class="mt-3 space-y-2.5">
            <li v-for="row in modes.panel.rows" :key="row" class="flex items-start gap-2.5 text-[13px] text-fg-subtle">
              <IgIcon name="check" :size="15" class="mt-0.5 shrink-0 text-accent-fg" />
              {{ row }}
            </li>
          </ul>
        </div>

        <p class="mt-5 flex items-start gap-2.5 text-xs leading-relaxed text-fg-faint">
          <IgIcon name="alert" :size="15" class="mt-0.5 shrink-0" />
          Hybrid Mode เปิดให้เฉพาะหน่วยงานที่ประกาศว่ามี GPU — หน่วยงานที่ไม่มียังใช้ความสามารถหลักได้ครบ
        </p>
      </div>
    </div>
  </IgSection>
</template>
