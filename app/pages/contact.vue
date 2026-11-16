<script setup lang="ts">
import { contactPage as c } from '~/data/contact'
import { contact } from '~/data/site'
import { igenCard } from '~/data/igen-card'

const { public: pub } = useRuntimeConfig()

useSeoMeta({
  title: c.seoTitle,
  description: c.seoDescription,
  ogUrl: `${pub.siteUrl}/contact`,
  ogImage: `${pub.siteUrl}/og-image.png`,
  robots: 'noindex, follow',
})

interface FormState {
  name: string
  org: string
  email: string
  phone: string
  message: string
  /** slug ของผลิตภัณฑ์ที่สนใจ ('' = ไม่ระบุ) */
  product: string
  /** honeypot — bot มักกรอก ส่วนคนไม่เห็นช่องนี้ */
  website: string
}

// ข้อมูลติดต่อมาจาก CMS (site-setting) — ค่าใน data/site เป็น fallback ตอน CMS ล่ม
const { settings, productList } = useSiteData()
const email = computed(() => settings.value?.emails[0]?.label || contact.email)
const phones = computed(() => settings.value?.phones ?? [])
const productOptions = computed(() => [
  igenCard,
  ...(productList.value?.products ?? []),
].map(p => ({ value: p.slug, label: p.altName ? `${p.name} (${p.altName})` : p.name })))

const route = useRoute()
const form = reactive<FormState>({
  name: '', org: '', email: '', phone: '', message: '', website: '',
  product: typeof route.query.product === 'string' ? route.query.product : '',
})

type Status = 'idle' | 'sending' | 'ok' | 'error' | 'unavailable'
const status = ref<Status>('idle')
const errors = reactive<Record<string, string>>({})

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function validate(): boolean {
  for (const k of Object.keys(errors)) delete errors[k]
  if (form.name.trim().length < 2) errors.name = c.errors.name
  if (form.org.trim().length < 2) errors.org = c.errors.org
  if (!EMAIL_RE.test(form.email.trim())) errors.email = c.errors.email
  if (form.message.trim().length < 10) errors.message = c.errors.messageShort
  if (form.message.length > 4000) errors.message = c.errors.messageLong
  return Object.keys(errors).length === 0
}

