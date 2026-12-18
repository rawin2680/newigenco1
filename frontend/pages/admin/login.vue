<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  ArrowLeft, ArrowUpRight, Contrast, Eye, EyeOff, Lock, ShieldCheck, Activity, Award, X, UserCheck
} from 'lucide-vue-next'
import {
  readRecentAdminAccounts,
  rememberAdminAccount,
  removeRecentAdminAccount,
  readRememberedAdminEmail,
  saveRememberedAdminEmail,
  type RecentAdminAccount
} from '~/composables/useRecentAdminAccounts'

definePageMeta({ layout: false })

useHead({ title: 'เข้าสู่ระบบผู้ดูแลระบบ | IGENCO Admin Console' })

const route = useRoute()
const router = useRouter()
const { toggleTheme } = useTheme()

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const rememberEmail = ref(true)
const loading = ref(false)
const error = ref('')
const recentAccounts = ref<RecentAdminAccount[]>([])
const passwordInput = ref<HTMLInputElement | null>(null)

const isSwitchMode = computed(() => route.query.switch === '1')
const isExpired = computed(() => route.query.expired === '1')

const redirectTarget = computed(() => {
  const raw = typeof route.query.redirect === 'string' ? route.query.redirect : ''
  return raw.startsWith('/admin') && !raw.startsWith('/admin/login') ? raw : '/admin'
})

const selectRecentAccount = (acc: RecentAdminAccount) => {
  email.value = acc.email
  password.value = ''
  error.value = ''
  passwordInput.value?.focus()
}

const deleteRecentAccount = (targetEmail: string) => {
  recentAccounts.value = removeRecentAdminAccount(targetEmail)
}

const handleLogin = async () => {
  error.value = ''
  loading.value = true
  try {
    const res = await $fetch<{ user: any }>('/api/admin/login', {
      method: 'POST',
      body: { email: email.value.trim(), password: password.value }
    })
    rememberAdminAccount(res.user)
    saveRememberedAdminEmail(email.value.trim(), rememberEmail.value)
    await router.replace(redirectTarget.value)
  } catch (err: any) {
    error.value = err?.data?.statusMessage || err?.statusMessage || 'อีเมลหรือรหัสผ่านไม่ถูกต้อง'
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  recentAccounts.value = readRecentAdminAccounts()
  const prefill = typeof route.query.email === 'string' ? route.query.email.trim() : ''
  const remembered = readRememberedAdminEmail()
  email.value = prefill || remembered || ''

  if (!isSwitchMode.value) {
    try {
      const res = await $fetch<{ user: any }>('/api/admin/me')
      if (res?.user) {
        rememberAdminAccount(res.user)
        await router.replace(redirectTarget.value)
        return
      }
    } catch {
      // Not logged in — stay on login page
    }
  }
})
</script>

