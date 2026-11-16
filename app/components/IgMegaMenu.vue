<script setup lang="ts">
import { igenCard } from '~/data/igen-card'
import { ui } from '~/data/site'

/**
 * Products mega-menu: one column per CMS category + the code-managed IGEN Platform AI panel.
 * Keyboard: Enter/Space/ArrowDown open (ArrowDown focuses the first link), Esc closes and
 * returns focus to the trigger. Also opens on hover.
 */
const props = defineProps<{ label: string, to: string }>()
const { categories, productsByCategory } = useSiteData()

const open = ref(false)
const trigger = ref<HTMLButtonElement | null>(null)
const panel = ref<HTMLElement | null>(null)
const route = useRoute()
watch(() => route.fullPath, () => { open.value = false })

function focusFirst() {
  nextTick(() => panel.value?.querySelector<HTMLAnchorElement>('a')?.focus())
}
function onTriggerKey(e: KeyboardEvent) {
  if (e.key === 'ArrowDown') { e.preventDefault(); open.value = true; focusFirst() }
}
function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && open.value) { open.value = false; trigger.value?.focus() }
}
function onFocusOut(e: FocusEvent) {
  const next = e.relatedTarget as Node | null
  if (!next || !(e.currentTarget as HTMLElement).contains(next)) open.value = false
}
const panelId = `mega-${props.to.replace(/\W/g, '')}`
</script>

<template>
  <div
    class="relative"
    @mouseenter="open = true"
    @mouseleave="open = false"
    @keydown="onKeydown"
    @focusout="onFocusOut"
  >
    <button
      ref="trigger"
      type="button"
      class="flex items-center gap-1.5 text-[15px] text-fg-body transition-colors hover:text-fg"
      :aria-expanded="open"
      :aria-controls="panelId"
      @click="open = !open"
      @keydown="onTriggerKey"
    >
      {{ label }}
      <svg
        width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        stroke-width="2" stroke-linecap="round" aria-hidden="true"
        class="transition-transform motion-reduce:transition-none" :class="open ? 'rotate-180' : ''"
      >
        <path d="M6 9l6 6 6-6" />
      </svg>
    </button>

    <div v-show="open" :id="panelId" ref="panel" class="fixed inset-x-0 top-[68px] pt-0">
      <div class="ig-container">
        <div class="ig-card mt-2 grid gap-6 p-6 lg:grid-cols-[repeat(3,1fr)_1.1fr]">
          <div v-for="cat in categories" :key="cat.slug">
            <NuxtLink
              :to="`/products/category/${cat.slug}`"
              class="text-xs font-semibold tracking-wider text-fg-muted uppercase hover:text-fg"
            >
              {{ cat.name }}
            </NuxtLink>
            <ul class="mt-3 space-y-1">
              <li v-for="p in productsByCategory[cat.slug] ?? []" :key="p.slug">
                <NuxtLink
                  :to="`/products/${p.slug}`"
                  class="block rounded-lg px-2 py-1.5 text-sm text-fg-body hover:bg-surface-muted hover:text-fg"
                >
                  {{ p.name }}
                  <span v-if="p.altName" class="text-fg-muted">· {{ p.altName }}</span>
                </NuxtLink>
              </li>
            </ul>
          </div>

          <NuxtLink
            :to="igenCard.externalPath!"
            class="flex flex-col justify-between rounded-2xl bg-surface-inverse p-5 text-on-inverse-muted hover:opacity-95"
          >
            <span class="text-xs font-semibold tracking-wider uppercase">{{ ui.featured }}</span>
            <span>
              <span class="block text-lg font-bold text-on-inverse">{{ igenCard.name }}</span>
              <span class="mt-1 block text-sm">{{ igenCard.tagline }}</span>
            </span>
          </NuxtLink>

          <NuxtLink :to="to" class="text-sm font-semibold text-accent-fg hover:underline lg:col-span-4">
            {{ ui.allProducts }} →
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>