/** ทางออกสำรองเมื่อ deploy แบบ static ที่ไม่มี API */
const mailtoHref = computed(() => {
  const subject = `${c.mailto.subjectPrefix} ${form.org || c.mailto.orgFallback}`
  const body = [
    `${c.mailto.name}: ${form.name}`,
    `${c.mailto.org}: ${form.org}`,
    `${c.mailto.email}: ${form.email}`,
    `${c.mailto.phone}: ${form.phone || '-'}`,
    `${c.form.product}: ${productOptions.value.find(o => o.value === form.product)?.label ?? '-'}`,
    '',
    form.message,
  ].join('\n')
  return `mailto:${email.value}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
})

async function submit() {
  if (status.value === 'sending' || !validate()) return
  status.value = 'sending'
  try {
    await $fetch('/api/contact', { method: 'POST', body: { ...form } })
    status.value = 'ok'
  }
  catch (e: unknown) {
    // 404/405 = deploy โหมด static ไม่มี API endpoint → ชี้ไปทาง mailto แทน
    const code = (e as { statusCode?: number })?.statusCode
    status.value = code === 404 || code === 405 ? 'unavailable' : 'error'
  }
}

const inputClass
  = 'mt-2 w-full rounded-xl border border-control bg-surface px-4 py-3 text-sm text-fg placeholder:text-fg-faint focus:border-accent-fg focus:ring-1 focus:ring-accent-fg focus:outline-none'
</script>

<template>
  <div>
    <IgSection tone="soft" grid class="pt-14 lg:pt-20">
      <div class="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <div>
          <IgSectionHeading
            as="h1"
            align="left"
            eyebrow-style="chip"
            :eyebrow="c.eyebrow"
            :title="c.title"
            :lead="c.lead"
          />

          <ul class="mt-9 space-y-5">
            <li v-for="p in c.points" :key="p.title" class="flex gap-3">
              <span class="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-accent-solid text-accent-on">
                <IgIcon name="check" :size="13" />
              </span>
              <div>
                <p class="text-sm font-bold text-fg">
                  {{ p.title }}
                </p>
                <p class="mt-1 text-sm text-fg-subtle">
                  {{ p.description }}
                </p>
              </div>
            </li>
          </ul>

          <div class="mt-10 border-t border-line pt-6">
            <p class="text-[11px] font-semibold tracking-[0.14em] text-fg-faint uppercase">
              {{ c.directLabel }}
            </p>
            <ul class="mt-4 space-y-3">
              <li>
                <a :href="`mailto:${email}`" class="group inline-flex items-center gap-4">
                  <span class="inline-flex size-16 shrink-0 items-center justify-center rounded-full bg-accent-tint text-accent-fg transition-transform duration-300 motion-safe:group-hover:scale-110">
                    <IgIcon name="mail" :size="24" />
                  </span>
                  <span class="text-base font-medium text-accent-fg group-hover:underline">{{ email }}</span>
                </a>
              </li>
              <li v-for="phone in phones" :key="phone.url">
                <a :href="`tel:${(phone.url || phone.label).replace(/^tel:/, '').replace(/[^\d+]/g, '')}`" class="group inline-flex items-center gap-4">
                  <span class="inline-flex size-16 shrink-0 items-center justify-center rounded-full bg-accent-tint text-accent-fg transition-transform duration-300 motion-safe:group-hover:scale-110">
                    <IgIcon name="phone" :size="24" />
                  </span>
                  <span class="text-sm text-fg-muted group-hover:underline">{{ phone.label }}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div class="ig-card p-6 lg:p-8">
          <form novalidate @submit.prevent="submit">
            <div class="grid gap-5 sm:grid-cols-2">
              <div>
                <label for="f-name" class="block text-sm font-medium text-fg-body">
                  {{ c.form.name }} <span class="text-alert-fg">*</span>
                </label>
                <input
                  id="f-name" v-model="form.name" type="text" autocomplete="name" required
                  :aria-invalid="!!errors.name" :aria-describedby="errors.name ? 'e-name' : undefined"
                  :class="inputClass"
                >
                <p v-if="errors.name" id="e-name" class="mt-1.5 text-xs text-alert-fg">
                  {{ errors.name }}
                </p>
              </div>

              <div>
                <label for="f-org" class="block text-sm font-medium text-fg-body">
                  {{ c.form.org }} <span class="text-alert-fg">*</span>
                </label>
                <input
                  id="f-org" v-model="form.org" type="text" autocomplete="organization" required
                  :aria-invalid="!!errors.org" :aria-describedby="errors.org ? 'e-org' : undefined"
                  :class="inputClass"
                >
                <p v-if="errors.org" id="e-org" class="mt-1.5 text-xs text-alert-fg">
                  {{ errors.org }}
                </p>
              </div>

              <div>
                <label for="f-email" class="block text-sm font-medium text-fg-body">
                  {{ c.form.email }} <span class="text-alert-fg">*</span>
                </label>
                <input
                  id="f-email" v-model="form.email" type="email" autocomplete="email" inputmode="email" required
                  :aria-invalid="!!errors.email" :aria-describedby="errors.email ? 'e-email' : undefined"
                  :class="inputClass"
                >
                <p v-if="errors.email" id="e-email" class="mt-1.5 text-xs text-alert-fg">
                  {{ errors.email }}
                </p>
              </div>

              <div>
                <label for="f-phone" class="block text-sm font-medium text-fg-body">
                  {{ c.form.phone }} <span class="text-fg-faint">{{ c.form.optional }}</span>
                </label>
                <input
                  id="f-phone" v-model="form.phone" type="tel" autocomplete="tel" inputmode="tel"
                  :class="inputClass"
                >
              </div>

              <div class="sm:col-span-2">
                <label for="f-product" class="block text-sm font-medium text-fg-body">
                  {{ c.form.product }} <span class="text-fg-faint">{{ c.form.optional }}</span>
                </label>
                <select id="f-product" v-model="form.product" :class="inputClass">
                  <option value="">
                    {{ c.form.productNone }}
                  </option>
                  <option v-for="o in productOptions" :key="o.value" :value="o.value">
                    {{ o.label }}
                  </option>
                </select>
              </div>

              <div class="sm:col-span-2">
                <label for="f-message" class="block text-sm font-medium text-fg-body">
                  {{ c.form.message }} <span class="text-alert-fg">*</span>
                </label>
                <textarea
                  id="f-message" v-model="form.message" rows="5" required maxlength="4000"
                  :placeholder="c.form.messagePlaceholder"
                  :aria-invalid="!!errors.message" :aria-describedby="errors.message ? 'e-message' : undefined"
                  :class="[inputClass, 'resize-y leading-relaxed']"
                />
                <p v-if="errors.message" id="e-message" class="mt-1.5 text-xs text-alert-fg">
                  {{ errors.message }}
                </p>
              </div>
            </div>

            <div class="absolute -left-[9999px]" aria-hidden="true">
              <label for="f-website">{{ c.form.honeypot }}</label>
              <input id="f-website" v-model="form.website" type="text" tabindex="-1" autocomplete="off">
            </div>

            <p class="mt-6 text-xs leading-relaxed text-fg-faint">
              {{ c.form.privacyNote }}
            </p>

            <div class="mt-5 flex flex-wrap items-center gap-4">
              <IgButton type="submit" size="lg" :disabled="status === 'sending'">
                {{ status === 'sending' ? c.form.sending : c.form.submit }}
              </IgButton>

              <p v-if="status === 'ok'" role="status" class="flex items-center gap-2 text-sm text-accent-fg">
                <IgIcon name="check" :size="16" />
                {{ c.status.ok }}
              </p>
              <p v-else-if="status === 'error'" role="alert" class="flex items-center gap-2 text-sm text-alert-fg">
                <IgIcon name="alert" :size="16" />
                {{ c.status.error }} <a :href="mailtoHref" class="underline">{{ c.status.errorLink }}</a>
              </p>
              <p v-else-if="status === 'unavailable'" role="alert" class="flex items-center gap-2 text-sm text-fg-muted">
                <IgIcon name="alert" :size="16" />
                <a :href="mailtoHref" class="underline">{{ c.status.unavailableLink }}</a> {{ c.status.unavailable }}
              </p>
            </div>
          </form>
        </div>
      </div>
    </IgSection>
  </div>
</template>
