<script setup lang="ts">
import { ref } from 'vue'

export interface AdminMenuItem {
  id: string
  label: string
  icon?: any
  badge?: number | string
  badgeTone?: 'default' | 'warning' | 'success'
  isActive?: boolean
  onSelect?: () => void
  children?: AdminMenuItem[]
  /** หัวข้อกลุ่มในแถบเมนูหลัก: แสดงหัวข้อและเส้นคั่นเมื่อกลุ่มเปลี่ยน */
  section?: string
}

const props = withDefaults(
  defineProps<{
    items: AdminMenuItem[]
    depth?: number
    inPopover?: boolean
  }>(),
  {
    depth: 0,
    inPopover: false
  }
)

const emit = defineEmits<{
  (e: 'select'): void
}>()

const openNestedIds = ref<Record<string, boolean>>({})

const hasChildren = (item: AdminMenuItem) => Array.isArray(item.children) && item.children.length > 0
// กลุ่มที่มีหน้าย่อย แสดงจำนวนหน้าย่อยเป็นตัวเลขแทนลูกศร
const leafCount = (item: AdminMenuItem): number => hasChildren(item)
  ? (item.children || []).reduce((sum, child) => sum + leafCount(child), 0)
  : 1
const badgeOf = (item: AdminMenuItem) => {
  if (item.badge !== undefined && item.badge !== null && item.badge !== '') return item.badge
  return hasChildren(item) ? leafCount(item) : undefined
}

const handleClick = (item: AdminMenuItem) => {
  if (hasChildren(item)) {
    openNestedIds.value[item.id] = !openNestedIds.value[item.id]
    return
  }
  item.onSelect?.()
  emit('select')
}
</script>

<template>
  <ul
    :class="[
      'space-y-1',
      depth > 0 ? 'pl-3 ml-3 border-l border-[#00C864]/25 dark:border-[#00FF88]/20 mt-1' : ''
    ]"
    role="menu"
  >
    <li v-for="item in items" :key="item.id" role="none">
      <button
        type="button"
        role="menuitem"
        :aria-expanded="hasChildren(item) ? Boolean(openNestedIds[item.id]) : undefined"
        :class="[
          'w-full px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 transition-all duration-200 cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00C864]',
          item.isActive
            ? 'bg-[#00C864]/15 text-[#008A45] dark:bg-[#00FF88]/15 dark:text-[#00FF88] font-bold'
            : 'text-[#022C22]/80 dark:text-[#F4FBF7]/80 hover:bg-black/5 dark:hover:bg-white/5 hover:text-[#022C22] dark:hover:text-white'
        ]"
        @click="handleClick(item)"
      >
        <span class="flex items-center gap-2 min-w-0">
          <span
            v-if="depth === 0"
            :class="[
              'w-1.5 h-1.5 rounded-full shrink-0 transition-colors',
              item.isActive ? 'bg-[#00C864] dark:bg-[#00FF88]' : 'bg-current opacity-30'
            ]"
          />
          <span class="truncate">{{ item.label }}</span>
        </span>

        <span class="flex items-center gap-1.5 shrink-0">
          <span
            v-if="badgeOf(item) !== undefined"
            :class="[
              'px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold tabular-nums',
              item.badgeTone === 'warning'
                ? 'bg-amber-500 text-white'
                : 'bg-black/5 dark:bg-white/10 text-current opacity-75'
            ]"
          >
            {{ badgeOf(item) }}
          </span>
        </span>
      </button>

      <!-- Recursive Multi-Level Submenu Accordion -->
      <div
        v-if="hasChildren(item)"
        :class="[
          'grid transition-[grid-template-rows,opacity] duration-250 ease-out',
          openNestedIds[item.id] ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
        ]"
      >
        <div class="overflow-hidden">
          <AdminSidebarSubmenu
            :items="item.children || []"
            :depth="depth + 1"
            :in-popover="inPopover"
            @select="emit('select')"
          />
        </div>
      </div>
    </li>
  </ul>
</template>
