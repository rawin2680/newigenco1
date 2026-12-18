<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ArrowLeft, ArrowUpRight, Mail, CheckCircle2, ShieldAlert } from 'lucide-vue-next'

definePageMeta({ layout: false })

useHead({ title: 'ลืมรหัสผ่าน | IGENCO Admin Portal' })

const route = useRoute()
const email = ref('')
const loading = ref(false)
const error = ref('')
const successMessage = ref('')

onMounted(() => {
  if (typeof route.query.email === 'string' && route.query.email.trim()) {
    email.value = route.query.email.trim()
  }
})

const handleSubmit = async () => {
  if (loading.value) return
  error.value = ''
  successMessage.value = ''
  loading.value = true
  try {
    const res = await $fetch<{ ok: boolean; message: string }>('/api/admin/forgot-password', {
      method: 'POST',
      body: { email: email.value.trim() }
    })
    successMessage.value = res.message
  } catch (err: any) {
    error.value = err?.data?.statusMessage || err?.data?.message || err?.statusMessage || 'ส่งคำขอไม่สำเร็จ กรุณาลองอีกครั้ง'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center p-6 bg-[#F8FAF9] dark:bg-[#020806] text-[#022C22] dark:text-[#ECFDF5] font-sans">
    <div class="w-full max-w-md rounded-3xl border border-current/10 bg-white/95 dark:bg-[#061812]/90 shadow-xl p-8 space-y-6">
      <div class="flex items-center gap-3">
        <div class="w-11 h-11 rounded-2xl bg-[#00C864]/15 border border-[#00C864]/30 flex items-center justify-center text-[#008449] dark:text-[#00FF88]">
          <Mail class="w-5 h-5" />
        </div>
        <div>
          <h1 class="text-xl font-extrabold tracking-tight">ลืมรหัสผ่าน</h1>
          <p class="text-xs opacity-70">กรอกอีเมลของคุณเพื่อรับลิงก์ตั้งรหัสผ่านใหม่</p>
        </div>
      </div>

      <div
        v-if="error"
        class="rounded-2xl border border-red-500/30 bg-red-500/10 p-3.5 flex items-start gap-2.5 text-xs text-red-700 dark:text-red-300"
      >
        <ShieldAlert class="w-4 h-4 shrink-0 mt-0.5" />
        <span>{{ error }}</span>
      </div>

      <div
        v-if="successMessage"
        class="rounded-2xl border border-[#00C864]/40 bg-[#00C864]/10 p-4 flex items-start gap-2.5 text-xs text-[#006B38] dark:text-[#6EE7B7] leading-relaxed"
      >
        <CheckCircle2 class="w-4 h-4 shrink-0 mt-0.5" />
        <span>{{ successMessage }}</span>
      </div>

      <form class="space-y-4" @submit.prevent="handleSubmit">
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider opacity-70 mb-1.5">อีเมลบัญชีของคุณ</label>
          <input
            v-model="email"
            type="email"
            required
            autocomplete="email"
            placeholder="name@igenco.co.th"
            class="w-full rounded-xl border border-current/15 bg-black/[0.02] dark:bg-black/40 px-4 py-3 text-sm focus:border-[#00C864] focus:outline-none transition-all"
          >
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full rounded-xl bg-[#00C864] py-3.5 text-sm font-bold text-[#022C22] shadow-md hover:opacity-90 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 dark:bg-[#00FF88] dark:text-[#020806]"
        >
          <span>{{ loading ? 'กำลังส่งอีเมล...' : 'ส่งลิงก์ตั้งรหัสผ่านใหม่' }}</span>
          <ArrowUpRight class="w-4 h-4" />
        </button>
      </form>

      <div class="pt-4 border-t border-current/10 flex items-center justify-between text-xs opacity-80">
        <NuxtLink to="/admin/login" class="inline-flex items-center gap-1.5 hover:text-[#00C864] transition-colors font-semibold">
          <ArrowLeft class="w-3.5 h-3.5" />
          <span>กลับไปหน้าเข้าสู่ระบบ</span>
        </NuxtLink>
        <NuxtLink to="/" class="hover:text-[#00C864] transition-colors">
          หน้าหลักเว็บไซต์
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
