<script setup lang="ts">
const confirmAdminAction = useAdminConfirmation()
import { Redo2, Undo2, Save, RefreshCw, ExternalLink, RotateCcw, Plus, ChevronDown, Info } from 'lucide-vue-next'
import { defaultNavbarItems, mergeNavbarConfig, type NavbarConfigData, type NavbarMenuNode } from '~/shared/navbarConfig'
import { notifyContentChanged } from '~/composables/useLiveRefresh'
import { isTypingElement, useUndoHistory } from '~/composables/useUndoHistory'
import { useTheme } from '~/composables/useTheme'
import { useStrapiContent } from '~/composables/useStrapiContent'
import { productPath } from '~/shared/productBlocks'

const { showToast } = useTheme()
const { getProducts } = useStrapiContent()
const form = ref<NavbarConfigData>(mergeNavbarConfig(null))
const loading = ref(true)
const saving = ref(false)
const loadError = ref('')
const saveError = ref('')
const savedFromDb = ref(false)
const { canUndo, canRedo, undo, redo, reset, isDirty } = useUndoHistory(form)

function hydrateProductChildren(items: NavbarMenuNode[], products: any[]) {
  const byCat = new Map<string, { name: string; href: string }[]>()
  for (const p of products || []) {
    const href = productPath(p)
    if (!href || !p.category) continue
    const list = byCat.get(p.category) ?? []
    const shortName = String(p.name || '').replace(/\s*\([^)]*[\u0E00-\u0E7F][^)]*\)\s*/g, ' ').trim() || p.name
    list.push({ name: shortName, href })
    byCat.set(p.category, list)
  }

  function walk(nodes: NavbarMenuNode[]) {
    for (const node of nodes) {
      if (node.categoryKey) {
        const liveProducts = byCat.get(node.categoryKey) || []
        const existingByHref = new Map((node.children || []).map(c => [c.href, c]))
        const merged: NavbarMenuNode[] = []
        // Keep saved order & flags first
        for (const oldChild of node.children || []) {
          const match = liveProducts.find(lp => lp.href === oldChild.href)
          if (match) {
            merged.push({ ...oldChild, label: oldChild.label || match.name })
          }
        }
        // Append any newly added published products not yet in saved children
        for (const lp of liveProducts) {
          if (!existingByHref.has(lp.href)) {
            merged.push({
              id: 'prod-' + lp.href.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, ''),
              label: lp.name,
              href: lp.href,
              visible: true,
              pagePublished: true,
              children: []
            })
          }
        }
        node.children = merged
      }
      if (node.children?.length) walk(node.children)
    }
  }

  walk(items)
}

