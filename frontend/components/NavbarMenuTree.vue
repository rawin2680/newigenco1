<script setup lang="ts">
import { ref } from 'vue'
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Eye,
  EyeOff,
  GripVertical,
  Lock,
  Plus,
  Trash2
} from 'lucide-vue-next'
import type { NavbarMenuNode } from '~/shared/navbarConfig'

const props = withDefaults(
  defineProps<{
    depth?: number
    parentHidden?: boolean
    productChildren?: boolean
  }>(),
  {
    depth: 0,
    parentHidden: false
  }
)

const items = defineModel<NavbarMenuNode[]>({ required: true })
const expanded = ref<Record<string, boolean>>({})
const editingId = ref<string | null>(null)
const dragIndex = ref<number | null>(null)
const dropIndex = ref<number | null>(null)

function isExpanded(item: NavbarMenuNode) {
  if (expanded.value[item.id] === undefined) return props.depth === 0
  return expanded.value[item.id]
}

function toggleExpand(item: NavbarMenuNode) {
  expanded.value[item.id] = !isExpanded(item)
}

function move(index: number, dir: -1 | 1) {
  const target = index + dir
  if (target < 0 || target >= items.value.length) return
  const next = [...items.value]
  ;[next[index], next[target]] = [next[target]!, next[index]!]
  items.value = next
}

function toggleVisible(item: NavbarMenuNode) {
  item.visible = !item.visible
}

function hasOwnPage(item: NavbarMenuNode) {
  return Boolean(item.href && item.href !== '/' && !item.href.startsWith('/#') && !item.href.startsWith('/?'))
}

function togglePagePublished(item: NavbarMenuNode) {
  item.pagePublished = item.pagePublished === false
}

function addChild(item: NavbarMenuNode) {
  if (!item.children) item.children = []
  const id = globalThis.crypto?.randomUUID?.() || 'nav-' + Date.now()
  const shortId = id.replace(/[^a-z0-9]/gi, '').slice(0, 8) || String(Date.now()).slice(-6)
  const newNode: NavbarMenuNode = {
    id,
    label: 'เมนูย่อยใหม่',
    href: `/pages/page-${shortId}`,
    visible: true,
    children: []
  }
  item.children.push(newNode)
  expanded.value[item.id] = true
  editingId.value = newNode.id
}

function removeItem(index: number) {
  const next = [...items.value]
  next.splice(index, 1)
  items.value = next
}

function onDragStart(e: DragEvent, index: number) {
  dragIndex.value = index
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', String(index))
  }
}

function onDragOver(e: DragEvent, index: number) {
  if (dragIndex.value === null) return
  e.preventDefault()
  dropIndex.value = index
}

function onDrop(e: DragEvent, index: number) {
  e.preventDefault()
  const from = dragIndex.value
  dragIndex.value = null
  dropIndex.value = null
  if (from === null || from === index) return
  const next = [...items.value]
  const [moved] = next.splice(from, 1)
  if (!moved) return
  next.splice(index, 0, moved)
  items.value = next
}

function onDragEnd() {
  dragIndex.value = null
  dropIndex.value = null
}
</script>

