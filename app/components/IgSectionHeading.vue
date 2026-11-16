<script setup lang="ts">
withDefaults(
  defineProps<{
    eyebrow?: string
    title: string
    lead?: string
    align?: 'left' | 'center'
    as?: 'h1' | 'h2' | 'h3'
    size?: 'md' | 'lg'
    /** text = eyebrow ตัวอักษรเปล่า (ค่าเริ่มต้นทุก section) · chip = pill แบบหน้า Contact ของต้นแบบ */
    eyebrowStyle?: 'text' | 'chip'
  }>(),
  { align: 'center', as: 'h2', size: 'lg', eyebrowStyle: 'text' },
)

const sizeClass = {
  md: 'text-2xl lg:text-3xl',
  lg: 'text-[28px] leading-tight lg:text-[42px]',
}
</script>

<template>
  <div :class="align === 'center' ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'">
    <!-- chip: ตัวอักษร accent-fg บนพื้น tone-tint 4.77:1 ต่ำสุด · ขอบเขียวเป็นเส้นตกแต่ง -->
    <p
      v-if="eyebrow"
      class="ig-eyebrow"
      :class="eyebrowStyle === 'chip' ? 'inline-flex rounded-full border border-accent-solid bg-tone-tint px-4 py-1.5' : ''"
    >
      {{ eyebrow }}
    </p>
    <component :is="as" :class="[eyebrow ? (eyebrowStyle === 'chip' ? 'mt-5' : 'mt-3') : '', sizeClass[size]]">
      {{ title }}
    </component>
    <p v-if="lead" class="mt-4 text-base leading-relaxed text-fg-muted lg:text-[17px]">
      {{ lead }}
    </p>
  </div>
</template>
