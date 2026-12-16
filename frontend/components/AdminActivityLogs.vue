<script setup lang="ts">
import {
  Activity, CalendarDays, ChevronLeft, ChevronRight, Download, Eye, FileText, Layers3,
  Link2, LogIn, Pencil, Plus, RotateCcw, Search, Send, Trash2, Upload, UserRound, Users, X
} from 'lucide-vue-next'
import { activityAction, activityCategory, activityHistoryStartsAt, activityTimeFormat,
  type ActivityLogPage, type ActivityLogRow } from '~/shared/activityLogs'

const props = defineProps<{ mine?: boolean }>()
const query = ref('')
const action = ref('')
const category = ref('')
const from = ref('')
const to = ref('')
const page = ref(1)
const pageSize = ref(10)
const data = shallowRef<ActivityLogPage>()
const loading = ref(true)
const error = ref(false)
const authExpired = ref(false)
const selected = shallowRef<ActivityLogRow>()
const drawer = ref<HTMLDialogElement>()
const closeButton = ref<HTMLButtonElement>()
let lastTrigger: HTMLElement | null = null
let timer: ReturnType<typeof setTimeout> | undefined
let controller: AbortController | undefined

const numbers = new Intl.NumberFormat('th-TH')
const tiles = [
  { key: 'all', label: 'กิจกรรมทั้งหมด', icon: Layers3 },
  { key: 'login', label: 'การเข้าสู่ระบบ', icon: LogIn },
  { key: 'content', label: 'การจัดการเนื้อหา', icon: FileText },
  { key: 'users', label: 'การจัดการผู้ใช้', icon: Users }
] as const
const visibleTiles = computed(() => tiles.filter(tile => tile.key === 'all' || (data.value?.totals[tile.key] ?? 0) > 0))
const badges = {
  auth: { icon: LogIn, color: 'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-100' },
  create: { icon: Plus, color: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200' },
  update: { icon: Pencil, color: 'bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200' },
  publish: { icon: Send, color: 'bg-green-100 text-green-900 dark:bg-green-950 dark:text-green-200' },
  delete: { icon: Trash2, color: 'bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200' },
  restore: { icon: RotateCcw, color: 'bg-violet-100 text-violet-900 dark:bg-violet-950 dark:text-violet-200' },
  upload: { icon: Upload, color: 'bg-teal-100 text-teal-900 dark:bg-teal-950 dark:text-teal-200' },
  email: { icon: Send, color: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200' },
  other: { icon: Activity, color: 'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-100' }
}

const invalidDates = computed(() => Boolean(from.value && to.value && from.value > to.value))
const filters = computed(() => ({
  search: query.value.trim(), action: action.value, category: category.value, from: from.value, to: to.value,
  ...(props.mine ? { scope: 'mine' } : {})
}))
const exporting = ref(false)
async function exportCsv() {
  if (exporting.value || invalidDates.value || loading.value || error.value || !total.value) return
  exporting.value = true
  try {
    const csv = await $fetch<string>('/api/admin/activity-logs', {
      method: 'POST',
      body: { ...filters.value, format: 'csv' },
      responseType: 'text'
    })
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'igenco-activity-logs.csv'
    link.click()
    URL.revokeObjectURL(url)
  } catch (err: any) {
    const status = err?.statusCode ?? err?.response?.status
    if (status === 401 || status === 403) authExpired.value = true
    error.value = true
  } finally {
    exporting.value = false
  }
}
const total = computed(() => data.value?.total ?? 0)
const pages = computed(() => Math.max(1, Math.ceil(total.value / pageSize.value)))
const first = computed(() => total.value ? (page.value - 1) * pageSize.value + 1 : 0)
const last = computed(() => Math.min(page.value * pageSize.value, total.value))
const pageLinks = computed(() => {
  const start = Math.max(1, Math.min(page.value - 1, pages.value - 2))
  const middle = Array.from({ length: Math.min(3, pages.value) }, (_, offset) => start + offset)
  return [...new Set([1, ...middle, pages.value])]
})
function describe(log: ActivityLogRow) {
  const status = activityAction(log.action, log.summary)
  return { ...status, ...badges[status.group as keyof typeof badges] }
}
const rows = computed(() => (data.value?.results ?? []).map(log => ({
  log, badge: describe(log), category: activityCategory(log.entity).label
})))

async function refresh() {
  clearTimeout(timer)
  controller?.abort()
  loading.value = !invalidDates.value
  error.value = false
  authExpired.value = false
  if (invalidDates.value) return
  const request = new AbortController()
  controller = request
  try {
    const result = await $fetch<ActivityLogPage>('/api/admin/activity-logs', {
      method: 'POST',
      body: { ...filters.value, page: page.value, pageSize: pageSize.value },
      signal: request.signal
    })
    if (request.signal.aborted) return
    const lastPage = Math.max(1, Math.ceil(result.total / pageSize.value))
    if (page.value > lastPage) {
      page.value = lastPage
      return
    }
    data.value = result
  } catch (err: any) {
    if (!request.signal.aborted) {
      error.value = true
      const status = err?.statusCode ?? err?.response?.status
      if (status === 401 || status === 403) authExpired.value = true
    }
  } finally {
    if (!request.signal.aborted) loading.value = false
  }
}
watch([query, action, category, from, to, pageSize], () => { page.value = 1 }, { flush: 'sync' })
watch([query, action, category, from, to, pageSize, page], (next, previous) => {
  clearTimeout(timer)
  controller?.abort()
  loading.value = !invalidDates.value
  error.value = false
  if (invalidDates.value) return
  if (next[0] !== previous[0]) timer = setTimeout(refresh, 250)
  else void refresh()
})
onMounted(refresh)
onBeforeUnmount(() => {
  clearTimeout(timer)
  controller?.abort()
})
defineExpose({ refresh })

function clearFilters() {
  query.value = action.value = category.value = from.value = to.value = ''
}

async function openDetail(log: ActivityLogRow, event: MouseEvent) {
  lastTrigger = event.currentTarget as HTMLElement
  selected.value = log
  await nextTick()
  if (!drawer.value?.open) drawer.value?.showModal()
  closeButton.value?.focus()
}

function restoreFocus() {
  selected.value = undefined
  lastTrigger?.focus()
  lastTrigger = null
}
</script>

<template>
  <section class="space-y-6" aria-label="ประวัติการใช้งาน" :aria-busy="loading">
    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2"
      :class="['sm:grid-cols-1', 'xl:grid-cols-2', 'xl:grid-cols-3', 'xl:grid-cols-4'][visibleTiles.length - 1]">
      <article v-for="tile in visibleTiles" :key="tile.key" class="flex min-w-0 items-center gap-4 rounded-2xl border p-4 shadow-sm sm:p-5"
        :class="tile.key === 'all' ? 'border-[#00C864] bg-[#00C864] text-[#022C22] shadow-sm shadow-[#00C864]/20' : 'border-current/10 bg-white dark:bg-[#061811]'">
        <span class="grid size-12 shrink-0 place-items-center rounded-xl" :class="tile.key === 'all' ? 'bg-black/10 text-[#022C22]' : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-200'">
          <component :is="tile.icon" class="size-6" aria-hidden="true" />
        </span>
        <div class="min-w-0">
          <h2 class="text-xs font-bold sm:text-sm">{{ tile.label }}</h2>
          <p class="mt-1 text-2xl font-extrabold tabular-nums sm:text-3xl">{{ data ? numbers.format(data.totals[tile.key]) : '—' }}</p>
        </div>
      </article>
    </div>

    <p class="text-xs text-slate-600 dark:text-slate-300">
      เริ่มนับกิจกรรมตั้งแต่ <time :datetime="activityHistoryStartsAt">{{ activityTimeFormat.format(new Date(activityHistoryStartsAt)) }}</time> (เวลาไทย)
    </p>

    <div class="space-y-2">
      <div class="grid grid-cols-2 items-end gap-3 lg:grid-cols-4 xl:flex">
        <div class="relative col-span-2 min-w-0 xl:flex-1">
          <Search class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 opacity-60" aria-hidden="true" />
          <input v-model="query" type="search" aria-label="ค้นหากิจกรรม" maxlength="200" placeholder="ค้นหาผู้ใช้หรือรายละเอียด…" class="activity-control w-full pl-9 pr-11" />
          <VoiceInputButton search lang="th-TH" @transcript="query = $event.slice(0, 200)" />
        </div>
        <label class="min-w-0">
          <span class="sr-only">ประเภทกิจกรรม</span>
          <select v-model="action" class="activity-control w-full">
            <option value="">ทุกประเภทกิจกรรม</option>
            <option v-for="option in data?.options.actions" :key="option.id" :value="option.id">{{ option.label }}</option>
          </select>
        </label>
        <label class="min-w-0">
          <span class="sr-only">หมวดหมู่</span>
          <select v-model="category" class="activity-control w-full">
            <option value="">ทุกหมวดหมู่</option>
            <option v-for="option in data?.options.categories" :key="option.id" :value="option.id">{{ option.label }}</option>
          </select>
        </label>
        <div class="col-span-2 flex min-w-0 gap-2 xl:w-[18rem]" role="group" aria-label="ช่วงวันที่">
          <label class="min-w-0 flex-1 text-xs font-semibold">
            ตั้งแต่วันที่
            <input v-model="from" type="date" :max="to || undefined" :aria-invalid="invalidDates" class="activity-control mt-1 block w-full dark:[color-scheme:dark]" />
          </label>
          <label class="min-w-0 flex-1 text-xs font-semibold">
            ถึงวันที่
            <input v-model="to" type="date" :min="from || undefined" :aria-invalid="invalidDates" class="activity-control mt-1 block w-full dark:[color-scheme:dark]" />
          </label>
        </div>
        <div class="col-span-2 flex flex-wrap items-center gap-2 lg:justify-end xl:shrink-0">
          <button type="button" class="activity-control font-semibold" @click="clearFilters"><X class="size-4" aria-hidden="true" />ล้างตัวกรอง</button>
          <button type="button" :disabled="exporting || invalidDates || loading || error || !total" class="activity-control border-emerald-700/40 font-bold text-emerald-800 dark:text-emerald-200 disabled:border-current/15 disabled:text-current disabled:opacity-50" @click="exportCsv"><Download class="size-4" aria-hidden="true" />{{ exporting ? 'กำลังส่งออก...' : 'ส่งออก CSV' }}</button>
        </div>
      </div>
      <p v-if="invalidDates" role="alert" class="text-sm text-red-700 dark:text-red-300">วันที่เริ่มต้นต้องไม่อยู่หลังวันที่สิ้นสุด</p>
    </div>

    <div v-if="loading || error || invalidDates || !rows.length" class="rounded-2xl border border-current/10 bg-white p-8 text-center text-sm dark:bg-[#061811]">
      <p v-if="loading" role="status">กำลังโหลดประวัติการใช้งาน…</p>
      <p v-else-if="authExpired" role="alert">เซสชันหมดอายุหรือไม่สามารถเข้าถึงได้ <a href="/admin" class="font-bold text-[#00A854] underline">เข้าสู่ระบบใหม่</a></p>
      <p v-else-if="error" role="alert">โหลดประวัติไม่สำเร็จ <button type="button" class="font-bold underline" @click="refresh">ลองอีกครั้ง</button></p>
      <p v-else-if="invalidDates">เลือกช่วงวันที่ที่ถูกต้องเพื่อดูรายการ</p>
      <p v-else>ไม่พบกิจกรรมที่ตรงกับตัวกรอง</p>
    </div>

    <template v-else>
      <div class="hidden overflow-x-auto rounded-2xl border border-current/10 bg-white shadow-sm dark:bg-[#061811] lg:block">
        <table class="w-full table-fixed text-left text-sm">
          <caption class="sr-only">กิจกรรมล่าสุดของผู้ดูแลระบบ เรียงจากใหม่ไปเก่า</caption>
          <thead class="bg-emerald-50 text-xs dark:bg-emerald-950/60">
            <tr>
              <th scope="col" aria-sort="descending" class="w-[17%] px-4 py-4">วันที่และเวลา</th>
              <th scope="col" class="w-[19%] px-4 py-4">ผู้ดำเนินการ</th>
              <th scope="col" class="w-[16%] px-3 py-4">การกระทำ</th>
              <th scope="col" class="w-[16%] px-3 py-4">หมวดหมู่</th>
              <th scope="col" class="px-3 py-4">รายละเอียดกิจกรรม</th>
              <th scope="col" class="w-16 px-3 py-4"><span class="sr-only">ดูรายละเอียด</span></th>
            </tr>
          </thead>
          <tbody class="divide-y divide-current/10">
            <tr v-for="row in rows" :key="row.log.id" class="hover:bg-emerald-50/60 focus-within:bg-emerald-50/60 dark:hover:bg-emerald-900/15 dark:focus-within:bg-emerald-900/15">
              <td class="px-4 py-3 text-xs tabular-nums"><time :datetime="row.log.createdAt">{{ activityTimeFormat.format(new Date(row.log.createdAt)) }}</time></td>
              <td class="px-4 py-3"><div class="flex items-center gap-2"><span class="grid size-8 shrink-0 place-items-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200" aria-hidden="true">{{ row.log.actorEmail.slice(0, 1).toUpperCase() }}</span><span class="truncate" :title="row.log.actorEmail">{{ row.log.actorEmail }}</span></div></td>
              <td class="px-3 py-3"><span class="activity-badge" :class="row.badge.color"><component :is="row.badge.icon" class="size-4 shrink-0" aria-hidden="true" />{{ row.badge.label }}</span></td>
              <td class="px-3 py-3 text-xs font-medium">{{ row.category }}</td>
              <td class="px-3 py-3"><p class="truncate" :title="row.log.summary">{{ row.log.summary }}</p></td>
              <td class="px-3 py-3"><button type="button" class="activity-icon" :aria-label="'ดูรายละเอียดกิจกรรม ' + row.log.id" @click="openDetail(row.log, $event)"><Eye class="size-4" aria-hidden="true" /></button></td>
            </tr>
          </tbody>
        </table>
      </div>

      <ul class="space-y-2 lg:hidden">
        <li v-for="row in rows" :key="row.log.id" class="relative rounded-xl border border-current/10 bg-white p-4 pr-14 dark:bg-[#061811]">
          <div class="flex flex-wrap items-center gap-2"><span class="activity-badge" :class="row.badge.color"><component :is="row.badge.icon" class="size-4" aria-hidden="true" />{{ row.badge.label }}</span><span class="text-xs font-semibold">{{ row.category }}</span></div>
          <p class="mt-2 line-clamp-2 break-words text-sm font-medium">{{ row.log.summary }}</p>
          <p class="mt-2 break-all text-xs opacity-75">{{ row.log.actorEmail }}</p>
          <time class="mt-0.5 block text-xs tabular-nums opacity-75" :datetime="row.log.createdAt">{{ activityTimeFormat.format(new Date(row.log.createdAt)) }}</time>
          <button type="button" class="activity-icon absolute right-3 top-3" :aria-label="'ดูรายละเอียดกิจกรรม ' + row.log.id" @click="openDetail(row.log, $event)"><Eye class="size-4" aria-hidden="true" /></button>
        </li>
      </ul>
    </template>

    <footer v-if="!invalidDates && data && !error" class="flex flex-wrap items-center justify-between gap-3">
      <p class="text-xs tabular-nums" role="status">แสดง {{ numbers.format(first) }}–{{ numbers.format(last) }} จาก {{ numbers.format(total) }} รายการ</p>
      <nav class="flex flex-wrap items-center gap-1" aria-label="หน้าประวัติการใช้งาน">
        <button type="button" class="activity-icon" :disabled="page <= 1 || loading" aria-label="หน้าก่อนหน้า" @click="page--"><ChevronLeft class="size-4" /></button>
        <template v-for="(number, index) in pageLinks" :key="number">
          <span v-if="index && number - pageLinks[index - 1]! > 1" class="px-1 text-xs" aria-hidden="true">…</span>
          <button type="button" class="activity-icon text-xs font-bold tabular-nums" :aria-current="page === number ? 'page' : undefined"
            :class="{ 'bg-[#00C864] text-[#022C22] font-bold': page === number }" :disabled="loading" @click="page = number">{{ number }}</button>
        </template>
        <button type="button" class="activity-icon" :disabled="page >= pages || loading" aria-label="หน้าถัดไป" @click="page++"><ChevronRight class="size-4" /></button>
      </nav>
      <label class="flex items-center gap-2 text-xs font-semibold">จำนวนต่อหน้า
        <select v-model.number="pageSize" class="activity-control" aria-label="จำนวนต่อหน้า">
          <option v-for="size in [10, 20, 50]" :key="size" :value="size">{{ size }}</option>
        </select>
      </label>
    </footer>

    <dialog ref="drawer" aria-labelledby="activity-detail-title"
      class="fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-full max-w-none border-0 bg-white p-0 text-[#022C22] shadow-2xl backdrop:bg-slate-950/40 dark:bg-[#061811] dark:text-emerald-50 sm:max-w-[25rem]"
      @close="restoreFocus" @click.self="drawer?.close()">
      <div v-if="selected" class="min-h-full">
        <header class="sticky top-0 flex items-center justify-between gap-3 border-b border-current/10 bg-white px-5 py-4 dark:bg-[#061811]">
          <h2 id="activity-detail-title" class="text-lg font-extrabold">รายละเอียดกิจกรรม</h2>
          <button ref="closeButton" type="button" class="activity-icon" aria-label="ปิดรายละเอียดกิจกรรม" @click="drawer?.close()"><X class="size-5" /></button>
        </header>
        <div class="space-y-4 p-5">
          <div class="rounded-xl p-4" :class="describe(selected).color">
            <h3 class="flex items-center gap-2 font-bold"><component :is="describe(selected).icon" class="size-5" aria-hidden="true" />{{ describe(selected).label }}</h3>
          </div>
          <dl class="divide-y divide-current/10">
            <div class="activity-detail"><UserRound class="size-5" aria-hidden="true" /><div><dt>ผู้ดำเนินการ</dt><dd>{{ selected.actorEmail }}</dd></div></div>
            <div class="activity-detail"><CalendarDays class="size-5" aria-hidden="true" /><div><dt>วันที่และเวลา</dt><dd><time :datetime="selected.createdAt">{{ activityTimeFormat.format(new Date(selected.createdAt)) }}</time></dd></div></div>
            <div class="activity-detail"><Layers3 class="size-5" aria-hidden="true" /><div><dt>หมวดหมู่</dt><dd>{{ activityCategory(selected.entity).label }}</dd></div></div>
            <div class="activity-detail"><FileText class="size-5" aria-hidden="true" /><div><dt>รายละเอียดการเปลี่ยนแปลง</dt><dd class="whitespace-pre-wrap">{{ selected.summary }}</dd></div></div>
            <div v-if="selected.relatedUrl" class="activity-detail"><Link2 class="size-5" aria-hidden="true" /><div><dt>ลิงก์ที่เกี่ยวข้อง</dt><dd><a :href="selected.relatedUrl" target="_blank" rel="noopener noreferrer" class="text-emerald-800 underline dark:text-emerald-200">{{ selected.relatedUrl }}</a></dd></div></div>
          </dl>
        </div>
      </div>
    </dialog>
  </section>
</template>

<style scoped>
.activity-control {
  @apply inline-flex min-h-10 min-w-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-emerald-900 dark:bg-[#061811];
}
input[type='search'].activity-control { padding-left: 2.25rem; }
.activity-icon {
  @apply inline-grid size-9 shrink-0 place-items-center rounded-lg border border-slate-200 hover:border-emerald-600 disabled:opacity-40 dark:border-emerald-900;
}
.activity-control:focus-visible, .activity-icon:focus-visible {
  @apply outline outline-2 outline-offset-2 outline-emerald-600;
}
.activity-badge {
  @apply inline-flex max-w-full items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold;
}
.activity-detail {
  @apply flex items-start gap-3 py-3.5 text-sm;
}
.activity-detail > svg { @apply shrink-0 text-emerald-700 dark:text-emerald-300; }
.activity-detail dt { @apply font-bold; }
.activity-detail dd { @apply mt-1 break-words opacity-80 [overflow-wrap:anywhere]; }
</style>
