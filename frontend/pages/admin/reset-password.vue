<script setup lang="ts">
import { ref, computed } from 'vue'
import { ArrowLeft, ArrowUpRight, KeyRound, Eye, EyeOff, CheckCircle2, ShieldAlert } from 'lucide-vue-next'

definePageMeta({ layout: false })

useHead({ title: 'ตั้งรหัสผ่านใหม่ | IGENCO Admin Portal' })

const route = useRoute()
const token = computed(() => (typeof route.query.token === 'string' ? route.query.token.trim() : ''))

const newPassword = ref('')
const confirmPassword = ref('')
const showNew = ref(false)
const showConfirm = ref(false)
const loading = ref(false)
const error = ref('')
const successMessage = ref('')

const handleReset = async () => {
  if (loading.value) return
  error.value = ''
  successMessage.value = ''

  if (!token.value) {
    error.value = 'ไม่พบโทเคนสำหรับตั้งรหัสผ่านใหม่ กรุณาขอลิงก์ใหม่อีกครั้ง'
    return
  }
  if (newPassword.value.length < 12) {
    error.value = 'รหัสผ่านใหม่ต้องมีอย่างน้อย 12 ตัวอักษร'
    return
  }
  if (newPassword.value !== confirmPassword.value) {
    error.value = 'รหัสผ่านใหม่และยืนยันรหัสผ่านไม่ตรงกัน'
    return
  }

  loading.value = true
  try {
    const res = await $fetch<{ ok: boolean; message: string }>('/api/admin/reset-password', {
      method: 'POST',
      body: {
        token: token.value,
        newPassword: newPassword.value,
        confirmPassword: confirmPassword.value
      }
    })
    successMessage.value = res.message
    newPassword.value = ''
    confirmPassword.value = ''
  } catch (err: any) {
    error.value = err?.data?.statusMessage || err?.data?.message || err?.statusMessage || 'ตั้งรหัสผ่านใหม่ไม่สำเร็จ'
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
          <KeyRound class="w-5 h-5" />
        </div>
        <div>
          <h1 class="text-xl font-extrabold tracking-tight">ตั้งรหัสผ่านใหม่</h1>
          <p class="text-xs opacity-70">กำหนดรหัสผ่านใหม่สำหรับเข้าสู่ระบบ</p>
        </div>
      </div>

      <div
        v-if="!token && !successMessage"
        class="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-800 dark:text-amber-300 leading-relaxed"
      >
        ลิงก์ตั้งรหัสผ่านไม่สมบูรณ์หรือไม่พบโทเคน กรุณาไปที่หน้า
        <NuxtLink to="/admin/forgot-password" class="font-bold underline">ลืมรหัสผ่าน</NuxtLink>
        เพื่อขอลิงก์ใหม่อีกครั้ง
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
        class="rounded-2xl border border-[#00C864]/40 bg-[#00C864]/10 p-4 space-y-3 text-xs text-[#006B38] dark:text-[#6EE7B7]"
      >
        <div class="flex items-start gap-2.5 leading-relaxed">
          <CheckCircle2 class="w-4 h-4 shrink-0 mt-0.5" />
          <span>{{ successMessage }}</span>
        </div>
        <NuxtLink
          to="/admin/login"
          class="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#00C864] py-3 text-sm font-bold text-[#022C22] dark:bg-[#00FF88] dark:text-[#020806]"
        >
          <span>ไปหน้าเข้าสู่ระบบ</span>
          <ArrowUpRight class="w-4 h-4" />
        </NuxtLink>
      </div>

      <form v-if="token && !successMessage" class="space-y-4" @submit.prevent="handleReset">
        <div>
          <label class="block text-xs font-bold opacity-75 mb-1.5">รหัสผ่านใหม่ (อย่างน้อย 12 ตัวอักษร)</label>
          <div class="relative">
            <input
              v-model="newPassword"
              :type="showNew ? 'text' : 'password'"
              required
              minlength="12"
              autocomplete="new-password"
              placeholder="••••••••••••"
              class="w-full rounded-xl border border-current/15 bg-black/[0.02] dark:bg-black/40 px-4 py-3 pr-11 text-sm focus:border-[#00C864] focus:outline-none transition-all"
            >
            <button type="button" class="absolute right-3.5 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100 cursor-pointer" @click="showNew = !showNew">
              <EyeOff v-if="showNew" class="w-4 h-4" />
              <Eye v-else class="w-4 h-4" />
            </button>
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold opacity-75 mb-1.5">ยืนยันรหัสผ่านใหม่</label>
          <div class="relative">
            <input
              v-model="confirmPassword"
              :type="showConfirm ? 'text' : 'password'"
              required
              minlength="12"
              autocomplete="new-password"
              placeholder="••••••••••••"
              class="w-full rounded-xl border border-current/15 bg-black/[0.02] dark:bg-black/40 px-4 py-3 pr-11 text-sm focus:border-[#00C864] focus:outline-none transition-all"
            >
            <button type="button" class="absolute right-3.5 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100 cursor-pointer" @click="showConfirm = !showConfirm">
              <EyeOff v-if="showConfirm" class="w-4 h-4" />
              <Eye v-else class="w-4 h-4" />
            </button>
          </div>
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full rounded-xl bg-[#00C864] py-3.5 text-sm font-bold text-[#022C22] shadow-md hover:opacity-90 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 dark:bg-[#00FF88] dark:text-[#020806]"
        >
          <span>{{ loading ? 'กำลังบันทึก...' : 'บันทึกรหัสผ่านใหม่' }}</span>
          <ArrowUpRight class="w-4 h-4" />
        </button>
      </form>

      <div class="pt-4 border-t border-current/10 flex items-center justify-between text-xs opacity-80">
        <NuxtLink to="/admin/login" class="inline-flex items-center gap-1.5 hover:text-[#00C864] transition-colors font-semibold">
          <ArrowLeft class="w-3.5 h-3.5" />
          <span>กลับไปหน้าเข้าสู่ระบบ</span>
        </NuxtLink>
        <NuxtLink to="/admin/forgot-password" class="hover:text-[#00C864] transition-colors">
          ขอลิงก์ใหม่
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
