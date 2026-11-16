<script setup lang="ts">
import { contact, footerLinks, site } from '~/data/site'

const year = new Date().getFullYear()
</script>

<template>
  <!-- footer พื้นเข้มคงที่ทั้งสองธีม — ล้อโครงของเว็บอ้างอิง -->
  <footer class="bg-surface-inverse text-on-inverse-muted">
    <div class="ig-container py-14">
      <div class="grid gap-10 lg:grid-cols-[1.6fr_1fr_1.4fr]">
        <div>
          <IgLogo invert />
          <p class="mt-5 max-w-sm text-sm leading-relaxed text-on-inverse-muted">
            {{ site.description }}
          </p>
        </div>

        <div>
          <h2 class="text-[15px] font-bold text-on-inverse">
            Quicklink
          </h2>
          <ul class="mt-4 space-y-2.5">
            <li v-for="link in footerLinks" :key="link.to">
              <NuxtLink :to="link.to" class="text-sm text-on-inverse-muted transition-colors hover:text-on-inverse">
                {{ link.label }}
              </NuxtLink>
            </li>
          </ul>
        </div>

        <div>
          <h2 class="text-[15px] font-bold text-on-inverse">
            Contact Info
          </h2>
          <ul class="mt-4 space-y-3.5">
            <li class="flex items-start gap-3">
              <IgIcon name="mail" :size="18" class="mt-0.5 shrink-0 text-on-inverse-muted" />
              <a
                :href="`mailto:${contact.email}`"
                class="text-sm text-on-inverse-muted transition-colors hover:text-on-inverse"
              >{{ contact.email }}</a>
            </li>
            <li v-if="contact.phone" class="flex items-start gap-3">
              <IgIcon name="phone" :size="18" class="mt-0.5 shrink-0 text-on-inverse-muted" />
              <a
                :href="`tel:${contact.phone.replace(/[^0-9+]/g, '')}`"
                class="text-sm text-on-inverse-muted transition-colors hover:text-on-inverse"
              >{{ contact.phone }}</a>
            </li>
            <li v-if="contact.address" class="flex items-start gap-3">
              <IgIcon name="pin" :size="18" class="mt-0.5 shrink-0 text-on-inverse-muted" />
              <span class="text-sm leading-relaxed text-on-inverse-muted">{{ contact.address }}</span>
            </li>
          </ul>
        </div>
      </div>

      <div class="mt-12 border-t border-white/10 pt-6">
        <p class="text-xs tracking-wide text-on-inverse-muted uppercase">
          © {{ year }} {{ site.legalNameEn }}. ALL RIGHTS RESERVED.
        </p>
      </div>
    </div>
  </footer>
</template>
