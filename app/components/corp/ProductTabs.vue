<script setup lang="ts">
import { homeCopy } from '~/data/corporate'

/** WAI-ARIA tabs: arrow keys / Home / End move between tabs, panel follows selection. */
const props = defineProps<{ categories: Category[], productsByCategory: Record<string, ProductCard[]> }>()
const active = ref(0)
const tabs = ref<HTMLButtonElement[]>([])

function select(i: number) {
  const n = props.categories.length
  active.value = (i + n) % n
  nextTick(() => tabs.value[active.value]?.focus())
}
function onKey(e: KeyboardEvent) {
  const map: Record<string, number> = { ArrowRight: active.value + 1, ArrowLeft: active.value - 1, Home: 0, End: props.categories.length - 1 }
  if (e.key in map) { e.preventDefault(); select(map[e.key]!) }
}
</script>

<template>
  <IgSection>
    <IgSectionHeading :eyebrow="homeCopy.products.eyebrow" :title="homeCopy.products.title" />
    <div role="tablist" :aria-label="homeCopy.products.tabsLabel" class="mt-10 flex flex-wrap justify-center gap-2" @keydown="onKey">
      <button
        v-for="(cat, i) in categories"
        :id="`tab-${cat.slug}`"
        :key="cat.slug"
        ref="tabs"
        type="button"
        role="tab"
        :aria-selected="active === i"
        :aria-controls="`panel-${cat.slug}`"
        :tabindex="active === i ? 0 : -1"
        class="rounded-full border border-control px-5 py-2 text-sm font-semibold transition-colors motion-reduce:transition-none"
        :class="active === i ? 'bg-accent-solid text-accent-on' : 'text-fg-body hover:text-fg'"
        @click="active = i"
      >
        {{ cat.name }}
      </button>
    </div>
    <div
      v-for="(cat, i) in categories"
      v-show="active === i"
      :id="`panel-${cat.slug}`"
      :key="cat.slug"
      role="tabpanel"
      :aria-labelledby="`tab-${cat.slug}`"
      tabindex="0"
      class="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
    >
      <CorpProductCard v-for="p in productsByCategory[cat.slug] ?? []" :key="p.slug" :product="p" />
    </div>
  </IgSection>
</template>
