<script setup lang="ts">
import type { Component } from 'vue'
import { Cpu } from 'lucide-vue-next'

interface Props {
  eyebrow: string
  titlePrefix: string
  formattedTitle?: string
  titleHighlight?: string
  titleSuffix?: string
  subtitle?: string
  align?: 'left' | 'center'
  size?: 'md' | 'lg' | 'xl'
  showRadialGrid?: boolean
  icon?: Component
  unified?: boolean
  onDark?: boolean
  titleSeparator?: string
  as?: 'h1' | 'h2'
}

withDefaults(defineProps<Props>(), {
  align: 'left',
  size: 'lg',
  showRadialGrid: false,
  titleSeparator: ' ',
  as: 'h2'
})

const titleSizes = {
  md: 'text-xl sm:text-3xl',
  lg: 'text-2xl sm:text-4xl lg:text-[2.75rem]',
  xl: 'text-3xl sm:text-5xl lg:text-6xl'
}
</script>

<template>
  <div
    class="section-heading relative isolate"
    :class="[align === 'center' ? 'text-center flex flex-col items-center' : 'text-left', { 'heading-unified no-heading-bar': unified, 'heading-on-dark': onDark }]"
    :data-size="size"
  >
    <div v-if="showRadialGrid" class="heading-grid" aria-hidden="true" />

    <div v-if="eyebrow" class="heading-eyebrow">
      <component :is="icon || Cpu" v-if="!unified" class="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{{ eyebrow }}</span>
    </div>

    <component :is="as" class="heading-title font-display font-extrabold leading-[1.22] text-[#022C22] dark:text-[#F4FBF7]" :class="titleSizes[size]">
      <FormattedText v-if="formattedTitle !== undefined" :text="formattedTitle" />
      <template v-else>{{ titlePrefix }}<span v-if="titleHighlight" class="heading-highlight">{{ titleSeparator + titleHighlight }}</span><template v-if="titleSuffix">{{ ' ' + titleSuffix }}</template></template>
    </component>

    <p v-if="subtitle" class="mt-2 max-w-2xl text-sm leading-relaxed opacity-75 sm:text-base">
      {{ subtitle }}
    </p>
  </div>
</template>

<style scoped>
.heading-unified .heading-title {
  font-size: clamp(2rem, 1.45rem + 2vw, 3rem);
  font-weight: 900;
  line-height: 1.2;
  text-wrap: balance;
}

.heading-unified:not(.heading-on-dark) .heading-title:not(:has(.heading-highlight)) {
  color: var(--heading-accent);
  background: linear-gradient(100deg, var(--heading-accent-end), var(--heading-accent) 62%);
  background-clip: text;
  -webkit-text-fill-color: transparent;
  filter: drop-shadow(0 0.07em 0.11em color-mix(in srgb, var(--heading-accent) 24%, transparent));
}

.heading-unified[data-size="xl"] .heading-title {
  font-size: clamp(2.2rem, 1.55rem + 2.65vw, 3.65rem);
}

.heading-unified.text-center .heading-title {
  max-inline-size: 22ch;
}

.heading-unified .heading-eyebrow {
  padding: 0;
  border: 0;
  background: none;
  font-family: inherit;
  letter-spacing: 0.045em;
}

.heading-unified .heading-eyebrow::before {
  content: "";
  inline-size: 1rem;
  block-size: 2px;
  background: linear-gradient(90deg, var(--heading-accent), var(--heading-signal));
  border-radius: 999px;
  flex-shrink: 0;
}

.heading-unified .heading-highlight {
  background-image: linear-gradient(110deg, var(--heading-accent-end), var(--heading-accent) 55%, var(--heading-accent-end));
  filter: drop-shadow(0 0.065em 0.10em color-mix(in srgb, var(--heading-accent) 27%, transparent));
}

.heading-on-dark {
  --heading-accent: #45efa7;
  --heading-accent-end: #baf7df;
}

.heading-on-dark .heading-title {
  color: #fff;
  text-shadow: 0 0.065em 0.15em #00251c;
}

.heading-on-dark .heading-highlight {
  text-shadow: none;
  filter: drop-shadow(0 0 0.16em rgb(69 239 167 / 38%));
}

.section-heading.text-center h2::after {
  margin-inline: auto;
}

.section-heading.text-left h2::after {
  margin-inline: 0;
}

.heading-grid {
  position: absolute;
  inset: -1rem 0;
  z-index: -1;
  pointer-events: none;
  background: radial-gradient(circle, color-mix(in srgb, var(--heading-accent) 32%, transparent) 1px, transparent 1.5px) 0 0 / 16px 16px;
  mask-image: radial-gradient(ellipse, #000, transparent 72%);
}

.heading-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.35rem 0.7rem;
  margin-bottom: 0.7rem;
  border-inline-start: 2px solid var(--heading-accent);
  background: linear-gradient(90deg, color-mix(in srgb, var(--heading-accent) 10%, transparent), transparent);
  color: var(--heading-accent);
  font-family: ui-monospace, Anuphan, monospace;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.11em;
  text-transform: uppercase;
}

.heading-highlight {
  color: var(--heading-accent);
  background: linear-gradient(100deg, var(--heading-accent), var(--heading-accent-end));
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

@media (forced-colors: active) {
  .heading-highlight {
    -webkit-text-fill-color: currentColor;
  }

  .heading-unified .heading-highlight {
    filter: none;
  }

  .heading-unified:not(.heading-on-dark) .heading-title:not(:has(.heading-highlight)) {
    -webkit-text-fill-color: currentColor;
    filter: none;
  }

  .heading-on-dark .heading-title {
    text-shadow: none;
  }
}
</style>