<template>
  <div class="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F8FAF9] dark:bg-[#020806] text-[#022C22] dark:text-[#ECFDF5] font-sans">
    <!-- Left Brand & Security Showcase -->
    <aside class="relative hidden lg:flex lg:col-span-5 flex-col justify-between overflow-hidden bg-gradient-to-br from-[#022C22] via-[#032119] to-[#041510] p-10 xl:p-14 text-white">
      <div class="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#00C864]/20 blur-3xl" />
      <div class="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-[#00FF88]/15 blur-3xl" />

      <div class="relative z-10 flex items-center gap-3">
        <div class="grid size-10 place-items-center rounded-xl bg-[#00C864]/20 border border-[#00FF88]/30 text-[#00FF88]">
          <Lock class="w-5 h-5" />
        </div>
        <div>
          <div class="font-mono text-xs font-bold tracking-widest text-[#00FF88]">IGENCO // ADMIN CONSOLE</div>
          <div class="text-xs text-white/65">บริษัท ไอเจนโก้ จำกัด</div>
        </div>
      </div>

      <div class="relative z-10 space-y-6">
        <div class="inline-flex items-center gap-2 rounded-full border border-[#00FF88]/25 bg-[#00C864]/10 px-3.5 py-1 text-xs font-mono text-[#00FF88]">
          <span>ENTERPRISE DIGITAL PLATFORM</span>
        </div>
        <h1 class="font-display text-3xl xl:text-4xl font-extrabold leading-tight tracking-tight">
          ระบบบริหารจัดการองค์กรยุคใหม่
        </h1>
        <p class="text-sm text-white/75 leading-relaxed max-w-md">
          จัดการเนื้อหาเว็บไซต์ สินค้าและบริการ ข่าวสาร ข้อความติดต่อลูกค้า และตรวจสอบประวัติการใช้งานได้อย่างปลอดภัยในที่เดียว
        </p>

        <div class="grid grid-cols-1 gap-3 pt-2 max-w-sm">
          <div class="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-md">
            <ShieldCheck class="w-5 h-5 text-[#00FF88] shrink-0" />
            <div>
              <div class="text-xs font-bold">Role-Based Access</div>
              <div class="text-[11px] text-white/65">ควบคุมสิทธิ์ผู้ดูแลระบบแยกตามบทบาท</div>
            </div>
          </div>
          <div class="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-md">
            <Activity class="w-5 h-5 text-[#00FF88] shrink-0" />
            <div>
              <div class="text-xs font-bold">Activity Audit Log</div>
              <div class="text-[11px] text-white/65">บันทึกประวัติการแก้ไขและเข้าสู่ระบบทุกครั้ง</div>
            </div>
          </div>
          <div class="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-md">
            <Award class="w-5 h-5 text-[#00FF88] shrink-0" />
            <div>
              <div class="text-xs font-bold">ISO/IEC 29110 Standard</div>
              <div class="text-[11px] text-white/65">มาตรฐานกระบวนการพัฒนาซอฟต์แวร์</div>
            </div>
          </div>
        </div>
      </div>

      <div class="relative z-10 text-xs text-white/50 font-mono">
        © {{ new Date().getFullYear() }} IGENCO Co., Ltd. All rights reserved.
      </div>
    </aside>

    <!-- Right Login Card -->
    <main class="lg:col-span-7 flex items-center justify-center p-5 sm:p-10">
      <div class="w-full max-w-md rounded-3xl bg-white dark:bg-[#061811] border border-current/10 shadow-xl p-6 sm:p-9 space-y-6">
        <div class="space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="inline-flex items-center gap-1.5 rounded-full bg-[#00C864]/15 px-3 py-1 text-[11px] font-mono font-bold text-[#008449] dark:text-[#00FF88]">
              <Lock class="w-3 h-3" />
              {{ isSwitchMode ? 'SWITCH ACCOUNT' : 'ADMIN PORTAL' }}
            </span>
            <button
              type="button"
              class="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold opacity-70 hover:opacity-100 hover:bg-current/5 transition-all cursor-pointer"
              @click="toggleTheme"
            >
              <Contrast class="w-3.5 h-3.5" />
              <span>สลับโหมดสี</span>
            </button>
          </div>
          <h2 class="font-display text-2xl font-extrabold tracking-tight">
            {{ isSwitchMode ? 'สลับบัญชีผู้ดูแลระบบ' : 'เข้าสู่ระบบผู้ดูแลระบบ' }}
          </h2>
          <p class="text-xs opacity-75">
            เข้าสู่ระบบด้วยอีเมลผู้ดูแลระบบ หรือ Google Account ที่ได้รับสิทธิ์
          </p>
        </div>

        <div
          v-if="isExpired"
          class="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs font-semibold text-amber-800 dark:text-amber-300"
          role="alert"
        >
          เซสชันหมดอายุแล้ว กรุณาเข้าสู่ระบบใหม่อีกครั้ง
        </div>

        <!-- Quick Switch Recent Accounts -->
        <div v-if="recentAccounts.length > 0" class="space-y-2">
          <div class="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider opacity-65">
            <UserCheck class="w-3.5 h-3.5 text-[#00C864]" />
            <span>บัญชีที่เข้าใช้งานล่าสุด</span>
          </div>
          <div class="flex flex-wrap gap-2">
            <div
              v-for="acc in recentAccounts"
              :key="acc.email"
              class="group inline-flex items-center gap-2 rounded-full border pl-1.5 pr-2 py-1 text-xs transition-all cursor-pointer"
              :class="email === acc.email
                ? 'border-[#00C864] bg-[#00C864]/15 font-bold text-[#022C22] dark:text-[#00FF88]'
                : 'border-current/15 bg-black/[0.02] dark:bg-white/[0.04] hover:border-[#00C864]/50'"
              @click="selectRecentAccount(acc)"
            >
              <span class="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-[#00C864]/20 text-[11px] font-bold text-[#008449] dark:text-[#00FF88]">
                <img v-if="acc.avatarUrl" :src="acc.avatarUrl" alt="" class="size-full object-cover">
                <template v-else>{{ (acc.name || acc.email).charAt(0).toUpperCase() }}</template>
              </span>
              <span class="max-w-[140px] truncate">{{ acc.name }}</span>
              <button
                type="button"
                title="ลบบัญชีนี้ออกจากรายการ"
                class="rounded-full p-0.5 opacity-45 hover:opacity-100 hover:bg-black/10 dark:hover:bg-white/10"
                @click.stop="deleteRecentAccount(acc.email)"
              >
                <X class="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>

        <form class="space-y-4" @submit.prevent="handleLogin">
          <div
            v-if="error"
            class="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-center text-xs font-semibold text-red-700 dark:text-red-300"
            role="alert"
          >
            {{ error }}
          </div>

          <div>
            <label class="mb-1.5 block text-xs font-bold opacity-80">อีเมลผู้ดูแลระบบ</label>
            <input
              v-model="email"
              type="email"
              required
              autocomplete="email"
              placeholder="admin@igenco.co.th"
              class="w-full rounded-xl border border-current/15 bg-black/[0.02] dark:bg-black/40 px-4 py-3 text-sm focus:border-[#00C864] focus:outline-none transition-all"
            >
          </div>

          <div>
            <label class="mb-1.5 block text-xs font-bold opacity-80">รหัสผ่าน</label>
            <div class="relative">
              <input
                ref="passwordInput"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                required
                autocomplete="current-password"
                placeholder="••••••••"
                class="w-full rounded-xl border border-current/15 bg-black/[0.02] dark:bg-black/40 px-4 py-3 pr-11 text-sm focus:border-[#00C864] focus:outline-none transition-all"
              >
              <button
                type="button"
                :aria-label="showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'"
                class="absolute right-3.5 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100 cursor-pointer"
                @click="showPassword = !showPassword"
              >
                <EyeOff v-if="showPassword" class="w-4 h-4" />
                <Eye v-else class="w-4 h-4" />
              </button>
            </div>
          </div>

          <div class="flex items-center justify-between gap-2 text-xs">
            <label class="inline-flex items-center gap-2 opacity-80 cursor-pointer select-none">
              <input v-model="rememberEmail" type="checkbox" class="rounded accent-[#00C864]">
              <span>จดจำอีเมลไว้สำหรับครั้งถัดไป</span>
            </label>
            <NuxtLink
              :to="email.trim() ? `/admin/forgot-password?email=${encodeURIComponent(email.trim())}` : '/admin/forgot-password'"
              class="font-semibold text-[#008449] dark:text-[#00FF88] hover:underline"
            >
              ลืมรหัสผ่าน?
            </NuxtLink>
          </div>

          <button
            type="submit"
            :disabled="loading"
            class="w-full rounded-xl bg-[#00C864] py-3.5 text-sm font-bold text-[#022C22] shadow-md hover:opacity-90 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 dark:bg-[#00FF88] dark:text-[#020806]"
          >
            <span>{{ loading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ' }}</span>
            <ArrowUpRight class="w-4 h-4" />
          </button>
        </form>

        <div class="relative flex items-center">
          <div class="flex-grow border-t border-current/10" />
          <span class="px-3 text-[11px] font-semibold uppercase opacity-50">หรือ</span>
          <div class="flex-grow border-t border-current/10" />
        </div>

        <a
          href="/api/admin/google"
          class="w-full rounded-xl border border-current/15 bg-black/[0.02] dark:bg-white/5 hover:bg-black/[0.05] dark:hover:bg-white/10 py-3 px-4 text-sm font-bold transition-all flex items-center justify-center gap-3 cursor-pointer"
        >
          <svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
            <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
          </svg>
          <span>เข้าสู่ระบบด้วย Google</span>
        </a>

        <div class="pt-3 border-t border-current/10 flex items-center justify-between text-xs opacity-75">
          <NuxtLink to="/" class="inline-flex items-center gap-1 hover:text-[#00C864] transition-colors">
            <ArrowLeft class="w-3.5 h-3.5" />
            <span>กลับหน้าหลัก</span>
          </NuxtLink>
          <NuxtLink v-if="isSwitchMode" to="/admin" class="font-semibold text-[#008449] dark:text-[#00FF88] hover:underline">
            กลับไปหน้าหลังบ้านเดิม
          </NuxtLink>
        </div>
      </div>
    </main>
  </div>
</template>
