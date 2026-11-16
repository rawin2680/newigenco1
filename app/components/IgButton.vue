<script setup lang="ts">
withDefaults(
  defineProps<{
    to?: string
    href?: string
    /** primary = พื้นเขียวมะนาว · secondary = ขอบ · ghost = ข้อความล้วน */
    variant?: 'primary' | 'secondary' | 'ghost'
    size?: 'sm' | 'md' | 'lg'
    type?: 'button' | 'submit'
    disabled?: boolean
  }>(),
  { variant: 'primary', size: 'md', type: 'button', disabled: false },
)

const base
  = 'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50'

const variants = {
  // hover ยกขึ้นเล็กน้อย + เงาเขียว — ล้อกับปุ่มของเว็บอ้างอิง
  primary:
    'bg-accent-solid text-accent-on hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgb(182_255_0/0.45)]',
  secondary: 'border border-control text-fg hover:bg-surface-muted',
  ghost: 'text-fg-muted hover:text-fg',
}

const sizes = {
  sm: 'px-4 py-2 text-[13px]',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-8 py-3.5 text-base',
}
</script>

<template>
  <NuxtLink v-if="to" :to="to" :class="[base, variants[variant], sizes[size]]">
    <slot />
  </NuxtLink>
  <a v-else-if="href" :href="href" :class="[base, variants[variant], sizes[size]]">
    <slot />
  </a>
  <button v-else :type="type" :disabled="disabled" :class="[base, variants[variant], sizes[size]]">
    <slot />
  </button>
</template>
