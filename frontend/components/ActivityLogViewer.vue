<script setup lang="ts">
import { RefreshCw, ChevronDown, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-vue-next'

// ประวัติการใช้งาน (อ่านอย่างเดียว): ใครทำอะไรกับข้อมูลไหน เมื่อไร
type LogRow = {
  id: number
  action: string
  entityType?: string
  entityId?: string
  entityTitle?: string
  userId?: string
  userEmail?: string
  changes?: any
  ipAddress?: string
  status: 'success' | 'failed'
  createdAt: string
}

const ACTION_LABELS: Record<string, { label: string; color: string }> = {
  create: { label: 'สร้าง', color: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30' },
  update: { label: 'แก้ไข', color: 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/30' },
  delete: { label: 'ลบ', color: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30' },
  publish: { label: 'เผยแพร่', color: 'bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/30' },
  login: { label: 'เข้าสู่ระบบ', color: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30' },
  logout: { label: 'ออกจากระบบ', color: 'bg-black/5 dark:bg-white/10 border-current/15' }
}

const ENTITY_LABELS: Record<string, string> = {
  'api::product.product': 'สินค้าและบริการ',
  'api::news-article.news-article': 'ข่าวสารและกิจกรรม',
  'api::portfolio-case.portfolio-case': 'ผลงาน (Portfolio)',
  'api::inquiry.inquiry': 'ข้อความติดต่อ',
  'api::capability.capability': 'ความสามารถ (Capability)',
  'api::case.case': 'กรณีศึกษา (Case)',
  'api::contact-page.contact-page': 'หน้าติดต่อเรา',
  'admin::user': 'บัญชีผู้ดูแล'
}

const field = 'w-full px-3 py-2 rounded-xl bg-white/80 dark:bg-black/50 border border-current/15 text-xs focus:outline-none focus:border-[#00C864]'

const filters = reactive({ userEmail: '', entityType: '', action: '', status: '', from: '', to: '' })
const rows = ref<LogRow[]>([])
const users = ref<{ id: number; email: string; name: string }[]>([])
const page = ref(1)
const pageCount = ref(1)
const total = ref(0)
const loading = ref(false)
const loadError = ref('')
const expanded = ref<number | null>(null)

// วันที่จากช่องกรองเป็นเวลาท้องถิ่นของผู้ใช้ ส่งไปเป็น ISO
const dayStart = (d: string) => (d ? new Date(`${d}T00:00:00`).toISOString() : undefined)
const dayEnd = (d: string) => (d ? new Date(`${d}T23:59:59.999`).toISOString() : undefined)

async function load(toPage = page.value) {
  loading.value = true
  loadError.value = ''
  try {
    const res = await $fetch<any>('/api/admin/activity-logs', {
      query: {
        page: toPage,
        pageSize: 25,
        userEmail: filters.userEmail || undefined,
        entityType: filters.entityType || undefined,
        action: filters.action || undefined,
        status: filters.status || undefined,
        from: dayStart(filters.from),
        to: dayEnd(filters.to)
      }
    })
    rows.value = res?.results || []
    page.value = res?.pagination?.page || toPage
    pageCount.value = Math.max(1, res?.pagination?.pageCount || 1)
    total.value = res?.pagination?.total || 0
    if (res?.users) users.value = res.users
    expanded.value = null
  } catch (err: any) {
    loadError.value = 'โหลดประวัติไม่สำเร็จ: ' + (err?.data?.statusMessage || err?.statusMessage || 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้')
  } finally {
    loading.value = false
  }
}

function resetFilters() {
  Object.assign(filters, { userEmail: '', entityType: '', action: '', status: '', from: '', to: '' })
}

watch(filters, () => load(1))
onMounted(() => load(1))

const formatTime = (iso: string) =>
  new Date(iso).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'medium' })

const hasFilters = computed(() => Object.values(filters).some(Boolean))

// แสดงรายการฟิลด์ที่เปลี่ยน: ก่อน / หลัง
const changeRows = (changes: any) => {
  if (!changes || typeof changes !== 'object') return []
  const before = changes.before || {}
  const after = changes.after || {}
  const keys = new Set([...Object.keys(before || {}), ...Object.keys(after || {})])
  return [...keys].map(key => ({ key, before: before?.[key], after: after?.[key] }))
}
const show = (value: unknown) => {
  if (value === null || value === undefined || value === '') return '—'
  return typeof value === 'string' ? value : JSON.stringify(value, null, 2)
}
</script>

<template>
  <div class="space-y-5">
    <!-- ตัวกรอง -->
    <div class="rounded-2xl spatial-glass border border-current/10 p-4 space-y-3">
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <label class="space-y-1 text-[11px] font-bold opacity-80">
          <span>ผู้ใช้</span>
          <select v-model="filters.userEmail" :class="field">
            <option value="">ทั้งหมด</option>
            <option v-for="u in users" :key="u.id" :value="u.email">{{ u.name ? `${u.name} (${u.email})` : u.email }}</option>
          </select>
        </label>
        <label class="space-y-1 text-[11px] font-bold opacity-80">
          <span>ประเภทข้อมูล</span>
          <select v-model="filters.entityType" :class="field">
            <option value="">ทั้งหมด</option>
            <option v-for="(label, uid) in ENTITY_LABELS" :key="uid" :value="uid">{{ label }}</option>
          </select>
        </label>
        <label class="space-y-1 text-[11px] font-bold opacity-80">
          <span>การกระทำ</span>
          <select v-model="filters.action" :class="field">
            <option value="">ทั้งหมด</option>
            <option v-for="(meta, key) in ACTION_LABELS" :key="key" :value="key">{{ meta.label }}</option>
          </select>
        </label>
        <label class="space-y-1 text-[11px] font-bold opacity-80">
          <span>สถานะ</span>
          <select v-model="filters.status" :class="field">
            <option value="">ทั้งหมด</option>
            <option value="success">สำเร็จ</option>
            <option value="failed">ล้มเหลว</option>
          </select>
        </label>
        <label class="space-y-1 text-[11px] font-bold opacity-80">
          <span>ตั้งแต่วันที่</span>
          <input v-model="filters.from" type="date" :max="filters.to || undefined" :class="field">
        </label>
        <label class="space-y-1 text-[11px] font-bold opacity-80">
          <span>ถึงวันที่</span>
          <input v-model="filters.to" type="date" :min="filters.from || undefined" :class="field">
        </label>
      </div>
      <div class="flex flex-wrap items-center gap-2 text-xs">
        <span class="opacity-70">พบ {{ total.toLocaleString('th-TH') }} รายการ · บันทึกอย่างเดียว ไม่สามารถแก้ไขหรือลบได้</span>
        <button
          v-if="hasFilters"
          type="button"
          class="ml-auto inline-flex items-center gap-1.5 rounded-xl border border-current/15 px-3 py-1.5 font-bold hover:bg-current/5 cursor-pointer"
          @click="resetFilters"
        >
          <RotateCcw class="w-3.5 h-3.5" />ล้างตัวกรอง
        </button>
        <button
          type="button"
          :class="['inline-flex items-center gap-1.5 rounded-xl border border-current/15 px-3 py-1.5 font-bold hover:border-[#00C864] cursor-pointer', !hasFilters && 'ml-auto']"
          :disabled="loading"
          @click="load()"
        >
          <RefreshCw :class="['w-3.5 h-3.5 text-[#00C864]', loading && 'animate-spin']" />โหลดล่าสุด
        </button>
      </div>
    </div>

    <p v-if="loadError" role="alert" class="rounded-xl bg-red-500/10 border border-red-500/30 px-3.5 py-2 text-xs font-bold text-red-600 dark:text-red-400">{{ loadError }}</p>

    <!-- รายการ -->
    <div class="space-y-2.5">
      <div v-if="!loading && rows.length === 0 && !loadError" class="p-10 text-center rounded-2xl spatial-glass border border-current/10 text-sm opacity-70">
        {{ hasFilters ? 'ไม่พบประวัติที่ตรงกับตัวกรอง' : 'ยังไม่มีประวัติการใช้งาน' }}
      </div>

      <div
        v-for="row in rows"
        :key="row.id"
        class="rounded-2xl spatial-glass border border-current/10 hover:border-[#00C864]/50 transition-all"
      >
        <button
          type="button"
          class="w-full p-4 flex flex-col sm:flex-row sm:items-center gap-3 text-left cursor-pointer"
          :aria-expanded="expanded === row.id"
          @click="expanded = expanded === row.id ? null : row.id"
        >
          <div class="flex items-center gap-2 shrink-0 sm:w-44">
            <span :class="['px-2.5 py-0.5 rounded-full text-[11px] font-bold border', ACTION_LABELS[row.action]?.color]">
              {{ ACTION_LABELS[row.action]?.label || row.action }}
            </span>
            <span
              v-if="row.status === 'failed'"
              class="px-2 py-0.5 rounded-full text-[11px] font-bold border bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30"
            >ล้มเหลว</span>
          </div>
          <div class="min-w-0 flex-1 space-y-0.5">
            <div class="font-bold text-sm truncate">{{ row.entityTitle || row.entityId || '—' }}</div>
            <div class="text-xs opacity-70 flex flex-wrap gap-x-3 gap-y-0.5">
              <span>{{ ENTITY_LABELS[row.entityType || ''] || row.entityType || '—' }}</span>
              <span class="font-mono">{{ row.userEmail || 'ผู้เยี่ยมชมเว็บไซต์' }}</span>
              <span v-if="row.ipAddress" class="font-mono">IP {{ row.ipAddress }}</span>
            </div>
          </div>
          <div class="flex items-center gap-2 shrink-0 text-xs font-mono opacity-75">
            <span>{{ formatTime(row.createdAt) }}</span>
            <ChevronDown :class="['w-4 h-4 transition-transform', expanded === row.id && 'rotate-180']" />
          </div>
        </button>

        <div v-if="expanded === row.id" class="border-t border-current/10 p-4 space-y-3 text-xs">
          <dl class="grid gap-x-4 gap-y-1 sm:grid-cols-2">
            <div><dt class="inline opacity-60">รหัสข้อมูล: </dt><dd class="inline font-mono">{{ row.entityId || '—' }}</dd></div>
            <div><dt class="inline opacity-60">รหัสผู้ใช้: </dt><dd class="inline font-mono">{{ row.userId || '—' }}</dd></div>
          </dl>
          <div v-if="changeRows(row.changes).length" class="overflow-x-auto rounded-xl border border-current/10">
            <table class="w-full text-left">
              <thead class="bg-black/[0.03] dark:bg-white/[0.04]">
                <tr>
                  <th class="px-3 py-2 font-bold w-40">ฟิลด์</th>
                  <th class="px-3 py-2 font-bold">ก่อน</th>
                  <th class="px-3 py-2 font-bold">หลัง</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="c in changeRows(row.changes)" :key="c.key" class="border-t border-current/10 align-top">
                  <td class="px-3 py-2 font-mono font-bold">{{ c.key }}</td>
                  <td class="px-3 py-2"><pre class="whitespace-pre-wrap break-words max-h-48 overflow-auto font-mono text-red-700/90 dark:text-red-300/90">{{ show(c.before) }}</pre></td>
                  <td class="px-3 py-2"><pre class="whitespace-pre-wrap break-words max-h-48 overflow-auto font-mono text-emerald-700 dark:text-emerald-300">{{ show(c.after) }}</pre></td>
                </tr>
              </tbody>
            </table>
          </div>
          <p v-else class="opacity-60">ไม่มีรายละเอียดการเปลี่ยนแปลง</p>
        </div>
      </div>
    </div>

    <!-- เปลี่ยนหน้า -->
    <div v-if="pageCount > 1" class="flex items-center justify-center gap-2 text-xs font-bold">
      <button type="button" class="p-2 rounded-xl border border-current/15 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed" :disabled="page <= 1 || loading" aria-label="หน้าก่อนหน้า" @click="load(page - 1)">
        <ChevronLeft class="w-4 h-4" />
      </button>
      <span class="font-mono">หน้า {{ page }} / {{ pageCount }}</span>
      <button type="button" class="p-2 rounded-xl border border-current/15 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed" :disabled="page >= pageCount || loading" aria-label="หน้าถัดไป" @click="load(page + 1)">
        <ChevronRight class="w-4 h-4" />
      </button>
    </div>
  </div>
</template>
