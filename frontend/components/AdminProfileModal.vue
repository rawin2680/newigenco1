<script setup lang="ts">
// "จัดการโปรไฟล์": the signed-in admin edits their own name and password.
// APIs: PUT /api/admin/profile and PUT /api/admin/profile/password (both logged).
import { ref, watch, onBeforeUnmount } from 'vue'
import { X, UserRound, KeyRound, Eye, EyeOff } from 'lucide-vue-next'
import { useTheme } from '~/composables/useTheme'

const open = defineModel<boolean>({ default: false })
const props = defineProps<{
  currentUser: { email?: string; firstname?: string; lastname?: string; role?: string } | null
}>()
const emit = defineEmits<{ (e: 'updated', user: any): void }>()
const { showToast } = useTheme()

const nameForm = ref({ firstname: '', lastname: '' })
const nameError = ref('')
const savingName = ref(false)

const pwForm = ref({ current: '', next: '', confirm: '' })
const pwError = ref('')
const savingPw = ref(false)
const showPw = ref(false)

const inputCls = 'w-full rounded-xl border border-current/15 bg-white/70 dark:bg-white/5 px-3 py-2 text-sm outline-none focus:border-[#00C864] focus:ring-2 focus:ring-[#00C864]/30'

function reset() {
  nameForm.value = { firstname: props.currentUser?.firstname || '', lastname: props.currentUser?.lastname || '' }
  pwForm.value = { current: '', next: '', confirm: '' }
  nameError.value = ''
  pwError.value = ''
  showPw.value = false
}

async function saveName() {
  if (savingName.value) return
  nameError.value = ''
  if (!nameForm.value.firstname.trim()) {
    nameError.value = 'กรุณากรอกชื่อ'
    return
  }
  savingName.value = true
  try {
    const res = await $fetch<{ user: any }>('/api/admin/profile', { method: 'PUT', body: nameForm.value })
    emit('updated', res.user)
    showToast('บันทึกชื่อเรียบร้อยแล้ว')
  } catch (err: any) {
    nameError.value = err?.data?.statusMessage || 'บันทึกชื่อไม่สำเร็จ'
  } finally {
    savingName.value = false
  }
}

async function savePassword() {
  if (savingPw.value) return
  pwError.value = ''
  const { current, next, confirm } = pwForm.value
  if (!current) return void (pwError.value = 'กรุณากรอกรหัสผ่านปัจจุบัน')
  if (next.trim().length < 6) return void (pwError.value = 'รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร')
  if (next !== confirm) return void (pwError.value = 'รหัสผ่านใหม่ทั้งสองช่องไม่ตรงกัน')
  if (next === current) return void (pwError.value = 'รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสเดิม')
  savingPw.value = true
  try {
    await $fetch('/api/admin/profile/password', { method: 'PUT', body: { currentPassword: current, newPassword: next } })
    pwForm.value = { current: '', next: '', confirm: '' }
    showToast('เปลี่ยนรหัสผ่านเรียบร้อยแล้ว ครั้งหน้าให้ใช้รหัสใหม่เข้าสู่ระบบ')
  } catch (err: any) {
    pwError.value = err?.data?.statusMessage || 'เปลี่ยนรหัสผ่านไม่สำเร็จ'
  } finally {
    savingPw.value = false
  }
}

