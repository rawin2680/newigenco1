<script setup lang="ts">
import { site } from '~/data/site'
import { igenCard } from '~/data/igen-card'
import { solutions } from '~/data/solutions'

/**
 * หน้า Solution แบบ dynamic — โครง section ตรงกับหน้า vertical ของเว็บอ้างอิง
 * route ที่ไม่ตรง slug จะโยน 404 จริง ไม่ใช่ render หน้าว่าง
 */
const route = useRoute()
const slug = computed(() => String(route.params.solution ?? ''))
const p = computed(() => solutions[slug.value])

if (!p.value) {
  throw createError({ statusCode: 404, statusMessage: 'ไม่พบหน้าที่ต้องการ', fatal: true })
}

const page = computed(() => p.value!)
const { public: pub } = useRuntimeConfig()

useSeoMeta({
  title: () => `${page.value.navLabel} — Private AI สำหรับหน่วยงานของคุณ`,
  description: () => page.value.lead,
  ogTitle: () => `${igenCard.name} — ${page.value.navLabel}`,
  ogDescription: () => page.value.lead,
  ogUrl: () => `${pub.siteUrl}/igen-platform-ai/${page.value.slug}`,
  ogImage: `${pub.siteUrl}/og-image.png`,
})

useReveal()
</script>