<template>
  <div :class="depth === 0 ? 'space-y-3' : 'space-y-2'">
    <div
      v-for="(item, index) in items"
      :key="item.id"
      draggable="true"
      :class="[
        'rounded-xl border transition-colors',
        dropIndex === index && dragIndex !== index ? 'ring-2 ring-[#00C864] border-[#00C864]' : 'border-current/15',
        !item.visible || parentHidden
          ? 'bg-black/[0.025] dark:bg-white/[0.02] opacity-70'
          : 'bg-white dark:bg-[#061811]'
      ]"
      @dragstart.stop="onDragStart($event, index)"
      @dragover.stop="onDragOver($event, index)"
      @drop.stop="onDrop($event, index)"
      @dragend.stop="onDragEnd"
    >
      <div
        class="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5"
        :class="[
          depth === 0 ? 'rounded-t-xl bg-emerald-50/80 dark:bg-emerald-950/40' : '',
          depth === 0 && !(item.children?.length && isExpanded(item)) ? 'rounded-b-xl' : '',
          item.categoryKey ? 'border-l-2 border-emerald-500/70' : ''
        ]"
      >
        <!-- Drag Handle -->
        <span
          class="p-1.5 rounded-lg bg-black/5 dark:bg-white/10 cursor-grab active:cursor-grabbing opacity-65 hover:opacity-100"
          title="ลากเพื่อจัดลำดับ"
        >
          <GripVertical class="w-3.5 h-3.5" />
        </span>

        <!-- Expand/Collapse if has children -->
        <button
          v-if="item.children && item.children.length > 0"
          type="button"
          class="shrink-0 cursor-pointer rounded-lg p-1 text-emerald-800 hover:bg-emerald-700/10 dark:text-emerald-200"
          :aria-expanded="isExpanded(item)"
          :aria-label="(isExpanded(item) ? 'ซ่อนเมนูย่อยของ ' : 'แสดงเมนูย่อยของ ') + item.label"
          :title="isExpanded(item) ? 'ซ่อนเมนูย่อย' : 'แสดงเมนูย่อย'"
          @click="toggleExpand(item)"
        >
          <ChevronDown
            class="w-4 h-4 transition-transform duration-200"
            :class="{ '-rotate-90': !isExpanded(item) }"
          />
        </button>

        <!-- Label & Href -->
        <div class="min-w-0 flex-1">
          <div v-if="editingId === item.id" class="grid grid-cols-1 gap-2">
            <span class="text-[11px] font-bold opacity-70">ลิงก์ของเมนูนี้ (ไม่ต้องแก้ ถ้าไม่แน่ใจ)</span>
            <input
              v-model="item.href"
              type="text"
              placeholder="/path หรือ /#section"
              class="px-2.5 py-1.5 rounded-lg border border-current/20 bg-white dark:bg-black/40 text-xs font-mono"
            >
            <label v-if="item.id === 'nav-products'" class="sm:col-span-2 block text-[11px] font-bold opacity-80">
              ข้อความปุ่มท้ายเมนูสินค้า (เว้นว่าง = "ดูผลิตภัณฑ์ทั้งหมด" ตามภาษา)
              <input
                v-model="item.viewAllLabel"
                type="text"
                maxlength="80"
                placeholder="ดูผลิตภัณฑ์ทั้งหมด"
                class="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-current/20 bg-white dark:bg-black/40 text-xs font-bold"
              >
            </label>
          </div>
          <div v-else class="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <input
              v-model="item.label"
              type="text"
              maxlength="120"
              placeholder="พิมพ์ชื่อเมนู"
              :aria-label="'ชื่อเมนู ' + (item.label || '')"
              class="min-w-0 w-full max-w-md rounded-lg border border-current/10 bg-transparent px-2 py-1 hover:border-current/30 focus:border-emerald-600 focus:bg-white dark:focus:bg-black/40"
              :class="depth === 0 ? 'text-sm font-extrabold text-emerald-950 dark:text-emerald-100' : 'text-xs font-bold sm:text-sm'"
            >
            <span
              v-if="parentHidden"
              class="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-bold"
            >
              ซ่อนตามเมนูหลัก
            </span>
            <span
              v-else-if="!item.visible"
              class="px-2 py-0.5 rounded-full bg-slate-500/15 text-slate-600 dark:text-slate-300 text-[10px] font-bold"
            >
              ซ่อนบน Navbar
            </span>
            <span
              v-if="hasOwnPage(item) && item.pagePublished === false"
              class="px-2 py-0.5 rounded-full bg-red-500/15 text-red-600 dark:text-red-400 text-[10px] font-bold"
            >
              ปิดการเข้าถึง URL
            </span>
            <span
              v-if="item.categoryKey"
              class="px-2 py-0.5 rounded-full bg-emerald-500/15 text-[#00A854] dark:text-[#00FF88] text-[10px] font-mono font-bold"
            >
              สินค้าอัตโนมัติ
            </span>
            <span v-if="item.href" class="block w-full truncate font-mono text-[11px] opacity-65" :title="item.href">{{ item.href }}</span>
          </div>
        </div>

        <!-- Controls -->
        <div class="ml-auto flex max-w-full flex-wrap items-center justify-end gap-1">
          <button
            type="button"
            class="px-2 py-1 rounded-lg border border-current/15 text-[11px] font-bold hover:bg-current/5 cursor-pointer"
            @click="editingId = editingId === item.id ? null : item.id"
          >
            {{ editingId === item.id ? 'เสร็จ' : 'ตั้งค่าเพิ่ม' }}
          </button>

          <button
            type="button"
            class="p-1.5 rounded-lg border border-current/15 hover:bg-current/5 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
            :disabled="index === 0"
            title="เลื่อนขึ้น"
            @click="move(index, -1)"
          >
            <ArrowUp class="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            class="p-1.5 rounded-lg border border-current/15 hover:bg-current/5 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
            :disabled="index === items.length - 1"
            title="เลื่อนลง"
            @click="move(index, 1)"
          >
            <ArrowDown class="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            :class="[
              'p-1.5 rounded-lg border transition-colors cursor-pointer',
              item.visible
                ? 'border-[#00C864]/40 bg-[#00C864]/15 text-[#00A854] dark:text-[#00FF88]'
                : 'border-current/15 bg-black/5 dark:bg-white/10 opacity-60'
            ]"
            :title="item.visible ? 'คลิกเพื่อซ่อนเฉพาะบน Navbar' : 'คลิกเพื่อแสดงบน Navbar'"
            @click="toggleVisible(item)"
          >
            <Eye v-if="item.visible" class="w-3.5 h-3.5" />
            <EyeOff v-else class="w-3.5 h-3.5" />
          </button>

          <button
            v-if="hasOwnPage(item)"
            type="button"
            :class="[
              'inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-bold transition-colors cursor-pointer',
              item.pagePublished !== false
                ? 'border-sky-500/35 bg-sky-500/10 text-sky-600 dark:text-sky-400'
                : 'border-red-500/35 bg-red-500/15 text-red-600 dark:text-red-400'
            ]"
            :title="item.pagePublished !== false ? 'สถานะ: เผยแพร่หน้าเว็บอยู่ (คลิกเพื่อล็อกไม่ให้เข้าหน้านี้)' : 'สถานะ: ล็อกหน้าเว็บอยู่ (เข้า URL ไม่ได้ — คลิกเพื่อเผยแพร่)'"
            @click="togglePagePublished(item)"
          >
            <BrandIcon name="globe" v-if="item.pagePublished !== false" class="w-3.5 h-3.5" />
            <Lock v-else class="w-3.5 h-3.5" />
            <span>{{ item.pagePublished !== false ? 'เผยแพร่' : 'ล็อกหน้าเว็บ' }}</span>
          </button>

          <button
            v-if="!productChildren"
            type="button"
            class="p-1.5 rounded-lg border border-current/15 hover:bg-[#00C864]/15 hover:text-[#00A854] cursor-pointer"
            title="เพิ่มเมนูย่อย"
            @click="addChild(item)"
          >
            <Plus class="w-3.5 h-3.5" />
          </button>

          <button
            v-if="!item.labelKey"
            type="button"
            class="p-1.5 rounded-lg border border-red-500/20 text-red-500 hover:bg-red-500/10 cursor-pointer"
            title="ลบเมนูนี้"
            @click="removeItem(index)"
          >
            <Trash2 class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <!-- Recursive Nested Children -->
      <div
        v-if="item.children && item.children.length > 0 && isExpanded(item)"
        class="rounded-b-xl border-t border-current/10 bg-slate-50/80 p-2.5 dark:bg-black/15 sm:p-3"
      >
        <div class="ml-1 border-l-2 border-emerald-300 pl-2.5 dark:border-emerald-700 sm:ml-2 sm:pl-3">
          <NavbarMenuTree
            v-model="item.children"
            :depth="depth + 1"
            :parent-hidden="parentHidden || !item.visible"
            :product-children="productChildren || Boolean(item.categoryKey)"
          />
        </div>
      </div>
    </div>
  </div>
</template>
