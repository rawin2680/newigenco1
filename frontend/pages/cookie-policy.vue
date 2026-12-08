<script setup lang="ts">
const { t } = useI18n()
import AppHeader from '~/components/AppHeader.vue'
import ContactFooter from '~/components/ContactFooter.vue'
import { Cookie, Settings, ArrowLeft, CheckCircle2 } from 'lucide-vue-next'

useHead({
  title: t('cookie.metaTitle'),
  meta: [
    { name: 'description', content: t('cookie.metaDesc') }
  ]
})
</script>

<template>
  <div class="min-h-screen  text-[#022C22] dark:text-[#F4FBF7] transition-colors selection:bg-[#00C864] selection:text-[#022C22]">
    <AppHeader />

    <main class="pt-28 pb-20 px-5 sm:px-10 lg:px-16 max-w-4xl mx-auto">
      <!-- Breadcrumb -->
      <div class="flex items-center gap-2 text-xs font-mono mb-8 opacity-70">
        <NuxtLink to="/" class="hover:text-[#00C864] dark:hover:text-[#00FF88] flex items-center gap-1">
          <ArrowLeft class="w-3.5 h-3.5" />
          <span>{{ $t('nav.home') }}</span>
        </NuxtLink>
        <span>/</span>
        <span>{{ $t('nav.pdpa') }}</span>
        <span>/</span>
        <span class="text-[#00C864] dark:text-[#00FF88] font-semibold">{{ $t('cookie.cookieShort') }}</span>
      </div>

      <!-- Header Banner -->
      <div class="spatial-glass rounded-3xl p-8 sm:p-12 border border-current/10 mb-10 relative overflow-hidden">
        <div class="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-[#00C864] dark:text-[#00FF88] mb-3 font-bold">
          <Cookie class="w-4 h-4" />
          <span>{{ $t('cookie.badge') }}</span>
        </div>
        <h1 class="font-display font-extrabold text-2xl sm:text-4xl leading-tight">
          {{ $t('cookie.title') }}
        </h1>
        <p class="text-sm sm:text-base opacity-75 mt-3 leading-relaxed">
          {{ $t('cookie.intro') }}
        </p>
      </div>

      <!-- Policy Content -->
      <div class="space-y-8 text-sm sm:text-base leading-relaxed opacity-90">
        
        <!-- Section 1 -->
        <section class="spatial-glass rounded-2xl p-6 sm:p-8 border border-current/10 space-y-3">
          <h2 class="text-lg sm:text-xl font-bold flex items-center gap-2 text-[#00C864] dark:text-[#00FF88]">
            <Cookie class="w-5 h-5 shrink-0" />
            <span>{{ $t('cookie.h1') }}</span>
          </h2>
          <p>
            {{ $t('cookie.p1') }}
          </p>
        </section>

        <!-- Section 2 -->
        <section class="spatial-glass rounded-2xl p-6 sm:p-8 border border-current/10 space-y-3">
          <h2 class="text-lg sm:text-xl font-bold flex items-center gap-2 text-[#00C864] dark:text-[#00FF88]">
            <Settings class="w-5 h-5 shrink-0" />
            <span>{{ $t('cookie.h2') }}</span>
          </h2>
          <div class="space-y-3 opacity-90">
            <div class="p-3.5 rounded-xl bg-current/5 border border-current/10">
              <div class="font-bold text-[#00C864] dark:text-[#00FF88] text-sm">{{ $t('cookie.c1') }}</div>
              <p class="text-xs sm:text-sm mt-1 opacity-80">{{ $t('cookie.c1d') }}</p>
            </div>
            <div class="p-3.5 rounded-xl bg-current/5 border border-current/10">
              <div class="font-bold text-[#00C864] dark:text-[#00FF88] text-sm">{{ $t('cookie.c2') }}</div>
              <p class="text-xs sm:text-sm mt-1 opacity-80">{{ $t('cookie.c2d') }}</p>
            </div>
          </div>
        </section>

        <!-- Section 3 -->
        <section class="spatial-glass rounded-2xl p-6 sm:p-8 border border-current/10 space-y-3">
          <h2 class="text-lg sm:text-xl font-bold text-[#00C864] dark:text-[#00FF88]">
            {{ $t('cookie.h3') }}
          </h2>
          <p>
            {{ $t('cookie.p3') }}
          </p>
          <div class="pt-2 text-xs font-mono opacity-80">
            {{ $t('cookie.contact') }}
          </div>
        </section>

      </div>
    </main>

    <ContactFooter />
  </div>
</template>