async function load() {
  loading.value = true
  loadError.value = ''
  try {
    const [res, products] = await Promise.all([
      $fetch<{ data: unknown }>('/api/admin/navbar-config'),
      getProducts().catch(() => [])
    ])
    savedFromDb.value = Boolean(res?.data)
    const merged = mergeNavbarConfig(res?.data)
    hydrateProductChildren(merged.items, products || [])
    form.value = merged
  } catch (err: any) {
    loadError.value = 'โหลดข้อมูลไม่สำเร็จ: ' + (err?.data?.statusMessage || err?.statusMessage || 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้')
    form.value = mergeNavbarConfig(null)
  } finally {
    loading.value = false
    await nextTick()
    reset()
  }
}

function addTopMenu() {
  const id = globalThis.crypto?.randomUUID?.() || 'nav-' + Date.now()
  const shortId = id.replace(/[^a-z0-9]/gi, '').slice(0, 8) || String(Date.now()).slice(-6)
  form.value.items.push({
    id,
    label: 'เมนูใหม่',
    href: `/pages/page-${shortId}`,
    visible: true,
    children: []
  })
}

function resetToDefault() {
  form.value = { items: defaultNavbarItems() }
}

function visibleChildren(children?: NavbarMenuNode[]): NavbarMenuNode[] {
  return (children || []).filter(c => c.visible)
}

const visibleTopItems = computed(() => form.value.items.filter(i => i.visible))

async function save() {
  if (saving.value) return
  saveError.value = ''
  if (!await confirmAdminAction({
    title: 'ยืนยันการบันทึก',
    message: 'บันทึกเมนู Navbar และอัปเดตข้อมูลบนหน้าเว็บใช่หรือไม่?'
  })) return
  saving.value = true
  try {
    await $fetch('/api/admin/navbar-config', {
      method: 'PUT',
      body: { data: { items: form.value.items } }
    })
    savedFromDb.value = true
    showToast('บันทึกเมนู Navbar เรียบร้อยแล้ว แถบเมนูหน้าเว็บจะอัปเดตทันที')
    notifyContentChanged('api::navbar-config.navbar-config')
    emit('saved')
    reset()
  } catch (err: any) {
    saveError.value = 'บันทึกไม่สำเร็จ: ' + (err?.data?.statusMessage || err?.data?.message || err?.statusMessage || 'เกิดข้อผิดพลาด')
  } finally {
    saving.value = false
  }
}

function onKeydown(event: KeyboardEvent) {
  if (!(event.metaKey || event.ctrlKey) || event.altKey || document.querySelector('[role="alertdialog"]')) return
  const key = event.key.toLowerCase()
  const wantsUndo = key === 'z' && !event.shiftKey
  const wantsRedo = (key === 'z' && event.shiftKey) || (key === 'y' && event.ctrlKey && !event.metaKey)
  if (key === 's') {
    event.preventDefault()
    if (!saving.value) save()
    return
  }
  if (!wantsUndo && !wantsRedo) return
  const focused = document.activeElement
  if (isTypingElement(focused) && !(focused instanceof HTMLInputElement && focused.type === 'color')) return
  event.preventDefault()
  ;(wantsUndo ? undo : redo)()
}

function onBeforeUnload(event: BeforeUnloadEvent) {
  if (isDirty()) event.preventDefault()
}

onMounted(() => {
  load()
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('beforeunload', onBeforeUnload)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('beforeunload', onBeforeUnload)
})

const emit = defineEmits<{ back: []; saved: [] }>()
defineExpose({ isDirty })
</script>

<template>
  <div class="space-y-5">
    <AdminEditorHeader hide-back notifications section="การตั้งค่าเว็บไซต์" title="จัดการเมนู Navbar" @back="$emit('back')">
      <template #actions>
        <button type="button" class="p-2 rounded-xl bg-black/5 dark:bg-white/10 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed" :disabled="!canUndo" title="ย้อนกลับ (Ctrl/⌘ + Z)" aria-label="ย้อนกลับ" @click="undo"><Undo2 class="w-4 h-4" /></button>
        <button type="button" class="p-2 rounded-xl bg-black/5 dark:bg-white/10 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed" :disabled="!canRedo" title="ทำซ้ำ (Ctrl/⌘ + Shift + Z หรือ Ctrl + Y)" aria-label="ทำซ้ำ" @click="redo"><Redo2 class="w-4 h-4" /></button>
        <button type="button" class="p-2 rounded-xl bg-black/5 dark:bg-white/10 cursor-pointer" title="โหลดข้อมูลล่าสุด" aria-label="โหลดข้อมูลล่าสุด" :disabled="loading || saving" @click="load"><RefreshCw class="w-4 h-4" :class="loading && 'animate-spin'" /></button>
        <button type="button" class="inline-flex items-center gap-1.5 rounded-xl border border-current/15 px-3 py-2 text-xs font-bold hover:bg-current/5 cursor-pointer" @click="resetToDefault"><RotateCcw class="w-3.5 h-3.5" />ค่าเริ่มต้น</button>
        <a href="/" target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 rounded-xl border border-current/15 px-3 py-2 text-xs font-bold hover:bg-current/5"><ExternalLink class="w-3.5 h-3.5" />ดูหน้าเว็บ</a>
        <button type="button" :disabled="saving || loading" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#00C864] text-[#022C22] hover:bg-[#00b359] font-bold text-xs cursor-pointer shadow-md disabled:opacity-50" title="บันทึก (Ctrl/⌘ + S)" @click="save">
          <Save class="w-4 h-4" />{{ saving ? 'กำลังบันทึก...' : 'บันทึกและเผยแพร่' }}
        </button>
      </template>
    </AdminEditorHeader>
    <div class="mx-auto max-w-7xl space-y-5 px-5 pb-6 sm:px-8 lg:px-10">
      <AdminHowTo tab="navbar" />
      <p class="text-xs opacity-60">{{ loading ? 'กำลังโหลด…' : savedFromDb ? 'แสดงข้อมูลที่บันทึกไว้ในระบบ' : 'ยังไม่เคยบันทึก: แสดงเมนูเริ่มต้นของเว็บ' }}</p>
      <div class="rounded-2xl border border-[#00C864]/25 bg-emerald-500/5 px-4 py-3 text-xs flex items-start gap-2.5">
        <Info class="w-4 h-4 text-[#00A854] dark:text-[#00FF88] shrink-0 mt-0.5" />
        <p class="opacity-85 leading-relaxed">
          <strong>แยก 2 สวิตช์อิสระจากกัน:</strong>
          ปุ่ม <strong>ตา (👁)</strong> = ซ่อน/แสดงเฉพาะบนแถบเมนู Navbar ·
          ปุ่ม <strong>ลูกโลก/กุญแจ (🌐 / 🔒)</strong> = เปิด/ปิดการเข้าถึงหน้าเว็บ (เมื่อล็อก 🔒 จะป้องกันการเข้าผ่าน URL โดยตรงและซ่อนจากลิงก์หน้าอื่นด้วย)
        </p>
      </div>

      <p v-if="loadError" role="alert" class="rounded-xl bg-amber-500/10 border border-amber-500/30 px-3.5 py-2 text-xs font-bold text-amber-700 dark:text-amber-300">{{ loadError }}</p>
      <p v-if="saveError" role="alert" class="rounded-xl bg-red-500/10 border border-red-500/30 px-3.5 py-2 text-xs font-bold text-red-600 dark:text-red-400">{{ saveError }}</p>

      <fieldset :disabled="loading" class="grid grid-cols-[minmax(0,1fr)] gap-5 xl:grid-cols-12 items-start">
        <!-- Left: Recursive Drag & Drop + Visibility Tree -->
        <div class="min-w-0 space-y-4 rounded-2xl border border-emerald-950/10 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#061811] sm:p-6 xl:col-span-7">
          <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-current/10">
            <div>
              <h3 class="text-sm font-extrabold text-[#00A854] dark:text-[#00FF88]">โครงสร้างเมนู Navbar (ลากวาง / เลื่อนขึ้น-ลง / ซ่อน-แสดง)</h3>
              <p class="text-[11px] opacity-60 mt-0.5">รองรับเมนูหลายระดับ (Nested Menu) — คลิกปุ่ม + เพื่อเพิ่มเมนูย่อย</p>
            </div>
            <button
              type="button"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#00C864] text-[#022C22] text-xs font-bold cursor-pointer shadow-sm"
              @click="addTopMenu"
            >
              <Plus class="w-3.5 h-3.5" />
              <span>เพิ่มเมนูหลัก</span>
            </button>
          </div>

          <p class="rounded-xl bg-emerald-500/10 px-3.5 py-2.5 text-xs font-bold text-emerald-900 dark:text-emerald-100">
            วิธีแก้ชื่อ: คลิกที่ชื่อเมนูแล้วพิมพ์ได้เลย (กลุ่มสินค้าและสินค้าอยู่ใต้ "ผลิตภัณฑ์และบริการ" กดลูกศรเปิดดู) แล้วกด "บันทึกและเผยแพร่" ด้านบน แก้ข้อความปุ่ม "ดูผลิตภัณฑ์ทั้งหมด" ได้ที่ปุ่ม "ตั้งค่าเพิ่ม" ของ "ผลิตภัณฑ์และบริการ"
          </p>
          <NavbarMenuTree v-model="form.items" />
        </div>

        <!-- Right: Live Preview -->
        <div class="min-w-0 space-y-4 rounded-2xl border border-emerald-950/10 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#061811] sm:p-6 xl:sticky xl:top-32 xl:col-span-5">
          <div class="flex items-center justify-between border-b border-current/10 pb-3">
            <span class="text-xs font-mono font-bold uppercase tracking-wider text-[#00A854] dark:text-[#00FF88]">ตัวอย่างแถบเมนู (Live Preview)</span>
            <span class="text-[10px] font-mono opacity-55">{{ visibleTopItems.length }} เมนูหลักที่แสดง</span>
          </div>

          <div class="rounded-2xl border border-current/10 bg-[#F8FAFC] dark:bg-[#020c08] p-3 flex flex-wrap items-center gap-1.5">
            <div
              v-for="item in visibleTopItems"
              :key="item.id"
              class="px-3 py-1.5 rounded-xl bg-white dark:bg-[#071c14] border border-current/10 text-xs font-bold inline-flex items-center gap-1 shadow-xs"
            >
              <span>{{ item.label }}</span>
              <ChevronDown v-if="visibleChildren(item.children).length > 0" class="w-3 h-3 opacity-60" />
            </div>
          </div>

          <div class="space-y-2.5 pt-1">
            <div class="text-[11px] font-mono font-bold opacity-60 uppercase">รายละเอียดเมนูย่อยที่เปิดแสดง</div>
            <div v-for="item in visibleTopItems" :key="'tree-' + item.id" class="text-xs space-y-1">
              <div class="font-bold text-[#022C22] dark:text-white">• {{ item.label }}</div>
              <div v-if="visibleChildren(item.children).length > 0" class="pl-4 space-y-1 border-l border-[#00C864]/30">
                <div v-for="sub in visibleChildren(item.children)" :key="sub.id">
                  <div class="opacity-85">↳ {{ sub.label }}</div>
                  <div v-if="visibleChildren(sub.children).length > 0" class="pl-4 space-y-0.5 opacity-70 text-[11px]">
                    <div v-for="child in visibleChildren(sub.children)" :key="child.id">
                      • {{ child.label }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </fieldset>
    </div>
  </div>
</template>
