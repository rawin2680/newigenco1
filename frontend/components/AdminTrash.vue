<script setup lang="ts">
import { RotateCcw, Trash2 } from 'lucide-vue-next'
import { TRASH_RETENTION_DAYS, type TrashItem } from '~/shared/trash'

const emit = defineEmits<{ restored: [kind: TrashItem['kind']] }>()
const confirmAdminAction = useAdminConfirmation()
const { showToast } = useTheme()
const items = ref<TrashItem[]>([])
const filter = ref<'all' | TrashItem['kind']>('all')
const loading = ref(true)
const error = ref('')
const restoringId = ref('')
const filters = [
  { value: 'all', label: 'ทั้งหมด' },
  { value: 'news', label: 'ข่าวสาร' },
  { value: 'product', label: 'สินค้า' },
  { value: 'contact-page', label: 'หน้าติดต่อเรา' },
  { value: 'about-page', label: 'หน้าเกี่ยวกับเรา' },
  { value: 'website-page', label: 'หัวข้อเว็บไซต์' },
  { value: 'website-section', label: 'หมวดเว็บไซต์' }
] as const
const labels = { product: 'สินค้า', news: 'ข่าวสาร', 'contact-page': 'หน้าติดต่อเรา', 'about-page': 'หน้าเกี่ยวกับเรา', 'website-page': 'หัวข้อเว็บไซต์', 'website-section': 'หมวดเว็บไซต์' }
const filteredItems = computed(() => items.value.filter(item => filter.value === 'all' || item.kind === filter.value))
const dateFormat = new Intl.DateTimeFormat('th-TH', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Bangkok' })

async function load() {
  loading.value = true
  error.value = ''
  try {
    const response = await $fetch<{ items: TrashItem[] }>('/api/admin/trash')
    items.value = response.items
  } catch {
    error.value = 'โหลดรายการในถังขยะไม่สำเร็จ'
  } finally {
    loading.value = false
  }
}

async function restore(item: TrashItem) {
  if (restoringId.value || !await confirmAdminAction({
    title: 'กู้คืนรายการ',
    message: item.kind === 'website-section'
      ? `กู้คืนหมวด “${item.title}” เป็นหมวดที่ซ่อนอยู่ใช่หรือไม่?`
      : `กู้คืน “${item.title}” เป็นฉบับร่างใช่หรือไม่? คุณสามารถเผยแพร่ภายหลังจากหน้าจัดการรายการได้`,
    confirmLabel: 'ยืนยันการกู้คืน'
  })) return
  restoringId.value = item.documentId
  try {
    await $fetch('/api/admin/trash/restore', { method: 'POST', body: { kind: item.kind, documentId: item.documentId } })
    items.value = items.value.filter(row => row.kind !== item.kind || row.documentId !== item.documentId)
    emit('restored', item.kind)
    showToast(item.kind === 'website-section' ? 'กู้คืนหมวดแล้ว หมวดยังซ่อนอยู่' : 'กู้คืนเป็นฉบับร่างแล้ว')
  } catch {
    showToast('กู้คืนไม่สำเร็จ รายการอาจหมดอายุหรือถูกกู้คืนแล้ว')
    await load()
  } finally {
    restoringId.value = ''
  }
}

defineExpose({ load })
onMounted(load)
</script>

<template>
  <section>
    <div class="space-y-5 rounded-2xl border border-current/10 bg-white p-4 shadow-sm dark:bg-[#061811] sm:p-6">
      <div class="flex flex-wrap items-center justify-between gap-4 border-b border-current/10 pb-4">
        <div class="space-y-1">
          <h2 class="text-base font-extrabold">รายการที่ลบล่าสุด</h2>
          <p class="text-sm opacity-75">กู้คืนรายการเป็นฉบับร่างได้ภายใน {{ TRASH_RETENTION_DAYS }} วัน</p>
        </div>
        <div role="group" aria-label="กรองถังขยะ" class="flex flex-wrap gap-2">
          <button
            v-for="option in filters"
            :key="option.value"
            type="button"
            :aria-pressed="filter === option.value"
            class="rounded-xl border border-current/10 px-4 py-2 text-xs font-bold"
            :class="filter === option.value ? 'bg-[#00C864] text-[#022C22] border-[#00C864]' : 'bg-current/5'"
            @click="filter = option.value"
          >{{ option.label }}</button>
        </div>
      </div>
      <p v-if="loading" role="status" class="text-sm">กำลังโหลดถังขยะ…</p>
      <div v-else-if="error" role="alert" class="flex flex-wrap items-center gap-3 text-sm">
        {{ error }} <button type="button" class="font-bold underline" @click="load">ลองอีกครั้ง</button>
      </div>
      <div v-else-if="!filteredItems.length" class="flex min-h-32 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-current/15 p-6 text-center text-sm opacity-75">
        <Trash2 class="size-5 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
        {{ filter === 'all' ? 'ถังขยะว่าง' : 'ไม่มีรายการประเภทนี้ในถังขยะ' }}
      </div>
      <ul v-else class="space-y-2">
        <li v-for="item in filteredItems" :key="item.kind + item.documentId" class="relative flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-current/10 bg-white/60 p-4 dark:bg-white/5" :aria-busy="restoringId === item.documentId">
          <OperationLoadingOverlay :message="restoringId === item.documentId ? 'กำลังกู้คืนรายการ…' : ''" />
          <div class="min-w-0 space-y-1">
            <p class="text-xs font-semibold opacity-70">{{ labels[item.kind] }}</p>
            <p class="break-words font-bold">{{ item.title }}</p>
            <p class="text-xs opacity-75">ลบเมื่อ {{ dateFormat.format(new Date(item.deletedAt)) }} · กู้คืนได้ถึง {{ dateFormat.format(new Date(item.expiresAt)) }}</p>
          </div>
          <button
            type="button"
            :disabled="!!restoringId"
            class="inline-flex items-center gap-2 rounded-xl bg-[#00C864] px-3.5 py-2 text-xs font-bold text-[#022C22] hover:bg-[#00b359] disabled:opacity-50"
            @click="restore(item)"
          >
            <RotateCcw class="size-4" aria-hidden="true" />
            {{ restoringId === item.documentId ? 'กำลังกู้คืน…' : 'กู้คืน' }}
          </button>
        </li>
      </ul>
    </div>
  </section>
</template>
