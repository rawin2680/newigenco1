<script setup lang="ts">
import { headerCta, mainNav } from '~/data/site'

const open = ref(false)
const solutionOpen = ref(false)
const route = useRoute()

watch(() => route.fullPath, () => { open.value = false; solutionOpen.value = false })

watch(open, (v) => {
  if (import.meta.client) document.body.style.overflow = v ? 'hidden' : ''
})
onBeforeUnmount(() => {
  if (import.meta.client) document.body.style.overflow = ''
})

const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape') { open.value = false; solutionOpen.value = false }
}
onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <!-- header ทึบตลอด (ไม่ใช่ transparent-แล้วค่อยทึบ) — ล้อโครงของเว็บอ้างอิง -->
  <header class="fixed inset-x-0 top-0 z-50 border-b border-line bg-surface/95 backdrop-blur">
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:z-50 focus:rounded-full focus:bg-accent-solid focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-accent-on"
    >ข้ามไปยังเนื้อหาหลัก</a>

    <div class="ig-container flex h-[68px] items-center justify-between gap-6">
      <NuxtLink to="/" aria-label="IGEN Platform AI หน้าแรก">
        <IgLogo />
      </NuxtLink>

      <nav class="hidden items-center gap-8 lg:flex" aria-label="เมนูหลัก">
        <template v-for="link in mainNav" :key="link.label">
          <div
            v-if="link.children"
            class="relative"
            @mouseenter="solutionOpen = true"
            @mouseleave="solutionOpen = false"
          >
            <button
              type="button"
              class="flex items-center gap-1.5 text-[15px] text-fg-body transition-colors hover:text-fg"
              :aria-expanded="solutionOpen"
              @click="solutionOpen = !solutionOpen"
            >
              {{ link.label }}
              <svg
                width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                stroke-width="2" stroke-linecap="round" aria-hidden="true"
                class="transition-transform" :class="solutionOpen ? 'rotate-180' : ''"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            <div
              v-show="solutionOpen"
              class="absolute top-full left-1/2 w-72 -translate-x-1/2 pt-3"
            >
              <ul class="ig-card overflow-hidden p-1.5">
                <li v-for="child in link.children" :key="child.to">
                  <NuxtLink
                    :to="child.to"
                    class="block rounded-xl px-4 py-2.5 text-sm text-fg-body transition-colors hover:bg-surface-muted hover:text-fg"
                  >
                    {{ child.label }}
                  </NuxtLink>
                </li>
              </ul>
            </div>
          </div>

          <NuxtLink
            v-else
            :to="link.to"
            class="text-[15px] text-fg-body transition-colors hover:text-fg"
          >
            {{ link.label }}
          </NuxtLink>
        </template>
      </nav>

      <div class="hidden items-center gap-3 lg:flex">
        <IgThemeToggle />
        <IgButton :to="headerCta.to" size="sm">
          {{ headerCta.label }}
        </IgButton>
      </div>

      <div class="flex items-center gap-2 lg:hidden">
        <IgThemeToggle />
        <button
          type="button"
          class="flex size-10 items-center justify-center rounded-full border border-control text-fg"
          :aria-expanded="open"
          aria-controls="mobile-nav"
          :aria-label="open ? 'ปิดเมนู' : 'เปิดเมนู'"
          @click="open = !open"
        >
          <svg
            width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            stroke-width="1.8" stroke-linecap="round" aria-hidden="true"
          >
            <path v-if="!open" d="M4 7h16M4 12h16M4 17h16" />
            <path v-else d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
    </div>

    <div v-show="open" id="mobile-nav" class="border-t border-line bg-surface lg:hidden">
      <nav class="ig-container flex flex-col gap-1 py-4" aria-label="เมนูหลัก (มือถือ)">
        <template v-for="link in mainNav" :key="link.label">
          <template v-if="link.children">
            <p class="px-3 pt-3 pb-1 text-xs font-semibold tracking-wider text-fg-faint uppercase">
              {{ link.label }}
            </p>
            <NuxtLink
              v-for="child in link.children"
              :key="child.to"
              :to="child.to"
              class="rounded-xl px-3 py-2.5 text-fg-body hover:bg-surface-muted"
            >
              {{ child.label }}
            </NuxtLink>
          </template>
          <NuxtLink
            v-else
            :to="link.to"
            class="rounded-xl px-3 py-2.5 text-fg-body hover:bg-surface-muted"
          >
            {{ link.label }}
          </NuxtLink>
        </template>
        <IgButton :to="headerCta.to" size="lg" class="mt-3">
          {{ headerCta.label }}
        </IgButton>
      </nav>
    </div>
  </header>
</template>
