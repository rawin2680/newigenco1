<script setup lang="ts">
import { computed, inject, nextTick, onMounted, ref, watch, type Ref } from 'vue'
import { Activity, ArrowLeftRight, Camera, CheckCircle2, Eye, EyeOff, KeyRound, LogOut, Mail, Shield, ShieldCheck, Trash2, User } from 'lucide-vue-next'
import { rememberAdminAccount } from '~/composables/useRecentAdminAccounts'
import { formatAdminRole } from '~/shared/adminRoles'

const route = useRoute()
const account = inject<{
  user: Readonly<Ref<{
    firstname?: string | null
    lastname?: string | null
    email: string
    role: string
    avatarUrl?: string | null
    usingDefaultPassword?: boolean
  } | null>>
  logout: () => Promise<void>
  updateUser: (user: { firstname: string | null; lastname: string | null; avatarUrl?: string | null; usingDefaultPassword?: boolean }) => void
  openActivity: () => Promise<unknown>
}>('admin:account')

const activeSection = computed(() => {
  const s = typeof route.query.section === 'string' ? route.query.section : ''
  return ['info', 'avatar', 'password'].includes(s) ? s : ''
})

const scrollToSection = async () => {
  if (!activeSection.value || !import.meta.client) return
  await nextTick()
  document.getElementById(`profile-${activeSection.value}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}
watch(activeSection, scrollToSection)

const user = computed(() => account?.user.value)
const fullName = computed(() =>
  [user.value?.firstname, user.value?.lastname].map(p => p?.trim()).filter(Boolean).join(' ') || user.value?.email || 'ผู้ดูแลระบบ'
)
const initial = computed(() => Array.from(fullName.value)[0]?.toLocaleUpperCase() || 'A')

const avatarUrl = ref<string | null>(null)
const pendingAvatarFile = ref<File | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)
const savingAvatar = ref(false)
const avatarMessage = ref('')
const avatarError = ref('')

const firstname = ref('')
const lastname = ref('')
const savingInfo = ref(false)
const infoMessage = ref('')
const infoError = ref('')

const currentPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const showCurrentPw = ref(false)
const showNewPw = ref(false)
const showConfirmPw = ref(false)
const savingPassword = ref(false)
const passwordMessage = ref('')
const passwordError = ref('')

const errorMessage = (err: any, fallback: string) =>
  err?.data?.statusMessage || err?.data?.message || err?.statusMessage || fallback

const loadProfile = async () => {
  try {
    const res = await $fetch<{ user: any; avatarUrl: string | null }>('/api/admin/profile')
    avatarUrl.value = res.avatarUrl || null
    firstname.value = res.user?.firstname || ''
    lastname.value = res.user?.lastname || ''
    account?.updateUser({
      firstname: res.user?.firstname ?? null,
      lastname: res.user?.lastname ?? null,
      avatarUrl: res.avatarUrl ?? null
    })
    rememberAdminAccount({ ...res.user, avatarUrl: res.avatarUrl })
  } catch {
    firstname.value = user.value?.firstname || ''
    lastname.value = user.value?.lastname || ''
  }
}

const chooseAvatar = (event: Event) => {
  avatarError.value = ''
  avatarMessage.value = ''
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    avatarError.value = 'รองรับเฉพาะไฟล์ JPG, PNG หรือ WebP เท่านั้น'
    return
  }
  if (file.size > 5 * 1024 * 1024) {
    avatarError.value = 'ไฟล์รูปต้องมีขนาดไม่เกิน 5 MB'
    return
  }
  pendingAvatarFile.value = file
}

const saveAvatar = async (croppedFile: File) => {
  if (savingAvatar.value) return
  savingAvatar.value = true
  avatarError.value = ''
  avatarMessage.value = ''
  try {
    const res = await $fetch<{ avatarUrl: string | null }>('/api/admin/profile/avatar', {
      method: 'PUT',
      headers: { 'content-type': 'image/png' },
      body: croppedFile
    })
    avatarUrl.value = res.avatarUrl
    pendingAvatarFile.value = null
    account?.updateUser({
      firstname: firstname.value || null,
      lastname: lastname.value || null,
      avatarUrl: res.avatarUrl
    })
    if (user.value) rememberAdminAccount({ ...user.value, avatarUrl: res.avatarUrl })
    avatarMessage.value = 'อัปเดตรูปโปรไฟล์เรียบร้อยแล้ว'
  } catch (err: any) {
    avatarError.value = errorMessage(err, 'อัปโหลดรูปโปรไฟล์ไม่สำเร็จ')
  } finally {
    savingAvatar.value = false
  }
}

const removeAvatar = async () => {
  if (!avatarUrl.value || savingAvatar.value) return
  savingAvatar.value = true
  avatarError.value = ''
  avatarMessage.value = ''
  try {
    await $fetch('/api/admin/profile/avatar', { method: 'DELETE' })
    avatarUrl.value = null
    account?.updateUser({
      firstname: firstname.value || null,
      lastname: lastname.value || null,
      avatarUrl: null
    })
    if (user.value) rememberAdminAccount({ ...user.value, avatarUrl: null })
    avatarMessage.value = 'ลบรูปโปรไฟล์เรียบร้อยแล้ว'
  } catch (err: any) {
    avatarError.value = errorMessage(err, 'ลบรูปโปรไฟล์ไม่สำเร็จ')
  } finally {
    savingAvatar.value = false
  }
}

const saveInfo = async () => {
  if (savingInfo.value) return
  savingInfo.value = true
  infoError.value = ''
  infoMessage.value = ''
  try {
    const res = await $fetch<{ user: { firstname: string | null; lastname: string | null } }>('/api/admin/profile', {
      method: 'PUT',
      body: { action: 'name', firstname: firstname.value.trim(), lastname: lastname.value.trim() }
    })
    account?.updateUser({
      firstname: res.user.firstname,
      lastname: res.user.lastname
    })
    if (user.value) {
      rememberAdminAccount({
        ...user.value,
        firstname: res.user.firstname,
        lastname: res.user.lastname,
        avatarUrl: avatarUrl.value
      })
    }
    infoMessage.value = 'บันทึกข้อมูลโปรไฟล์เรียบร้อยแล้ว'
  } catch (err: any) {
    infoError.value = errorMessage(err, 'บันทึกข้อมูลไม่สำเร็จ')
  } finally {
    savingInfo.value = false
  }
}

const savePassword = async () => {
  if (savingPassword.value) return
  passwordError.value = ''
  passwordMessage.value = ''
  if (newPassword.value.length < 12) {
    passwordError.value = 'รหัสผ่านใหม่ต้องมีอย่างน้อย 12 ตัวอักษร'
    return
  }
  if (newPassword.value !== confirmPassword.value) {
    passwordError.value = 'รหัสผ่านใหม่และยืนยันรหัสผ่านไม่ตรงกัน'
    return
  }
  savingPassword.value = true
  try {
    const res = await $fetch<{ user: any }>('/api/admin/profile', {
      method: 'PUT',
      body: {
        action: 'password',
        currentPassword: currentPassword.value,
        newPassword: newPassword.value,
        confirmPassword: confirmPassword.value
      }
    })
    if (res?.user) account?.updateUser(res.user)
    currentPassword.value = ''
    newPassword.value = ''
    confirmPassword.value = ''
    passwordMessage.value = 'เปลี่ยนรหัสผ่านเรียบร้อยแล้ว'
  } catch (err: any) {
    passwordError.value = errorMessage(err, 'เปลี่ยนรหัสผ่านไม่สำเร็จ')
  } finally {
    savingPassword.value = false
  }
}

onMounted(async () => {
  await loadProfile()
  await scrollToSection()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Profile Hero Summary -->
    <div class="rounded-3xl spatial-glass border border-current/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
      <div class="flex items-center gap-4 min-w-0">
        <div class="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-[#00C864]/15 border border-[#00C864]/30 grid place-items-center text-2xl font-extrabold text-[#008449] dark:text-[#00FF88]">
          <img v-if="avatarUrl" :src="avatarUrl" alt="รูปโปรไฟล์" class="size-full object-cover">
          <template v-else>{{ initial }}</template>
        </div>
        <div class="min-w-0 space-y-1">
          <div class="flex flex-wrap items-center gap-2">
            <h2 class="text-xl font-extrabold truncate">{{ fullName }}</h2>
            <span class="inline-flex items-center gap-1 rounded-full bg-[#00C864]/15 px-2.5 py-0.5 text-[11px] font-mono font-bold text-[#008449] dark:text-[#00FF88]">
              <Shield class="w-3 h-3" />
              {{ formatAdminRole(user?.role) }}
            </span>
          </div>
          <p class="flex items-center gap-1.5 text-xs opacity-75 break-all font-mono">
            <Mail class="w-3.5 h-3.5 shrink-0" />
            <span>{{ user?.email }}</span>
          </p>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2 shrink-0">
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-xl border border-current/15 px-3.5 py-2 text-xs font-bold hover:bg-current/5 transition-all cursor-pointer"
          @click="account?.openActivity()"
        >
          <Activity class="w-3.5 h-3.5 text-[#00C864]" />
          <span>กิจกรรมของฉัน</span>
        </button>
        <NuxtLink
          :to="{ path: '/admin/login', query: { switch: '1' } }"
          class="inline-flex items-center gap-1.5 rounded-xl bg-[#00C864]/15 hover:bg-[#00C864] text-[#008449] dark:text-[#00FF88] hover:text-[#022C22] px-3.5 py-2 text-xs font-bold transition-all"
        >
          <ArrowLeftRight class="w-3.5 h-3.5" />
          <span>สลับบัญชี</span>
        </NuxtLink>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <!-- Left Column: Personal Info & Avatar -->
      <div class="lg:col-span-7 space-y-6">
        <!-- Personal Info Card -->
        <form
          id="profile-info"
          class="rounded-3xl spatial-glass border p-6 space-y-4 transition-all"
          :class="activeSection === 'info' ? 'border-[#00C864] ring-2 ring-[#00C864]/20' : 'border-current/10'"
          @submit.prevent="saveInfo"
        >
          <div class="flex items-center gap-2 border-b border-current/10 pb-3">
            <User class="w-4 h-4 text-[#00C864]" />
            <h3 class="text-base font-bold">ข้อมูลส่วนตัว</h3>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold opacity-75 mb-1.5">ชื่อ (First Name)</label>
              <input
                v-model="firstname"
                type="text"
                required
                placeholder="ชื่อจริง"
                class="w-full rounded-xl border border-current/15 bg-white/80 dark:bg-black/40 px-3.5 py-2.5 text-sm focus:border-[#00C864] focus:outline-none"
              >
            </div>
            <div>
              <label class="block text-xs font-bold opacity-75 mb-1.5">นามสกุล (Last Name)</label>
              <input
                v-model="lastname"
                type="text"
                placeholder="นามสกุล"
                class="w-full rounded-xl border border-current/15 bg-white/80 dark:bg-black/40 px-3.5 py-2.5 text-sm focus:border-[#00C864] focus:outline-none"
              >
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold opacity-75 mb-1.5">อีเมล</label>
              <input
                :value="user?.email || ''"
                type="email"
                disabled
                class="w-full rounded-xl border border-current/10 bg-black/[0.04] dark:bg-white/[0.04] px-3.5 py-2.5 text-sm opacity-70 cursor-not-allowed"
              >
            </div>
            <div>
              <label class="block text-xs font-bold opacity-75 mb-1.5">บทบาท (Role)</label>
              <input
                :value="formatAdminRole(user?.role)"
                type="text"
                disabled
                class="w-full rounded-xl border border-current/10 bg-black/[0.04] dark:bg-white/[0.04] px-3.5 py-2.5 text-sm font-mono opacity-70 cursor-not-allowed"
              >
            </div>
          </div>

          <p v-if="infoError" class="text-xs font-semibold text-red-600 dark:text-red-400" role="alert">{{ infoError }}</p>
          <p v-if="infoMessage" class="inline-flex items-center gap-1.5 text-xs font-semibold text-[#008449] dark:text-[#00FF88]" role="status">
            <CheckCircle2 class="w-4 h-4" />
            <span>{{ infoMessage }}</span>
          </p>

          <div class="pt-1 flex justify-end">
            <button
              type="submit"
              :disabled="savingInfo"
              class="rounded-xl bg-[#00C864] px-5 py-2.5 text-xs font-bold text-[#022C22] hover:opacity-90 transition-all cursor-pointer disabled:opacity-50"
            >
              {{ savingInfo ? 'กำลังบันทึก...' : 'บันทึกข้อมูลส่วนตัว' }}
            </button>
          </div>
        </form>

        <!-- Avatar Card -->
        <div
          id="profile-avatar"
          class="rounded-3xl spatial-glass border p-6 space-y-4 transition-all"
          :class="activeSection === 'avatar' ? 'border-[#00C864] ring-2 ring-[#00C864]/20' : 'border-current/10'"
        >
          <div class="flex items-center gap-2 border-b border-current/10 pb-3">
            <Camera class="w-4 h-4 text-[#00C864]" />
            <h3 class="text-base font-bold">รูปโปรไฟล์</h3>
          </div>

          <div class="flex flex-col sm:flex-row sm:items-center gap-4">
            <input
              ref="fileInput"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              :disabled="savingAvatar"
              class="block w-full text-xs file:mr-3 file:rounded-xl file:border-0 file:bg-[#00C864]/15 file:px-3.5 file:py-2 file:text-xs file:font-bold file:text-[#008449] dark:file:text-[#00FF88] hover:file:bg-[#00C864]/25 cursor-pointer"
              @change="chooseAvatar"
            >
            <button
              v-if="avatarUrl"
              type="button"
              :disabled="savingAvatar"
              class="inline-flex items-center gap-1 rounded-xl bg-red-500/10 hover:bg-red-500 text-red-600 dark:text-red-400 hover:text-white px-3.5 py-2 text-xs font-bold transition-all cursor-pointer disabled:opacity-50 shrink-0"
              @click="removeAvatar"
            >
              <Trash2 class="w-3.5 h-3.5" />
              <span>ลบรูป</span>
            </button>
          </div>
          <AdminPhotoCropDialog
            v-if="pendingAvatarFile"
            :key="pendingAvatarFile.name + pendingAvatarFile.lastModified"
            :file="pendingAvatarFile"
            :busy="savingAvatar"
            :ratios="[{ label: '1:1 จัตุรัส', value: 1 }]"
            frame-name="รูปโปรไฟล์ผู้ดูแล"
            where="ของรูปโปรไฟล์ในเมนูบัญชี"
            title="จัดรูปโปรไฟล์"
            output-type="image/png"
            :max-width="512"
            @apply="saveAvatar"
            @cancel="pendingAvatarFile = null"
          />
          <p class="text-[11px] opacity-65">รองรับไฟล์ JPG, PNG หรือ WebP ขนาดไม่เกิน 5 MB</p>
          <p v-if="avatarError" class="text-xs font-semibold text-red-600 dark:text-red-400" role="alert">{{ avatarError }}</p>
          <p v-if="avatarMessage" class="inline-flex items-center gap-1.5 text-xs font-semibold text-[#008449] dark:text-[#00FF88]" role="status">
            <CheckCircle2 class="w-4 h-4" />
            <span>{{ avatarMessage }}</span>
          </p>
        </div>
      </div>

      <!-- Right Column: Change Password & Security -->
      <div class="lg:col-span-5 space-y-6">
        <form
          id="profile-password"
          class="rounded-3xl spatial-glass border p-6 space-y-4 transition-all"
          :class="activeSection === 'password' ? 'border-[#00C864] ring-2 ring-[#00C864]/20' : 'border-current/10'"
          @submit.prevent="savePassword"
        >
          <div class="flex items-center gap-2 border-b border-current/10 pb-3">
            <KeyRound class="w-4 h-4 text-[#00C864]" />
            <h3 class="text-base font-bold">เปลี่ยนรหัสผ่าน</h3>
          </div>

          <div
            v-if="user?.usingDefaultPassword"
            class="rounded-2xl border border-amber-500/35 bg-amber-500/10 p-3.5 text-xs text-amber-800 dark:text-amber-200 leading-relaxed"
          >
            บัญชีของคุณยังใช้รหัสผ่านเริ่มต้น (<span class="font-mono font-bold">igenco1234</span>) อยู่ แนะนำให้ตั้งรหัสผ่านส่วนตัวใหม่เพื่อความปลอดภัย (ไม่บังคับเปลี่ยน)
          </div>

          <div>
            <label class="block text-xs font-bold opacity-75 mb-1.5">รหัสผ่านปัจจุบัน</label>
            <div class="relative">
              <input
                v-model="currentPassword"
                :type="showCurrentPw ? 'text' : 'password'"
                required
                autocomplete="current-password"
                placeholder="••••••••"
                class="w-full rounded-xl border border-current/15 bg-white/80 dark:bg-black/40 px-3.5 py-2.5 pr-10 text-sm focus:border-[#00C864] focus:outline-none"
              >
              <button type="button" class="absolute right-3 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100 cursor-pointer" @click="showCurrentPw = !showCurrentPw">
                <EyeOff v-if="showCurrentPw" class="w-4 h-4" />
                <Eye v-else class="w-4 h-4" />
              </button>
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold opacity-75 mb-1.5">รหัสผ่านใหม่ (อย่างน้อย 12 ตัวอักษร)</label>
            <div class="relative">
              <input
                v-model="newPassword"
                :type="showNewPw ? 'text' : 'password'"
                required
                minlength="12"
                autocomplete="new-password"
                placeholder="••••••••"
                class="w-full rounded-xl border border-current/15 bg-white/80 dark:bg-black/40 px-3.5 py-2.5 pr-10 text-sm focus:border-[#00C864] focus:outline-none"
              >
              <button type="button" class="absolute right-3 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100 cursor-pointer" @click="showNewPw = !showNewPw">
                <EyeOff v-if="showNewPw" class="w-4 h-4" />
                <Eye v-else class="w-4 h-4" />
              </button>
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold opacity-75 mb-1.5">ยืนยันรหัสผ่านใหม่</label>
            <div class="relative">
              <input
                v-model="confirmPassword"
                :type="showConfirmPw ? 'text' : 'password'"
                required
                minlength="12"
                autocomplete="new-password"
                placeholder="••••••••"
                class="w-full rounded-xl border border-current/15 bg-white/80 dark:bg-black/40 px-3.5 py-2.5 pr-10 text-sm focus:border-[#00C864] focus:outline-none"
              >
              <button type="button" class="absolute right-3 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100 cursor-pointer" @click="showConfirmPw = !showConfirmPw">
                <EyeOff v-if="showConfirmPw" class="w-4 h-4" />
                <Eye v-else class="w-4 h-4" />
              </button>
            </div>
          </div>

          <p v-if="passwordError" class="text-xs font-semibold text-red-600 dark:text-red-400" role="alert">{{ passwordError }}</p>
          <p v-if="passwordMessage" class="inline-flex items-center gap-1.5 text-xs font-semibold text-[#008449] dark:text-[#00FF88]" role="status">
            <CheckCircle2 class="w-4 h-4" />
            <span>{{ passwordMessage }}</span>
          </p>

          <button
            type="submit"
            :disabled="savingPassword"
            class="w-full rounded-xl bg-[#00C864] px-5 py-2.5 text-xs font-bold text-[#022C22] hover:opacity-90 transition-all cursor-pointer disabled:opacity-50"
          >
            {{ savingPassword ? 'กำลังอัปเดต...' : 'อัปเดตรหัสผ่าน' }}
          </button>
        </form>

        <div class="rounded-3xl spatial-glass border border-current/10 p-6 space-y-3">
          <div class="flex items-center gap-2 border-b border-current/10 pb-3">
            <ShieldCheck class="w-4 h-4 text-[#00C864]" />
            <h3 class="text-base font-bold">ความปลอดภัยของเซสชัน</h3>
          </div>
          <p class="text-xs opacity-75 leading-relaxed">
            เซสชันการเข้าสู่ระบบมีอายุ <strong>7 วัน</strong> หากเปลี่ยนรหัสผ่านหรือสงสัยว่ามีการใช้งานผิดปกติ แนะนำให้ออกจากระบบแล้วเข้าสู่ระบบใหม่
          </p>
          <button
            type="button"
            class="inline-flex items-center gap-1.5 rounded-xl bg-red-500/10 hover:bg-red-500 text-red-600 dark:text-red-400 hover:text-white px-4 py-2 text-xs font-bold transition-all cursor-pointer"
            @click="account?.logout()"
          >
            <LogOut class="w-3.5 h-3.5" />
            <span>ออกจากระบบ</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