<template>
  <div :class="`tone-${page.tone}`">
    <!-- tone-* override สีเน้นทั้งหน้า (text-accent-fg / eyebrow / focus ring) ยกเว้นปุ่มกับ CTA band
         ⚠️ comment นี้ต้องอยู่ "ใน" root div — ถ้าอยู่เหนือ div จะกลายเป็น 2 root node
         แล้ว page transition (out-in) จะ render หน้าว่างตอนเปลี่ยน route ฝั่ง client (NUXT_E4004) -->
    <IgSubNav />
    <!-- Hero + stats -->
    <IgSection tone="soft" grid class="pt-14 lg:pt-20">
      <div class="mx-auto max-w-3xl text-center">
        <p class="inline-flex items-center gap-2 rounded-full border border-tone-border bg-tone-tint px-4 py-2 text-[13px] text-fg-body">
          <IgIcon name="shield" :size="15" class="text-accent-fg" />
          {{ page.badge }}
        </p>

        <h1 class="mt-7 text-[28px] leading-[1.25] lg:text-[46px]">
          {{ page.title }} <span class="text-accent-fg">{{ page.titleAccent }}</span>
        </h1>
        <p class="mt-3 text-xl text-fg-muted lg:text-2xl">
          {{ page.subtitle }}
        </p>

        <p class="mt-7 text-[15px] leading-relaxed text-fg-muted">
          {{ page.lead }}
        </p>

        <div class="mt-9 flex justify-center">
          <IgButton to="/contact" size="lg">
            {{ page.ctaLabel }}
          </IgButton>
        </div>
      </div>

      <ul class="mx-auto mt-14 grid max-w-3xl gap-4 sm:grid-cols-3">
        <li v-for="s in page.stats" :key="s.label" class="ig-card reveal p-6 text-center">
          <p class="text-3xl font-bold text-accent-fg lg:text-4xl">
            {{ s.value }}
          </p>
          <p class="mt-2 text-[12px] tracking-wide text-fg-subtle uppercase">
            {{ s.label }}
          </p>
        </li>
      </ul>
    </IgSection>

    <!-- Challenges -->
    <IgSection tone="base">
      <IgSectionHeading :title="page.challengesTitle" :lead="page.challengesLead" />
      <ul class="mt-14 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <li
          v-for="(c, i) in page.challenges"
          :key="c.title"
          class="ig-card reveal p-7"
          :style="{ transitionDelay: `${i * 60}ms` }"
        >
          <span class="inline-flex size-12 items-center justify-center rounded-2xl bg-tone-tint text-accent-fg">
            <IgIcon :name="c.icon" :size="23" />
          </span>
          <h3 class="mt-5 text-base font-bold text-fg">
            {{ c.title }}
          </h3>
          <p class="mt-2.5 text-[13px] leading-relaxed text-fg-subtle">
            {{ c.description }}
          </p>
        </li>
      </ul>
    </IgSection>

    <!-- Knowledge layer -->
    <IgSection tone="soft">
      <div class="mx-auto max-w-4xl text-center">
        <p class="ig-eyebrow">
          Private Knowledge Layer
        </p>
        <h2 class="mt-3 text-[24px] leading-tight lg:text-[34px]">
          {{ page.layerTitle }}
        </h2>
      </div>

      <ol class="mt-12 grid gap-3 lg:grid-cols-4">
        <li
          v-for="(step, i) in page.layerSteps"
          :key="step"
          class="ig-card reveal relative flex items-center gap-3 p-5"
          :style="{ transitionDelay: `${i * 70}ms` }"
        >
          <span class="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-tone-solid font-mono text-xs font-bold text-tone-on">
            {{ i + 1 }}
          </span>
          <span class="text-[13px] leading-relaxed text-fg-body">{{ step }}</span>
        </li>
      </ol>

      <div class="mt-8 text-center">
        <p class="text-4xl font-bold text-accent-fg lg:text-5xl">
          {{ page.layerStatValue }}
        </p>
        <p class="mt-1.5 text-sm text-fg-subtle">
          {{ page.layerStatLabel }}
        </p>
      </div>
    </IgSection>

    <!-- Solution items -->
    <IgSection tone="base">
      <IgSectionHeading eyebrow="โซลูชัน" :title="page.solutionTitle" />
      <ul class="mx-auto mt-12 grid max-w-4xl gap-4 md:grid-cols-2">
        <li
          v-for="(s, i) in page.solutionItems"
          :key="s.title"
          class="ig-card reveal p-6"
          :style="{ transitionDelay: `${i * 60}ms` }"
        >
          <div class="flex gap-3">
            <span class="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-tone-solid text-tone-on">
              <IgIcon name="check" :size="13" />
            </span>
            <div>
              <h3 class="text-[15px] font-bold text-fg">
                {{ s.title }}
              </h3>
              <p class="mt-1.5 text-[13px] leading-relaxed text-fg-subtle">
                {{ s.description }}
              </p>
            </div>
          </div>
        </li>
      </ul>
    </IgSection>

    <!-- Use cases -->
    <IgSection tone="soft">
      <IgSectionHeading eyebrow="Use Cases" title="AI ที่ทำงานจริงในหน่วยงาน" :lead="page.useCasesLead" />
      <ul class="mt-14 grid gap-4 md:grid-cols-2">
        <li
          v-for="(u, i) in page.useCases"
          :key="u.no"
          class="ig-card reveal flex flex-col p-7"
          :style="{ transitionDelay: `${(i % 2) * 60}ms` }"
        >
          <p class="font-mono text-[11px] font-semibold tracking-[0.14em] text-accent-fg uppercase">
            USE CASE {{ u.no }}
          </p>
          <h3 class="mt-3 text-lg font-bold text-fg">
            {{ u.title }}
          </h3>
          <p class="mt-2.5 grow text-[13px] leading-relaxed text-fg-subtle">
            {{ u.description }}
          </p>
          <ul class="mt-5 flex flex-wrap gap-2">
            <li
              v-for="t in u.tags"
              :key="t"
              class="rounded-full bg-surface-muted px-3 py-1 text-[11px] text-fg-muted"
            >
              {{ t }}
            </li>
          </ul>
        </li>
      </ul>
    </IgSection>

    <!-- ROI -->
    <IgSection tone="base">
      <IgSectionHeading eyebrow="ผลลัพธ์ที่วัดได้" :title="page.roiTitle" :lead="page.roiLead" />

      <ul class="mx-auto mt-12 grid max-w-4xl gap-3 md:grid-cols-2">
        <li
          v-for="r in page.roiItems"
          :key="r.title"
          class="ig-card reveal flex gap-3 p-5"
        >
          <IgIcon name="trending" :size="18" class="mt-0.5 shrink-0 text-accent-fg" />
          <div>
            <p class="text-[14px] font-bold text-fg">
              {{ r.title }}
            </p>
            <p class="mt-1 text-[13px] leading-relaxed text-fg-subtle">
              {{ r.description }}
            </p>
          </div>
        </li>
      </ul>

      <!-- Pilot targets -->
      <div class="mx-auto mt-12 max-w-3xl rounded-[1.5rem] border border-line bg-surface-soft p-7 lg:p-9">
        <p class="text-center text-[15px] font-bold text-fg">
          {{ page.pilotTitle }}
        </p>

        <ul class="mt-7 space-y-4">
          <li v-for="m in page.pilotMetrics" :key="m.label">
            <div class="flex items-baseline justify-between gap-4">
              <span class="text-[13px] text-fg-body">{{ m.label }}</span>
              <span class="font-mono text-lg font-bold text-accent-fg">{{ m.value }}%</span>
            </div>
            <div class="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-muted">
              <div class="h-full rounded-full bg-tone-solid" :style="{ width: `${m.value}%` }" />
            </div>
          </li>
        </ul>

        <p class="mt-7 border-t border-line pt-5 text-xs leading-relaxed text-fg-faint">
          {{ page.pilotNote }}
        </p>
      </div>
    </IgSection>

    <IgCtaBand
      :lines="[page.closingTitle]"
      :trust-line="page.closingBody"
      cta-label="นัดปรึกษาผู้เชี่ยวชาญฟรี"
    />
  </div>
</template>