const onKey = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && !savingName.value && !savingPw.value) open.value = false
}
watch(open, (v) => {
  if (v) reset()
  if (typeof window === 'undefined') return
  if (v) window.addEventListener('keydown', onKey)
  else window.removeEventListener('keydown', onKey)
}, { immediate: true })
onBeforeUnmount(() => {
  if (typeof window !== 'undefined') window.removeEventListener('keydown', onKey)
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      @click.self="open = false"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-title"
        class="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-[#061f16] text-[#022C22] dark:text-white border border-[#00C864]/25 shadow-2xl p-5 sm:p-7 space-y-6"
      >
        <div class="flex items-start justify-between gap-4">
          <div>
            <h2 id="profile-title" class="text-lg sm:text-xl font-extrabold">จัดการโปรไฟล์</h2>
            <p class="text-xs opacity-70 mt-1">
              {{ currentUser?.email }} · <span class="font-mono font-bold text-[#00A854] dark:text-[#00FF88]">{{ currentUser?.role }}</span>
            </p>
          </div>
          <button type="button" class="p-2 rounded-xl opacity-70 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer" aria-label="ปิดหน้าต่างนี้" @click="open = false">
            <X class="w-5 h-5" />
          </button>
        </div>

        <form class="space-y-3" @submit.prevent="saveName">
          <h3 class="text-sm font-bold flex items-center gap-2"><UserRound class="w-4 h-4 text-[#00A854] dark:text-[#00FF88]" /> เปลี่ยนชื่อที่แสดง</h3>
          <div class="grid gap-3 sm:grid-cols-2">
            <label class="text-xs font-semibold space-y-1 block">ชื่อ
              <input v-model="nameForm.firstname" :class="inputCls" maxlength="60" autocomplete="given-name" required>
            </label>
            <label class="text-xs font-semibold space-y-1 block">นามสกุล
              <input v-model="nameForm.lastname" :class="inputCls" maxlength="60" autocomplete="family-name">
            </label>
          </div>
          <p v-if="nameError" class="text-xs text-red-500">{{ nameError }}</p>
          <div class="flex justify-end">
            <button type="submit" :disabled="savingName" class="px-4 py-2 rounded-xl bg-[#00C864] text-[#022C22] text-xs font-bold cursor-pointer disabled:opacity-50">
              {{ savingName ? 'กำลังบันทึก...' : 'บันทึกชื่อ' }}
            </button>
          </div>
        </form>

        <form class="space-y-3 pt-5 border-t border-current/10" @submit.prevent="savePassword">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold flex items-center gap-2"><KeyRound class="w-4 h-4 text-[#00A854] dark:text-[#00FF88]" /> เปลี่ยนรหัสผ่าน</h3>
            <button type="button" class="text-xs opacity-70 hover:opacity-100 flex items-center gap-1 cursor-pointer" @click="showPw = !showPw">
              <component :is="showPw ? EyeOff : Eye" class="w-3.5 h-3.5" /> {{ showPw ? 'ซ่อนรหัส' : 'แสดงรหัส' }}
            </button>
          </div>
          <input type="text" :value="currentUser?.email" autocomplete="username" class="hidden" readonly>
          <label class="text-xs font-semibold space-y-1 block">รหัสผ่านปัจจุบัน
            <input v-model="pwForm.current" :type="showPw ? 'text' : 'password'" :class="inputCls" autocomplete="current-password">
          </label>
          <label class="text-xs font-semibold space-y-1 block">รหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร)
            <input v-model="pwForm.next" :type="showPw ? 'text' : 'password'" :class="inputCls" autocomplete="new-password" maxlength="128">
          </label>
          <label class="text-xs font-semibold space-y-1 block">พิมพ์รหัสผ่านใหม่อีกครั้ง
            <input v-model="pwForm.confirm" :type="showPw ? 'text' : 'password'" :class="inputCls" autocomplete="new-password" maxlength="128">
          </label>
          <p v-if="pwError" class="text-xs text-red-500">{{ pwError }}</p>
          <p class="text-[11px] opacity-60">
            จำรหัสเดิมไม่ได้ หรือเข้าสู่ระบบด้วย Google มาตลอด: ให้ผู้ที่มีตำแหน่ง adminsystem ตั้งรหัสใหม่ให้ในเมนู "จัดการผู้ดูแลระบบ"
          </p>
          <div class="flex justify-end">
            <button type="submit" :disabled="savingPw" class="px-4 py-2 rounded-xl bg-[#00C864] text-[#022C22] text-xs font-bold cursor-pointer disabled:opacity-50">
              {{ savingPw ? 'กำลังบันทึก...' : 'เปลี่ยนรหัสผ่าน' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>
