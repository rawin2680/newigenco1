<script setup lang="ts">
import { Activity, Camera, ChevronDown, KeyRound, LogOut, Pencil, X } from 'lucide-vue-next'
import { computed, inject, onBeforeUnmount, onMounted, ref, useId, type Ref } from 'vue'

type ProfileName = { firstname: string | null; lastname: string | null }
type ProfilePanel = 'avatar' | 'name' | 'password'
const account = inject<{
  user: Readonly<Ref<{
    firstname?: string | null
    lastname?: string | null
    email: string
    role: string
  } | null>>
  logout: () => Promise<void>
  updateUser: (user: ProfileName) => void
  openActivity: () => Promise<unknown>
}>('admin:account')

const user = computed(() => account?.user.value)
const name = computed(() => [user.value?.firstname, user.value?.lastname]
  .map(part => part?.trim()).filter(Boolean).join(' ') || user.value?.email || 'ผู้ดูแลระบบ')
const initial = computed(() => Array.from(name.value)[0]?.toLocaleUpperCase())
const panelId = useId()
const root = ref<HTMLElement | null>(null)
const trigger = ref<HTMLButtonElement | null>(null)
const open = ref(false)
const busy = ref(false)
const error = ref('')
const success = ref('')
const avatar = ref<string | null>(null)
const avatarLoaded = ref(false)
const dialog = ref<HTMLDialogElement>()
const panel = ref<ProfilePanel>('name')
const panelTitles = { avatar: 'รูปโปรไฟล์', name: 'แก้ไขโปรไฟล์', password: 'เปลี่ยนรหัสผ่าน' }
const image = ref<File>()
const fileInput = ref<HTMLInputElement>()
const firstname = ref('')
const lastname = ref('')
const currentPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const controlClass = 'w-full rounded-lg border border-current/20 bg-transparent px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-emerald-600'

async function loadAvatar() {
  try {
    const profile = await $fetch<{ avatarUrl: string | null }>('/api/admin/profile')
    avatar.value = profile.avatarUrl
    avatarLoaded.value = true
  } catch {
    avatarLoaded.value = false
  }
}

function openPanel(nextPanel: ProfilePanel) {
  error.value = success.value = ''
  panel.value = nextPanel
  firstname.value = user.value?.firstname ?? ''
  lastname.value = user.value?.lastname ?? ''
  open.value = false
  dialog.value?.showModal()
}

function resetPanel() {
  image.value = undefined
  if (fileInput.value) fileInput.value.value = ''
  currentPassword.value = newPassword.value = confirmPassword.value = error.value = ''
  trigger.value?.focus()
}

function chooseImage(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024 || !file.size) {
    error.value = 'กรุณาเลือกไฟล์ JPG, PNG หรือ WebP ที่มีขนาดไม่เกิน 5 MB'
    return
  }
  error.value = ''
  image.value = file
}

async function saveProfile(file?: File) {
  if (!account || busy.value) return
  busy.value = true
  error.value = ''
  try {
    if (panel.value === 'avatar') {
      const result = await $fetch<{ avatarUrl: string | null }>('/api/admin/profile/avatar', file
        ? { method: 'PUT', headers: { 'content-type': 'image/png' }, body: file }
        : { method: 'DELETE' })
      avatar.value = result.avatarUrl
      avatarLoaded.value = true
      success.value = file ? 'บันทึกรูปโปรไฟล์แล้ว' : 'ลบรูปโปรไฟล์แล้ว'
    } else {
      const editingName = panel.value === 'name'
      const result = await $fetch<{ user: ProfileName }>('/api/admin/profile', {
        method: 'PUT',
        body: editingName
          ? { action: 'name', firstname: firstname.value, lastname: lastname.value }
          : { action: 'password', currentPassword: currentPassword.value, newPassword: newPassword.value, confirmPassword: confirmPassword.value }
      })
      if (editingName) account.updateUser(result.user)
      success.value = editingName ? 'บันทึกโปรไฟล์แล้ว' : 'เปลี่ยนรหัสผ่านแล้ว'
    }
    dialog.value?.close()
  } catch (failure) {
    const response = (failure as { data?: { message?: string; statusCode?: number } }).data
    error.value = response?.statusCode && response.statusCode < 500 && response.message
      ? response.message : 'บันทึกไม่สำเร็จ กรุณาลองอีกครั้ง'
  } finally {
    busy.value = false
  }
}

