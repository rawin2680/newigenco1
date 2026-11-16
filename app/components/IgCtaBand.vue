<script setup lang="ts">
import { closingCta } from '~/data/home'

/** แถบปิดท้ายสีเขียวที่มีขอบบนเฉียง — ใช้ซ้ำทุกหน้า */
withDefaults(
  defineProps<{ lines?: string[], trustLine?: string, ctaLabel?: string, ctaTo?: string }>(),
  {},
)
</script>

<template>
  <section class="ig-cta-band">
    <div class="ig-container text-center">
      <h2 class="mx-auto max-w-4xl text-[26px] leading-[1.35] text-ink-800 lg:text-[40px]">
        <template v-for="(line, i) in (lines ?? closingCta.lines)" :key="i">
          {{ line }}<br v-if="i < (lines ?? closingCta.lines).length - 1" >
        </template>
      </h2>

      <p class="mt-7 text-sm text-ink-700/80">
        {{ trustLine ?? closingCta.trustLine }}
      </p>

      <div class="mt-9 flex justify-center">
        <!-- ปุ่มบนพื้นเขียวต้องเป็นสีเข้ม ไม่งั้นกลืนพื้นหลัง -->
        <NuxtLink
          :to="ctaTo ?? closingCta.cta.to"
          class="inline-flex items-center gap-2 rounded-full bg-ink-800 px-8 py-3.5 text-base font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5"
        >
          {{ ctaLabel ?? closingCta.cta.label }}
          <IgIcon name="arrow-right" :size="18" />
        </NuxtLink>
      </div>
    </div>
  </section>
</template>
