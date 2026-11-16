<script setup lang="ts">
withDefaults(
  defineProps<{
    eyebrow?: string
    title: string
    lead?: string
    align?: 'left' | 'center'
    as?: 'h1' | 'h2' | 'h3'
    size?: 'md' | 'lg'
  }>(),
  { align: 'center', as: 'h2', size: 'lg' },
)

const sizeClass = {
  md: 'text-2xl lg:text-3xl',
  lg: 'text-[28px] leading-tight lg:text-[42px]',
}
</script>

<template>
  <div :class="align === 'center' ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'">
    <p v-if="eyebrow" class="ig-eyebrow">
      {{ eyebrow }}
    </p>
    <component :is="as" :class="[eyebrow ? 'mt-3' : '', sizeClass[size]]">
      {{ title }}
    </component>
    <p v-if="lead" class="mt-4 text-base leading-relaxed text-fg-muted lg:text-[17px]">
      {{ lead }}
    </p>
  </div>
</template>
