<script setup lang="ts">
import { ArrowLeftRight, ChevronDown, LogOut, Pencil, UserPlus } from 'lucide-vue-next'
import { computed, inject, onBeforeUnmount, onMounted, ref, useId, watch, type Ref } from 'vue'
import { readRecentAdminAccounts } from '~/composables/useRecentAdminAccounts'
import { formatAdminRole } from '~/shared/adminRoles'

const account = inject<{
  user: Readonly<Ref<{
    firstname?: string | null
    lastname?: string | null
    email: string
    role: string
    avatarUrl?: string | null
  } | null>>
  logout: () => Promise<void>
  openProfile?: (section?: string) => Promise<unknown>
}>('admin:account')

const user = computed(() => account?.user.value)
const name = computed(() =>
  [user.value?.firstname, user.value?.lastname].map(part => part?.trim()).filter(Boolean).join(' ') || user.value?.email || 'ผู้ดูแลระบบ'
)
const otherSavedAccounts = computed(() =>
  open.value ? readRecentAdminAccounts().filter(a => a.email !== user.value?.email) : []
)
const switchOpen = ref(false)
const initial = computed(() => Array.from(name.value)[0]?.toLocaleUpperCase())
const panelId = useId()
const root = ref<HTMLElement | null>(null)
const trigger = ref<HTMLButtonElement | null>(null)
const open = ref(false)
const busy = ref(false)
const error = ref('')
const avatar = ref<string | null>(null)

watch(() => user.value?.avatarUrl, next => {
  if (next !== undefined) avatar.value = next
})

async function loadAvatar() {
  try {
    const profile = await $fetch<{ avatarUrl: string | null }>('/api/admin/profile')
    avatar.value = profile.avatarUrl
  } catch {
    // ignore avatar load errors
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
  <div v-if="user" ref="root" class="relative" @keydown.escape="closeOnEscape">
    <button
      ref="trigger"
      type="button"
      class="flex items-center gap-2 rounded-full border border-emerald-800/15 bg-emerald-50/90 py-1.5 pl-1.5 pr-3 text-left text-[#022c22] shadow-sm hover:border-emerald-700/35 focus-visible:ring-2 focus-visible:ring-emerald-600 dark:border-[#00FF88]/20 dark:bg-[#00FF88]/10 dark:text-emerald-100"
      :aria-label="`บัญชีผู้ใช้ ${name} (${formatAdminRole(user.role)})`"
      :aria-expanded="open"
      :aria-controls="open ? panelId : undefined"
      @click="open = !open; error = ''"
    >
      <span class="grid size-7 shrink-0 place-items-center overflow-hidden rounded-full bg-emerald-600/15 text-sm font-bold text-emerald-800 dark:text-emerald-200" aria-hidden="true">
        <img v-if="avatar" :src="avatar" alt="" class="size-full object-cover" @error="avatar = null">
        <template v-else>{{ initial }}</template>
      </span>
      <span class="hidden min-w-0 sm:block">
        <span class="block max-w-32 truncate text-xs font-bold">{{ name }}</span>
        <span class="block text-[11px] leading-tight opacity-75">{{ formatAdminRole(user.role) }}</span>
      </span>
      <ChevronDown class="size-4 shrink-0" :class="{ 'rotate-180': open }" aria-hidden="true" />
    </button>

    <div v-if="open" :id="panelId" class="absolute right-0 top-full z-40 mt-2 w-64 max-w-[calc(100vw-2.5rem)] rounded-xl border border-current/15 bg-white p-2 shadow-lg dark:bg-[#061811]">
      <div class="border-b border-current/10 px-2.5 py-2">
        <p class="break-words text-sm font-bold">{{ name }}</p>
        <p class="break-all text-xs opacity-80">{{ user.email }}</p>
        <p class="mt-1 text-xs font-medium">{{ formatAdminRole(user.role) }}</p>
      </div>

      <button
        type="button"
        class="account-action mt-1"
        @click="open = false; account?.openProfile?.('info')"
      >
        <Pencil class="size-4" aria-hidden="true" />
        <span>แก้ไขโปรไฟล์</span>
      </button>

      <div class="my-1 border-t border-current/10 pt-1">
        <button type="button" class="account-action justify-between" @click="switchOpen = !switchOpen">
          <span class="flex items-center gap-2"><ArrowLeftRight class="size-4 text-[#00C864]" aria-hidden="true" />สลับบัญชี (Switch Account)</span>
          <ChevronDown class="size-3.5 transition-transform" :class="{ 'rotate-180': switchOpen }" aria-hidden="true" />
        </button>
        <div v-if="switchOpen" class="mt-1 space-y-1 rounded-lg bg-black/[0.03] p-1.5 dark:bg-white/[0.04]">
          <NuxtLink
            v-for="acc in otherSavedAccounts"
            :key="acc.email"
            :to="{ path: '/admin/login', query: { switch: '1', email: acc.email } }"
            class="flex items-center gap-2 rounded-md px-2 py-1.5 text-xs hover:bg-[#00C864]/15 transition-colors"
            @click="open = false"
          >
            <span class="grid size-5 shrink-0 place-items-center overflow-hidden rounded-full bg-[#00C864]/20 text-[10px] font-bold text-[#008449] dark:text-[#00FF88]">
              <img v-if="acc.avatarUrl" :src="acc.avatarUrl" alt="" class="size-full object-cover">
              <template v-else>{{ (acc.name || acc.email).charAt(0).toUpperCase() }}</template>
            </span>
            <span class="min-w-0 flex-1 truncate font-semibold">{{ acc.name }}</span>
          </NuxtLink>
          <NuxtLink
            :to="{ path: '/admin/login', query: { switch: '1' } }"
            class="flex items-center gap-2 rounded-md px-2 py-1.5 text-xs font-bold text-[#008449] hover:bg-[#00C864]/15 dark:text-[#00FF88] transition-colors"
            @click="open = false"
          >
            <UserPlus class="size-3.5 shrink-0" aria-hidden="true" />
            <span>เข้าสู่ระบบด้วยบัญชีอื่น</span>
          </NuxtLink>
        </div>
      </div>

      <button
        type="button"
        class="mt-1 flex w-full items-center gap-2 rounded-lg border-t border-current/10 px-2.5 pt-2.5 pb-2 text-left text-xs font-bold text-red-700 hover:bg-red-500/10 focus-visible:ring-2 focus-visible:ring-red-600 disabled:opacity-60 dark:text-red-300"
        :disabled="busy"
        @click="logout"
      >
        <LogOut class="size-4 shrink-0" aria-hidden="true" />
        {{ busy ? 'กำลังออกจากระบบ…' : 'ออกจากระบบ' }}
      </button>
      <p v-if="error" class="px-2.5 pb-2 text-xs text-red-700 dark:text-red-300" role="alert">{{ error }}</p>
    </div>
  </div>
</template>

<style scoped>
.account-action {
  @apply flex w-full items-center gap-2 rounded-lg px-2.5 py-2.5 text-left text-xs font-bold hover:bg-emerald-600/10 focus-visible:ring-2 focus-visible:ring-emerald-600 disabled:opacity-60;
}
</style>
