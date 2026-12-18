<script setup lang="ts">
import { Youtube, Facebook, Save } from 'lucide-vue-next'
import { isValidSocialUrl } from '~/shared/contactPage'

// การ์ดใส่ลิงก์ YouTube / Facebook บนหน้า "ภาพรวม" ของแอดมิน
// ค่าเดียวกับในหน้าแก้ไข "ติดต่อเรา" (เก็บในข้อมูลหน้าติดต่อเรา) ปุ่มจะขึ้นที่แถบเมนูบนและส่วนท้ายเว็บ
const { showToast } = useTheme()
const loading = ref(true)
const saving = ref(false)
const error = ref('')
const youtubeUrl = ref('')
const facebookUrl = ref('')
const saved = ref({ youtubeUrl: '', facebookUrl: '' })
let current: Record<string, unknown> = {}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const res = await $fetch<{ data?: Record<string, unknown> }>('/api/admin/contact-page')
    current = { ...(res?.data ?? {}) }
    youtubeUrl.value = typeof current.youtubeUrl === 'string' ? current.youtubeUrl : ''
    facebookUrl.value = typeof current.facebookUrl === 'string' ? current.facebookUrl : ''
    saved.value = { youtubeUrl: youtubeUrl.value, facebookUrl: facebookUrl.value }
  } catch (err: any) {
    error.value = err?.data?.statusMessage || 'โหลดลิงก์โซเชียลไม่สำเร็จ'
  } finally {
    loading.value = false
  }
}
onMounted(load)

const dirty = computed(() => youtubeUrl.value.trim() !== saved.value.youtubeUrl || facebookUrl.value.trim() !== saved.value.facebookUrl)
const problem = computed(() => {
  if (youtubeUrl.value.trim() && !isValidSocialUrl('youtubeUrl', youtubeUrl.value)) return 'ลิงก์ YouTube ต้องขึ้นต้นด้วย https:// และเป็นเว็บของ YouTube (youtube.com หรือ youtu.be)'
  if (facebookUrl.value.trim() && !isValidSocialUrl('facebookUrl', facebookUrl.value)) return 'ลิงก์ Facebook ต้องขึ้นต้นด้วย https:// และเป็นเว็บของ Facebook (facebook.com)'
  return ''
})

async function save() {
  if (saving.value || loading.value || problem.value || !dirty.value) return
  saving.value = true
  error.value = ''
  try {
    // ส่งข้อมูลหน้าติดต่อเดิมกลับไปทั้งชุด เปลี่ยนเฉพาะสองช่องนี้ ช่องอื่นไม่ถูกแตะ
    const latest = await $fetch<{ data?: Record<string, unknown> }>('/api/admin/contact-page')
    const next = { ...(latest?.data ?? current), youtubeUrl: youtubeUrl.value.trim(), facebookUrl: facebookUrl.value.trim() }
    await $fetch('/api/admin/contact-page', { method: 'PUT', body: { data: next } })
    current = next
    saved.value = { youtubeUrl: next.youtubeUrl, facebookUrl: next.facebookUrl }
    showToast('บันทึกลิงก์โซเชียลแล้ว ปุ่มจะขึ้นบนเว็บภายใน 1 นาที')
  } catch (err: any) {
    error.value = err?.data?.statusMessage || 'บันทึกไม่สำเร็จ'
  } finally {
    saving.value = false
  }
}

const field = 'w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-black/50 border border-current/15 text-sm font-mono focus:outline-none focus:border-[#00A854]'
</script>

<template>
  <section class="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-white/10 dark:bg-[#061811]" aria-labelledby="social-links-title">
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 id="social-links-title" class="text-sm font-extrabold">ลิงก์ YouTube และ Facebook ของเว็บ</h2>
        <p class="mt-0.5 text-xs opacity-70">ใส่ลิงก์แล้วไอคอนจะขึ้นที่แถบเมนูบนและส่วนท้ายเว็บทุกหน้า ถ้าเว้นว่างจะไม่แสดงปุ่มนั้น</p>
      </div>
      <button type="button" class="inline-flex items-center gap-1.5 rounded-xl bg-[#00C864] px-4 py-2 text-xs font-bold text-[#022C22] hover:bg-[#00b359] disabled:opacity-40 cursor-pointer" :disabled="loading || saving || !dirty || !!problem" @click="save">
        <Save class="size-3.5" />{{ saving ? 'กำลังบันทึก...' : 'บันทึกลิงก์' }}
      </button>
    </div>
    <div class="mt-4 grid gap-3 md:grid-cols-2">
      <label class="block text-xs font-bold"><span class="mb-1 flex items-center gap-1.5"><Youtube class="size-4 text-red-600" />ลิงก์ช่อง YouTube</span>
        <input v-model="youtubeUrl" :class="field" :disabled="loading" placeholder="https://www.youtube.com/@ชื่อช่อง" maxlength="500" inputmode="url">
      </label>
      <label class="block text-xs font-bold"><span class="mb-1 flex items-center gap-1.5"><Facebook class="size-4 text-blue-600" />ลิงก์เพจ Facebook</span>
        <input v-model="facebookUrl" :class="field" :disabled="loading" placeholder="https://www.facebook.com/ชื่อเพจ" maxlength="500" inputmode="url">
      </label>
    </div>
    <p v-if="problem" role="alert" class="mt-2 text-xs text-red-600 dark:text-red-400">{{ problem }}</p>
    <p v-else-if="error" role="alert" class="mt-2 text-xs text-red-600 dark:text-red-400">{{ error }}</p>
  </section>
</template>
