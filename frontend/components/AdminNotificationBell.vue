<script setup lang="ts">
import { Bell, Mail } from 'lucide-vue-next'
import type { InquiryNotification, InquiryNotifications } from '~/shared/inquiryNotifications'

const emit = defineEmits<{ openInquiry: [item: Record<string, unknown>] }>()
const root = ref<HTMLElement | null>(null)
const bell = ref<HTMLButtonElement | null>(null)
const panelId = useId()
const open = ref(false)
const unread = ref(0)
const items = ref<InquiryNotification[]>([])
const loading = ref(false)
const loaded = ref(false)
const error = ref('')
const openingId = ref('')
let version = 0
let timer: ReturnType<typeof setInterval> | undefined
const dateFormat = new Intl.DateTimeFormat('th-TH', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Bangkok'
})

async function refresh() {
  const request = ++version
  loading.value = true
  try {
    const result = await $fetch<InquiryNotifications>('/api/admin/inquiry-notifications')
    if (request !== version) return
    unread.value = result.unread
    items.value = result.items
    loaded.value = true
    error.value = ''
  } catch {
    if (request === version) error.value = 'โหลดการแจ้งเตือนไม่สำเร็จ'
  } finally {
    if (request === version) loading.value = false
  }
}

async function markRead(documentId?: string) {
  if (!documentId) return
  try {
    const result = await $fetch<{ data: Record<string, unknown> }>('/api/admin/inquiry-notifications/read', {
      method: 'POST', body: { documentId }
    })
    const visible = items.value.some(item => item.documentId === documentId)
    if (visible) unread.value = Math.max(0, unread.value - 1)
    items.value = items.value.filter(item => item.documentId !== documentId)
    void refresh()
    return result.data
  } catch {
    error.value = 'เปิดการแจ้งเตือนนี้ไม่สำเร็จ'
    return
  }
}

defineExpose({ markRead, refresh })

async function openInquiry(documentId: string) {
  if (openingId.value) return
  openingId.value = documentId
  const inquiry = await markRead(documentId)
  openingId.value = ''
  if (inquiry) {
    open.value = false
    emit('openInquiry', inquiry)
  }
}

function toggle() {
  open.value = !open.value
  if (open.value) void refresh()
}

function closeOutside(event: PointerEvent) {
  if (open.value && event.target instanceof Node && !root.value?.contains(event.target)) open.value = false
}

function closeOnEscape(event: KeyboardEvent) {
  if (event.key !== 'Escape' || !open.value) return
  event.preventDefault()
  event.stopPropagation()
  open.value = false
  bell.value?.focus()
}

function refreshWhenVisible() {
  if (!document.hidden) void refresh()
}

onMounted(() => {
  void refresh()
  timer = setInterval(refreshWhenVisible, 30000)
  document.addEventListener('visibilitychange', refreshWhenVisible)
  document.addEventListener('pointerdown', closeOutside)
  document.addEventListener('keydown', closeOnEscape, true)
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
  ++version
  document.removeEventListener('visibilitychange', refreshWhenVisible)
  document.removeEventListener('pointerdown', closeOutside)
  document.removeEventListener('keydown', closeOnEscape, true)
})
</script>

<template>
  <div ref="root" class="relative shrink-0">
    <button
      ref="bell"
      type="button"
      class="relative inline-grid h-11 w-12 place-items-center rounded-xl border border-current/15 bg-white/70 text-[#083b2c] hover:border-emerald-600 focus-visible:ring-2 focus-visible:ring-emerald-600 dark:bg-white/5 dark:text-emerald-100"
      :aria-label="unread ? 'การแจ้งเตือน ข้อความยังไม่อ่าน ' + unread + ' รายการ' : 'การแจ้งเตือน'"
      :aria-expanded="open"
      :aria-controls="open ? panelId : undefined"
      @click="toggle"
    >
      <Bell class="size-5" :class="{ '-translate-x-1 translate-y-0.5': unread }" aria-hidden="true" />
      <span v-if="unread" class="pointer-events-none absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center whitespace-nowrap rounded-full bg-red-700 px-1 text-[11px] font-bold leading-none text-white tabular-nums" aria-hidden="true">
        {{ unread > 9 ? '9+' : unread }}
      </span>
    </button>

    <section v-if="open" :id="panelId" aria-label="ข้อความติดต่อที่ยังไม่อ่าน" class="absolute right-0 z-40 mt-2 w-80 max-w-[calc(100vw-2.5rem)] rounded-2xl border border-current/10 bg-white p-3.5 shadow-xl dark:bg-[#03150e]">
      <div class="flex items-center justify-between gap-2 border-b border-current/10 pb-2.5">
        <h2 class="text-sm font-extrabold">ข้อความติดต่อใหม่</h2>
        <span class="text-xs opacity-75">{{ unread }} ยังไม่อ่าน</span>
      </div>
      <p v-if="!loaded && loading" role="status" class="py-4 text-xs">กำลังโหลดการแจ้งเตือน…</p>
      <div v-if="error" role="alert" class="space-y-1 py-3 text-xs">
        <p>{{ error }}</p>
        <button type="button" class="font-bold underline" @click="refresh">ลองอีกครั้ง</button>
      </div>
      <p v-else-if="loaded && !items.length" class="py-4 text-sm opacity-75">ไม่มีข้อความที่ยังไม่ได้อ่าน</p>
      <ul v-if="items.length" class="max-h-80 divide-y divide-current/10 overflow-auto">
        <li v-for="item in items" :key="item.documentId">
          <button
            type="button"
            :disabled="!!openingId"
            class="flex w-full items-center gap-3 rounded-lg px-2 py-3 text-left hover:bg-emerald-500/10 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-600"
            @click="openInquiry(item.documentId)"
          >
            <Mail class="size-4 shrink-0 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
            <span class="min-w-0">
              <span class="block truncate text-sm font-bold">{{ item.name }}</span>
              <span v-if="item.createdAt" class="block text-xs opacity-75">{{ dateFormat.format(new Date(item.createdAt)) }}</span>
            </span>
          </button>
        </li>
      </ul>
    </section>
  </div>
</template>