function closeOutside(event: Event) {
  if (open.value && event.target instanceof Node && !root.value?.contains(event.target)) {
    open.value = false
  }
}

function closeOnEscape(event: KeyboardEvent) {
  if (!open.value) return
  event.stopPropagation()
  open.value = false
  trigger.value?.focus()
}

async function logout() {
  if (!account || busy.value) return
  busy.value = true
  error.value = ''
  try {
    await account.logout()
  } catch {
    error.value = 'ออกจากระบบไม่สำเร็จ กรุณาลองอีกครั้ง'
  } finally {
    busy.value = false
  }
}

onMounted(() => {
  if (user.value) void loadAvatar()
  document.addEventListener('pointerdown', closeOutside)
  document.addEventListener('focusin', closeOutside)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', closeOutside)
  document.removeEventListener('focusin', closeOutside)
})
</script>

<template>
  <div v-if="user" ref="root" class="relative" @keydown.esc="closeOnEscape">
    <button
      ref="trigger"
      type="button"
      class="flex h-11 items-center gap-2 rounded-xl border border-current/15 px-2.5 text-left hover:bg-emerald-600/10 focus-visible:ring-2 focus-visible:ring-emerald-600"
      :aria-label="`บัญชีผู้ใช้ ${name} (${user.role})`"
      :aria-expanded="open"
      :aria-controls="open ? panelId : undefined"
      @click="open = !open; success = ''; error = ''"
    >
      <span class="grid size-7 shrink-0 place-items-center overflow-hidden rounded-full bg-emerald-600/15 text-sm font-bold text-emerald-800 dark:text-emerald-200" aria-hidden="true">
        <img v-if="avatar" :src="avatar" alt="" class="size-full object-cover" @error="avatar = null">
        <template v-else>{{ initial }}</template>
      </span>
      <span class="hidden min-w-0 sm:block">
        <span class="block max-w-32 truncate text-xs font-bold">{{ name }}</span>
        <span class="block text-[11px] leading-tight opacity-75">{{ user.role }}</span>
      </span>
      <ChevronDown class="size-4 shrink-0" :class="{ 'rotate-180': open }" aria-hidden="true" />
    </button>

    <div v-if="open" :id="panelId" class="absolute right-0 top-full z-40 mt-2 w-64 max-w-[calc(100vw-2.5rem)] rounded-xl border border-current/15 bg-white p-2 shadow-lg dark:bg-[#061811]">
      <div class="border-b border-current/10 px-2.5 py-2">
        <p class="break-words text-sm font-bold">{{ name }}</p>
        <p class="break-all text-xs opacity-80">{{ user.email }}</p>
        <p class="mt-1 text-xs font-medium">{{ user.role }}</p>
      </div>
      <button type="button" class="account-action" @click="openPanel('avatar')"><Camera class="size-4" aria-hidden="true" />เปลี่ยนรูปโปรไฟล์</button>
      <button type="button" class="account-action" @click="openPanel('name')"><Pencil class="size-4" aria-hidden="true" />แก้ไขโปรไฟล์</button>
      <button type="button" class="account-action" @click="openPanel('password')"><KeyRound class="size-4" aria-hidden="true" />เปลี่ยนรหัสผ่าน</button>
      <button type="button" class="account-action" @click="open = false; account?.openActivity()"><Activity class="size-4" aria-hidden="true" />กิจกรรมของฉัน</button>
      <button
        type="button"
        class="mt-1 flex w-full items-center gap-2 rounded-lg px-2.5 py-2.5 text-left text-xs font-bold text-red-700 hover:bg-red-500/10 focus-visible:ring-2 focus-visible:ring-red-600 disabled:opacity-60 dark:text-red-300"
        :disabled="busy"
        @click="logout"
      >
        <LogOut class="size-4 shrink-0" aria-hidden="true" />
        {{ busy ? 'กำลังออกจากระบบ…' : 'ออกจากระบบ' }}
      </button>
      <p v-if="error" class="px-2.5 pb-2 text-xs text-red-700 dark:text-red-300" role="alert">{{ error }}</p>
    </div>
    <p v-if="success" role="status" class="absolute right-0 top-full z-40 mt-2 w-max max-w-56 rounded-lg border border-emerald-700/20 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-900 shadow-sm dark:bg-emerald-950 dark:text-emerald-100">{{ success }}</p>

    <dialog ref="dialog" :aria-label="panelTitles[panel]"
      class="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl border border-emerald-900/15 bg-white p-5 text-[#022c22] shadow-xl backdrop:bg-black/45 dark:bg-[#061811] dark:text-emerald-100"
      @close="resetPanel" @cancel="busy && $event.preventDefault()">
      <div class="mb-4 flex items-center justify-between gap-2">
        <h2 class="text-lg font-extrabold">{{ panelTitles[panel] }}</h2>
        <button type="button" aria-label="ปิด" class="rounded-lg p-2 hover:bg-current/5 focus-visible:ring-2 focus-visible:ring-emerald-600" :disabled="busy" @click="dialog?.close()"><X class="size-4" /></button>
      </div>
      <div v-if="panel === 'avatar'" class="space-y-3">
        <img v-if="avatar && !image" :src="avatar" alt="รูปโปรไฟล์ปัจจุบัน" class="size-16 rounded-full object-cover">
        <label class="block text-sm font-bold">เลือกรูป JPG, PNG หรือ WebP (ไม่เกิน 5 MB)
          <input ref="fileInput" type="file" accept="image/jpeg,image/png,image/webp" :disabled="busy" class="mt-2 block w-full text-xs" @change="chooseImage">
        </label>
        <AdminPhotoCropDialog v-if="image" :key="image.name + image.lastModified" :file="image" :busy="busy" :ratios="[{ label: '1:1 จัตุรัส', value: 1 }]" frame-name="รูปโปรไฟล์ผู้ดูแล" where="ของรูปโปรไฟล์ในเมนูบัญชี" title="จัดรูปโปรไฟล์" output-type="image/png" :max-width="512" @apply="saveProfile" @cancel="image = undefined" />
        <button v-else-if="avatar" type="button" class="account-action text-red-700 dark:text-red-300" :disabled="busy" @click="saveProfile()">{{ busy ? 'กำลังลบรูป…' : 'ลบรูปโปรไฟล์' }}</button>
        <button v-else-if="!avatarLoaded" type="button" class="account-action" @click="loadAvatar">ลองโหลดรูปปัจจุบันอีกครั้ง</button>
      </div>
      <form v-else class="space-y-3" @submit.prevent="saveProfile()">
        <template v-if="panel === 'name'">
          <label class="block space-y-1 text-sm font-bold">ชื่อ<input v-model="firstname" :class="controlClass" autocomplete="given-name" maxlength="80" required></label>
          <label class="block space-y-1 text-sm font-bold">นามสกุล<input v-model="lastname" :class="controlClass" autocomplete="family-name" maxlength="80"></label>
          <p class="break-all text-sm">อีเมล {{ user.email }}</p>
          <p class="text-sm">บทบาท {{ user.role }}</p>
        </template>
        <template v-else>
          <label class="block space-y-1 text-sm font-bold">รหัสผ่านเดิม<input v-model="currentPassword" :class="controlClass" type="password" autocomplete="current-password" required></label>
          <label class="block space-y-1 text-sm font-bold">รหัสผ่านใหม่ (12–128 ตัวอักษร)<input v-model="newPassword" :class="controlClass" type="password" autocomplete="new-password" minlength="12" maxlength="128" required></label>
          <label class="block space-y-1 text-sm font-bold">ยืนยันรหัสผ่านใหม่<input v-model="confirmPassword" :class="controlClass" type="password" autocomplete="new-password" minlength="12" maxlength="128" required></label>
        </template>
        <button type="submit" :disabled="busy" class="rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-600 disabled:opacity-60">{{ busy ? 'กำลังบันทึก…' : 'บันทึก' }}</button>
      </form>
      <p v-if="error" role="alert" class="mt-3 text-sm text-red-700 dark:text-red-300">{{ error }}</p>
    </dialog>
  </div>
</template>

<style scoped>
.account-action {
  @apply flex w-full items-center gap-2 rounded-lg px-2.5 py-2.5 text-left text-xs font-bold hover:bg-emerald-600/10 focus-visible:ring-2 focus-visible:ring-emerald-600 disabled:opacity-60;
}
</style>
