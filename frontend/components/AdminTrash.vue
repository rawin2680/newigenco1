<script setup lang="ts">
// Trash tab: soft-deleted products, news and contact messages, with a restore button.
// Open to admin and adminsystem (server checks requireAdminUser).
import { ref, computed, onMounted } from 'vue'
import { RotateCcw, Package, Newspaper, Mail, Trash2, RefreshCw } from 'lucide-vue-next'
import { useTheme } from '~/composables/useTheme'
import { notifyContentChanged } from '~/composables/useLiveRefresh'

type Kind = 'product' | 'news' | 'inquiry'
interface TrashRow {
  kind: Kind
  uid: string
  id: number
  documentId: string
  title: string
  detail: string
  deletedAt: string | null
  deletedBy: string
}

const emit = defineEmits<{ (e: 'restored', uid: string): void }>()
const { showToast } = useTheme()

const rows = ref<TrashRow[]>([])
const loading = ref(false)
const loadError = ref('')
const restoring = ref<string | null>(null)
const filter = ref<'all' | Kind>('all')

const kindMeta: Record<Kind, { label: string; icon: any }> = {
  product: { label: 'สินค้า', icon: Package },
  news: { label: 'ข่าว', icon: Newspaper },
  inquiry: { label: 'ข้อความติดต่อ', icon: Mail }
}
const filters = computed(() => [
  { id: 'all' as const, label: 'ทั้งหมด', count: rows.value.length },
  ...(Object.keys(kindMeta) as Kind[]).map(k => ({ id: k, label: kindMeta[k].label, count: rows.value.filter(r => r.kind === k).length }))
])
const shown = computed(() => filter.value === 'all' ? rows.value : rows.value.filter(r => r.kind === filter.value))

const fmt = (d: string | null) => d
  ? new Date(d).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' })
  : '-'

async function load() {
  loading.value = true
  loadError.value = ''
  try {
    const res = await $fetch<{ results: TrashRow[] }>('/api/admin/trash')
    rows.value = res?.results || []
  } catch (err: any) {
    loadError.value = err?.data?.statusMessage || 'โหลดถังขยะไม่สำเร็จ'
  } finally {
    loading.value = false
  }
}

async function restore(row: TrashRow) {
  const key = `${row.kind}-${row.id}`
  if (restoring.value) return
  restoring.value = key
  try {
    await $fetch(`/api/admin/collection/${encodeURIComponent(row.uid)}/${encodeURIComponent(row.documentId)}/restore`, { method: 'POST' })
    rows.value = rows.value.filter(r => !(r.kind === row.kind && r.id === row.id))
    showToast(`กู้คืน${kindMeta[row.kind].label} "${row.title}" แล้ว`)
    notifyContentChanged(row.uid)
    emit('restored', row.uid)
  } catch (err: any) {
    showToast(err?.data?.statusMessage || 'กู้คืนไม่สำเร็จ')
  } finally {
    restoring.value = null
  }
}

onMounted(load)
defineExpose({ load })
</script>

<template>
  <div class="space-y-5">
    <div class="p-5 rounded-3xl spatial-glass border border-current/10 flex flex-wrap items-center gap-3 justify-between">
      <p class="text-sm opacity-80 max-w-2xl">
        รายการที่ถูกลบจะถูกซ่อนจากหน้าเว็บ แต่ยังเก็บไว้ที่นี่ กด <b>กู้คืน</b> เพื่อนำกลับมาตามเดิม รายการจะกลับไปอยู่สถานะเดิมก่อนลบ (ถ้าเคยเผยแพร่อยู่ จะขึ้นเว็บทันที ถ้าไม่ต้องการให้กดไอคอนรูปตาเพื่อซ่อนหลังกู้คืน) บัญชีผู้ดูแลที่ถูกลบจะไม่อยู่ในถังขยะ
      </p>
      <button
        type="button"
        class="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold bg-black/5 dark:bg-white/10 hover:bg-[#00C864]/15 cursor-pointer disabled:opacity-50"
        :disabled="loading"
        @click="load"
      >
        <RefreshCw :class="['w-3.5 h-3.5', loading ? 'animate-spin' : '']" /> โหลดใหม่
      </button>
    </div>

    <div class="flex flex-wrap gap-2">
      <button
        v-for="f in filters"
        :key="f.id"
        type="button"
        :class="[
          'rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer transition-colors',
          filter === f.id ? 'bg-[#00C864] text-[#022C22]' : 'bg-black/5 dark:bg-white/10 hover:bg-[#00C864]/15'
        ]"
        @click="filter = f.id"
      >
        {{ f.label }} ({{ f.count }})
      </button>
    </div>

    <p v-if="loadError" class="text-sm text-red-500">{{ loadError }}</p>

    <div v-if="!loading && !shown.length && !loadError" class="p-10 rounded-3xl border border-dashed border-current/15 text-center opacity-70">
      <Trash2 class="w-8 h-8 mx-auto mb-2 opacity-60" />
      <p class="text-sm">ถังขยะว่าง ไม่มีรายการที่ถูกลบ</p>
    </div>

    <ul v-else class="space-y-2.5">
      <li
        v-for="row in shown"
        :key="`${row.kind}-${row.id}`"
        class="p-4 rounded-2xl spatial-glass border border-current/10 flex flex-wrap items-center gap-3"
      >
        <component :is="kindMeta[row.kind].icon" class="w-5 h-5 text-[#00A854] dark:text-[#00FF88] shrink-0" />
        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-[10px] font-bold rounded-full px-2 py-0.5 bg-black/5 dark:bg-white/10">{{ kindMeta[row.kind].label }}</span>
            <span class="font-bold text-sm truncate">{{ row.title }}</span>
          </div>
          <div class="text-xs opacity-60 mt-1">
            <span v-if="row.detail">{{ row.detail }} · </span>
            ลบเมื่อ {{ fmt(row.deletedAt) }}<span v-if="row.deletedBy"> โดย {{ row.deletedBy }}</span>
          </div>
        </div>
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold bg-[#00C864]/15 hover:bg-[#00C864] hover:text-[#022C22] cursor-pointer disabled:opacity-50"
          :disabled="!!restoring"
          @click="restore(row)"
        >
          <RotateCcw :class="['w-3.5 h-3.5', restoring === `${row.kind}-${row.id}` ? 'animate-spin' : '']" />
          กู้คืน
        </button>
      </li>
    </ul>
  </div>
</template>
