<script setup lang="ts">
import { footerLinks, site, ui } from '~/data/site'
import { igenCard } from '~/data/igen-card'

const { settings, categories } = useSiteData()
const year = new Date().getFullYear()
/** `tel:` keeps digits only (and a leading +), whatever the editor typed. */
const telHref = (url: string) => `tel:${url.replace(/^tel:/, '').replace(/[^0-9+]/g, '')}`
</script>

<template>
  <!-- footer พื้นเข้มคงที่ทั้งสองธีม -->
  <footer class="bg-surface-inverse text-on-inverse-muted">
    <div class="ig-container py-14">
      <div class="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.4fr]">
        <div>
          <IgLogo invert />
          <p class="mt-5 max-w-sm text-sm leading-relaxed">
            {{ settings?.companyName || site.legalName }}
            <template v-if="settings?.companyNameEn">
              <br>{{ settings.companyNameEn }}
            </template>
          </p>
          <p v-if="settings?.taxId" class="mt-3 text-xs">
            {{ ui.taxId }} {{ settings.taxId }}
          </p>
        </div>

        <div>
          <h2 class="text-[15px] font-bold text-on-inverse">
            {{ ui.footerProducts }}
          </h2>
          <ul class="mt-4 space-y-2.5">
            <li v-for="cat in categories" :key="cat.slug">
              <NuxtLink :to="`/products/category/${cat.slug}`" class="text-sm hover:text-on-inverse">
                {{ cat.name }}
              </NuxtLink>
            </li>
            <li>
              <NuxtLink :to="igenCard.externalPath!" class="text-sm hover:text-on-inverse">
                {{ igenCard.name }}
              </NuxtLink>
            </li>
          </ul>
        </div>

        <div>
          <h2 class="text-[15px] font-bold text-on-inverse">
            {{ ui.footerCompany }}
          </h2>
          <ul class="mt-4 space-y-2.5">
            <li v-for="link in footerLinks" :key="link.to">
              <NuxtLink :to="link.to" class="text-sm hover:text-on-inverse">
                {{ link.label }}
              </NuxtLink>
            </li>
          </ul>
        </div>

        <div>
          <h2 class="text-[15px] font-bold text-on-inverse">
            {{ ui.footerContact }}
          </h2>
          <ul class="mt-4 space-y-3.5 text-sm">
            <li v-if="settings?.address" class="flex items-start gap-3">
              <IgIcon name="pin" :size="18" class="mt-0.5 shrink-0" />
              <span class="leading-relaxed">{{ settings.address }}</span>
            </li>
            <li v-for="phone in settings?.phones ?? []" :key="phone.url" class="flex items-start gap-3">
              <IgIcon name="phone" :size="18" class="mt-0.5 shrink-0" />
              <a :href="telHref(phone.url || phone.label)" class="hover:text-on-inverse">{{ phone.label }}</a>
            </li>
            <li v-for="email in settings?.emails ?? []" :key="email.url" class="flex items-start gap-3">
              <IgIcon name="mail" :size="18" class="mt-0.5 shrink-0" />
              <a :href="email.url" class="hover:text-on-inverse">{{ email.label }}</a>
            </li>
          </ul>
        </div>
      </div>

      <div class="mt-12 border-t border-on-inverse-muted/20 pt-6">
        <p class="text-xs tracking-wide">
          © {{ year }} {{ settings?.companyNameEn || site.legalNameEn }} · {{ ui.rights }}
        </p>
      </div>
    </div>
  </footer>
</template>
