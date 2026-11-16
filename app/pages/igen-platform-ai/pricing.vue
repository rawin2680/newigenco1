<script setup lang="ts">
import { pricing } from '~/data/pricing'
import { site } from '~/data/site'
import { igenCard } from '~/data/igen-card'

const { public: pub } = useRuntimeConfig()

useSeoMeta({
  title: 'Pricing — แผนบริการ IGEN Platform AI',
  description: pricing.lead,
  ogTitle: `Pricing — ${igenCard.name}`,
  ogDescription: pricing.lead,
  ogUrl: `${pub.siteUrl}/igen-platform-ai/pricing`,
  ogImage: `${pub.siteUrl}/og-image.png`,
})

useReveal()
</script>

<template>
  <div>
    <IgSubNav />
    <!-- Plans -->
    <IgSection tone="soft" class="pt-14 lg:pt-20">
      <!-- isolate: ให้แสงด้านหลัง (-z-10) อยู่ใต้หัวข้อแต่ยังอยู่เหนือพื้น section -->
      <div class="relative isolate">
        <div
          class="ig-top-glow ig-glow-enter pointer-events-none absolute inset-x-0 -top-14 -z-10 h-[210px] lg:-top-20"
          aria-hidden="true"
        />
        <IgSectionHeading as="h1" :title="pricing.title" :lead="pricing.lead" />
      </div>

      <ul class="mt-14 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <li
          v-for="(plan, i) in pricing.plans"
          :key="plan.name"
          class="ig-card reveal flex flex-col p-7"
          :class="plan.featured ? 'ring-2 ring-lime-500' : ''"
          :style="{ transitionDelay: `${i * 60}ms` }"
        >
          <p
            v-if="plan.featured"
            class="mb-4 inline-flex w-fit rounded-full bg-accent-solid px-3 py-1 text-[11px] font-bold text-accent-on"
          >
            แนะนำ
          </p>
          <h2 class="text-2xl font-bold text-fg">
            {{ plan.name }}
          </h2>
          <p class="mt-2 text-[13px] leading-relaxed text-fg-subtle">
            {{ plan.description }}
          </p>

          <ul class="mt-6 grow space-y-3 border-t border-line pt-6">
            <li v-for="f in plan.features" :key="f" class="flex gap-2.5 text-[13px] text-fg-body">
              <span class="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-accent-solid text-accent-on">
                <IgIcon name="check" :size="11" />
              </span>
              <span class="leading-relaxed">{{ f }}</span>
            </li>
          </ul>
        </li>
      </ul>

      <p class="mt-8 text-center text-sm text-fg-subtle">
        {{ pricing.note }}
      </p>
      <div class="mt-6 flex justify-center">
        <IgButton :to="pricing.cta.to" size="lg">
          {{ pricing.cta.label }}
        </IgButton>
      </div>
    </IgSection>

    <!-- Comparison -->
    <IgSection tone="base">
      <IgSectionHeading :title="pricing.compareTitle" :lead="pricing.compareLead" />

      <div class="mx-auto mt-12 max-w-4xl overflow-hidden rounded-[1.5rem] border border-line">
        <table class="w-full text-left">
          <caption class="sr-only">
            เปรียบเทียบความสามารถระหว่าง IGEN Platform AI กับเครื่องมือ AI ทั่วไป
          </caption>
          <thead>
            <tr class="bg-surface-muted">
              <th scope="col" class="px-5 py-4 text-[11px] font-bold tracking-[0.12em] text-fg-faint uppercase">
                Features &amp; Security
              </th>
              <th scope="col" class="w-32 px-4 py-4 text-center text-[13px] font-bold text-fg">
                {{ pricing.compareCols.ours }}
              </th>
              <th scope="col" class="w-32 px-4 py-4 text-center text-[13px] font-bold text-fg-faint">
                {{ pricing.compareCols.theirs }}
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-line bg-surface">
            <tr v-for="row in pricing.compare" :key="row.label">
              <th scope="row" class="px-5 py-4 text-[13px] font-normal text-fg-body">
                {{ row.label }}
              </th>
              <td class="px-4 py-4 text-center">
                <span class="inline-flex size-6 items-center justify-center rounded-full bg-accent-solid text-accent-on">
                  <IgIcon name="check" :size="14" :label="row.ours ? 'มี' : 'ไม่มี'" />
                </span>
              </td>
              <td class="px-4 py-4 text-center">
                <span class="inline-flex size-6 items-center justify-center rounded-full bg-surface-muted text-fg-faint">
                  <IgIcon name="cross" :size="14" label="ไม่มี" />
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </IgSection>

    <!-- Deployment options -->
    <IgSection tone="soft">
      <IgSectionHeading
        :eyebrow="pricing.deployEyebrow"
        :title="pricing.deployTitle"
        :lead="pricing.deployLead"
      />

      <ul class="mt-14 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <li
          v-for="(d, i) in pricing.deployOptions"
          :key="d.title"
          class="ig-card reveal flex flex-col p-7"
          :style="{ transitionDelay: `${i * 60}ms` }"
        >
          <span class="inline-flex size-12 items-center justify-center rounded-2xl bg-lime-500/15 text-accent-fg">
            <IgIcon :name="d.icon" :size="24" />
          </span>
          <h3 class="mt-5 text-lg font-bold text-fg">
            {{ d.title }}
          </h3>
          <p class="mt-2.5 grow text-[13px] leading-relaxed text-fg-subtle">
            {{ d.description }}
          </p>
          <p class="mt-5 border-t border-line pt-4 text-[13px] font-semibold text-accent-fg">
            {{ d.tagline }}
          </p>
        </li>
      </ul>
    </IgSection>

    <IgCtaBand />
  </div>
</template>
