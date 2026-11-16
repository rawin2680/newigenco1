<script setup lang="ts">
import { contact, site } from '~/data/site'

const { public: pub } = useRuntimeConfig()

useSeoMeta({
  title: 'Contact — นัดปรึกษาผู้เชี่ยวชาญ',
  description: `ปรึกษาทีม ${site.name} เรื่องการนำเอกสารของหน่วยงานเข้าสู่ระบบคลังความรู้ภายใน`,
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
  /** honeypot — bot มักกรอก ส่วนคนไม่เห็นช่องนี้ */
  website: string
}

const form = reactive<FormState>({ name: '', org: '', email: '', phone: '', message: '', website: '' })

type Status = 'idle' | 'sending' | 'ok' | 'error' | 'unavailable'
const status = ref<Status>('idle')
const errors = reactive<Record<string, string>>({})

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function validate(): boolean {
  for (const k of Object.keys(errors)) delete errors[k]
  if (form.name.trim().length < 2) errors.name = 'กรุณากรอกชื่อ-นามสกุล'
  if (form.org.trim().length < 2) errors.org = 'กรุณากรอกชื่อหน่วยงาน'
  if (!EMAIL_RE.test(form.email.trim())) errors.email = 'รูปแบบอีเมลไม่ถูกต้อง'
  if (form.message.trim().length < 10) errors.message = 'กรุณาอธิบายความต้องการอย่างน้อย 10 ตัวอักษร'
  if (form.message.length > 4000) errors.message = 'ข้อความยาวเกินไป (สูงสุด 4,000 ตัวอักษร)'
  return Object.keys(errors).length === 0
}

/** ทางออกสำรองเมื่อ deploy แบบ static ที่ไม่มี API */
const mailtoHref = computed(() => {
  const subject = `[IGEN Platform AI] ติดต่อจาก ${form.org || 'หน่วยงาน'}`
  const body = [
    `ชื่อ: ${form.name}`,
    `หน่วยงาน: ${form.org}`,
    `อีเมล: ${form.email}`,
    `โทรศัพท์: ${form.phone || '-'}`,
    '',
    form.message,
  ].join('\n')
  return `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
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
  = 'mt-2 w-full rounded-xl border border-control bg-surface px-4 py-3 text-sm text-fg placeholder:text-fg-faint focus:border-lime-600 focus:outline-none'
</script>

<template>
  <div>
    <IgSection tone="soft" grid class="pt-14 lg:pt-20">
      <div class="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <div>
          <IgSectionHeading
            as="h1"
            align="left"
            eyebrow="Contact"
            title="คุยกับทีมที่สร้างระบบนี้"
            lead="เราเริ่มจากดูเอกสารจริงของหน่วยงานคุณก่อน แล้วประเมินร่วมกันว่าคุ้มที่จะทำต่อไหม"
          />

          <ul class="mt-9 space-y-5">
            <li v-for="p in [
              { t: 'เอกสารตัวอย่างไม่ต้องออกจากหน่วยงาน', d: 'ประเมินบนเครื่องของคุณได้ หรือใช้เอกสารที่ปกปิดข้อมูลแล้ว' },
              { t: 'ตอบตรงว่าเคสไหนเรายังทำไม่ได้', d: 'ถ้าเอกสารของคุณไม่เหมาะกับระบบ เราจะบอกตั้งแต่รอบแรก' },
            ]" :key="p.t" class="flex gap-3">
              <span class="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-accent-solid text-accent-on">
                <IgIcon name="check" :size="13" />
              </span>
              <div>
                <p class="text-sm font-bold text-fg">
                  {{ p.t }}
                </p>
                <p class="mt-1 text-sm text-fg-subtle">
                  {{ p.d }}
                </p>
              </div>
            </li>
          </ul>

          <div class="mt-10 border-t border-line pt-6">
            <p class="text-[11px] font-semibold tracking-[0.14em] text-fg-faint uppercase">
              ติดต่อโดยตรง
            </p>
            <a
              :href="`mailto:${contact.email}`"
              class="mt-3 inline-block text-base font-medium text-accent-fg hover:underline"
            >{{ contact.email }}</a>
            <p v-if="contact.phone" class="mt-1 text-sm text-fg-muted">
              {{ contact.phone }}
            </p>
          </div>
        </div>

        <div class="ig-card p-6 lg:p-8">
          <form novalidate @submit.prevent="submit">
            <div class="grid gap-5 sm:grid-cols-2">
              <div>
                <label for="f-name" class="block text-sm font-medium text-fg-body">
                  ชื่อ-นามสกุล <span class="text-alert-fg">*</span>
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
                  หน่วยงาน/บริษัท <span class="text-alert-fg">*</span>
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
                  อีเมล <span class="text-alert-fg">*</span>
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
                  โทรศัพท์ <span class="text-fg-faint">(ไม่บังคับ)</span>
                </label>
                <input
                  id="f-phone" v-model="form.phone" type="tel" autocomplete="tel" inputmode="tel"
                  :class="inputClass"
                >
              </div>

              <div class="sm:col-span-2">
                <label for="f-message" class="block text-sm font-medium text-fg-body">
                  สิ่งที่อยากให้ช่วย <span class="text-alert-fg">*</span>
                </label>
                <textarea
                  id="f-message" v-model="form.message" rows="5" required maxlength="4000"
                  placeholder="เช่น มีเอกสารสแกนย้อนหลังประมาณกี่ฉบับ อยากค้นอะไรได้ และมีข้อจำกัดด้านเครือข่ายอย่างไร"
                  :aria-invalid="!!errors.message" :aria-describedby="errors.message ? 'e-message' : undefined"
                  :class="[inputClass, 'resize-y leading-relaxed']"
                />
                <p v-if="errors.message" id="e-message" class="mt-1.5 text-xs text-alert-fg">
                  {{ errors.message }}
                </p>
              </div>
            </div>

            <div class="absolute -left-[9999px]" aria-hidden="true">
              <label for="f-website">อย่ากรอกช่องนี้</label>
              <input id="f-website" v-model="form.website" type="text" tabindex="-1" autocomplete="off">
            </div>

            <p class="mt-6 text-xs leading-relaxed text-fg-faint">
              ข้อมูลที่กรอกใช้เพื่อติดต่อกลับเท่านั้น เราไม่ส่งต่อให้บุคคลภายนอก และลบเมื่อไม่จำเป็นต้องใช้แล้ว ตามหลัก PDPA
            </p>

            <div class="mt-5 flex flex-wrap items-center gap-4">
              <IgButton type="submit" size="lg" :disabled="status === 'sending'">
                {{ status === 'sending' ? 'กำลังส่ง…' : 'ส่งข้อความ' }}
              </IgButton>

              <p v-if="status === 'ok'" role="status" class="flex items-center gap-2 text-sm text-accent-fg">
                <IgIcon name="check" :size="16" />
                ส่งเรียบร้อย เราจะติดต่อกลับภายใน 2 วันทำการ
              </p>
              <p v-else-if="status === 'error'" role="alert" class="flex items-center gap-2 text-sm text-alert-fg">
                <IgIcon name="alert" :size="16" />
                ส่งไม่สำเร็จ <a :href="mailtoHref" class="underline">ส่งทางอีเมลแทน</a>
              </p>
              <p v-else-if="status === 'unavailable'" role="alert" class="flex items-center gap-2 text-sm text-fg-muted">
                <IgIcon name="alert" :size="16" />
                <a :href="mailtoHref" class="underline">คลิกเพื่อส่งทางอีเมล</a> — ระบบฟอร์มยังไม่เปิดบนเซิร์ฟเวอร์นี้
              </p>
            </div>
          </form>
        </div>
      </div>
    </IgSection>
  </div>
</template>
