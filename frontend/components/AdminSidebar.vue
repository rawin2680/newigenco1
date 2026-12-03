<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import {
  ChevronDown,
  Contrast,
  ExternalLink,
  HelpCircle,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  UserCog,
  X
} from 'lucide-vue-next'
import AdminSidebarSubmenu, { type AdminMenuItem } from '~/components/AdminSidebarSubmenu.vue'
import AdminRolesGuide from '~/components/AdminRolesGuide.vue'
import AdminProfileModal from '~/components/AdminProfileModal.vue'

const showRolesGuide = ref(false)
const showProfile = ref(false)

const props = defineProps<{
  items: AdminMenuItem[]
  currentUser: {
    firstname?: string
    lastname?: string
    role?: string
  }
  userRoleLabel: string
}>()

const emit = defineEmits<{
  (e: 'toggle-theme'): void
  (e: 'logout'): void
  (e: 'profile-updated', user: any): void
}>()

const isCollapsed = ref(false)
const isMobileOpen = ref(false)
const expandedIds = ref<Record<string, boolean>>({})

// Persistent Popover state (when collapsed on desktop)
const activePopoverItem = ref<AdminMenuItem | null>(null)
const popoverPos = ref<{ top: number; left: number }>({ top: 80, left: 88 })
const popoverEl = ref<HTMLElement | null>(null)
const triggerRefs = new Map<string, HTMLElement>()
let lastTriggerEl: HTMLElement | null = null

const setTriggerRef = (id: string, el: any) => {
  if (el instanceof HTMLElement) {
    triggerRefs.set(id, el)
  } else {
    triggerRefs.delete(id)
  }
}

const hasChildren = (item: AdminMenuItem) => Array.isArray(item.children) && item.children.length > 0

const isItemHighlighted = (item: AdminMenuItem): boolean => {
  if (item.isActive) return true
  if (item.children) return item.children.some(child => isItemHighlighted(child))
  return false
}

// Keep active parent expanded automatically when in expanded mode
watch(
  () => props.items,
  (list) => {
    for (const item of list) {
      if (hasChildren(item) && isItemHighlighted(item) && expandedIds.value[item.id] === undefined) {
        expandedIds.value[item.id] = true
      }
    }
  },
  { immediate: true, deep: true }
)

const closePopover = (restoreFocus = false) => {
  activePopoverItem.value = null
  if (restoreFocus && lastTriggerEl) {
    nextTick(() => lastTriggerEl?.focus())
  }
}

const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
  closePopover(false)
}

const positionPopoverForTrigger = (el: HTMLElement) => {
  const rect = el.getBoundingClientRect()
  const maxTop = Math.max(16, window.innerHeight - 320)
  popoverPos.value = {
    top: Math.min(Math.max(16, rect.top), maxTop),
    left: rect.right + 12
  }
}

const onMainItemClick = (item: AdminMenuItem, event: MouseEvent) => {
  const target = event.currentTarget as HTMLElement

  if (!hasChildren(item)) {
    closePopover(false)
    item.onSelect?.()
    isMobileOpen.value = false
    return
  }

  // Mobile or Expanded Desktop: Accordion toggle
  if (!isCollapsed.value || window.innerWidth < 1024) {
    expandedIds.value[item.id] = !expandedIds.value[item.id]
    return
  }

  // Collapsed Desktop: Persistent Popover toggle
  if (activePopoverItem.value?.id === item.id) {
    closePopover(false)
    return
  }
  lastTriggerEl = target
  positionPopoverForTrigger(target)
  activePopoverItem.value = item
}

const onSubmenuSelect = () => {
  closePopover(false)
  isMobileOpen.value = false
}

// Close persistent popover on outside click or ESC key
const onDocumentPointerDown = (event: PointerEvent) => {
  if (!activePopoverItem.value) return
  const target = event.target as Node | null
  if (!target) return
  if (popoverEl.value?.contains(target)) return
  const activeTrigger = triggerRefs.get(activePopoverItem.value.id)
  if (activeTrigger?.contains(target)) return
  closePopover(false)
}

const onWindowKeyDown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    if (activePopoverItem.value) {
      closePopover(true)
    } else if (isMobileOpen.value) {
      isMobileOpen.value = false
    }
  }
}

const onWindowResizeOrScroll = () => {
  if (activePopoverItem.value) {
    const el = triggerRefs.get(activePopoverItem.value.id)
    if (el && isCollapsed.value && window.innerWidth >= 1024) {
      positionPopoverForTrigger(el)
    } else {
      closePopover(false)
    }
  }
}

onMounted(() => {
  document.addEventListener('pointerdown', onDocumentPointerDown)
  window.addEventListener('keydown', onWindowKeyDown)
  window.addEventListener('resize', onWindowResizeOrScroll)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocumentPointerDown)
  window.removeEventListener('keydown', onWindowKeyDown)
  window.removeEventListener('resize', onWindowResizeOrScroll)
})
</script>

<template>
  <!-- Mobile Top Bar (< lg) -->
  <div class="lg:hidden sticky top-0 z-40 px-4 py-3 border-b border-[#00C864]/20 bg-white/85 dark:bg-[#03150e]/90 backdrop-blur-xl flex items-center justify-between">
    <NuxtLink to="/" class="flex items-center gap-2.5">
      <span class="w-2.5 h-2.5 rounded-full bg-[#00C864] dark:bg-[#00FF88] shadow-[0_0_10px_#00C864]" />
      <span class="font-display font-extrabold text-base tracking-wider">
        IGENCO<span class="text-[#00C864] dark:text-[#00FF88]">//</span>ADMIN
      </span>
    </NuxtLink>

    <div class="flex items-center gap-2">
      <button
        type="button"
        class="p-2 rounded-xl border border-current/10 hover:bg-[#00C864]/10 cursor-pointer"
        title="สลับโหมดมืด/สว่าง"
        @click="emit('toggle-theme')"
      >
        <Contrast class="w-4 h-4" />
      </button>
      <button
        type="button"
        class="p-2 rounded-xl border border-current/15 bg-black/5 dark:bg-white/5 hover:bg-[#00C864]/15 cursor-pointer"
        aria-label="เปิดเมนูผู้ดูแลระบบ"
        :aria-expanded="isMobileOpen"
        @click="isMobileOpen = !isMobileOpen"
      >
        <X v-if="isMobileOpen" class="w-5 h-5" />
        <Menu v-else class="w-5 h-5" />
      </button>
    </div>
  </div>

  <!-- Mobile Drawer Backdrop -->
  <div
    v-if="isMobileOpen"
    class="lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity duration-200"
    @click="isMobileOpen = false"
  />

  <!-- Sidebar Container (Desktop Sticky + Mobile Slide-over Drawer) -->
  <aside
    :class="[
      'shrink-0 border-r border-[#00C864]/20 bg-white/85 dark:bg-[#03150e]/90 backdrop-blur-2xl flex flex-col justify-between gap-3 transition-[width,transform] duration-300 ease-out z-50',
      'fixed inset-y-0 left-0 w-72 p-4 sm:p-5 lg:static lg:min-h-screen lg:h-auto lg:translate-x-0',
      isMobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0',
      isCollapsed ? 'lg:w-20 lg:px-3' : 'lg:w-72'
    ]"
    aria-label="Admin Navigation"
  >
    <div class="space-y-4 min-h-0 flex-1 flex flex-col">
      <!-- Brand + Collapse Toggle -->
      <div :class="['flex items-center', isCollapsed ? 'lg:justify-center' : 'justify-between']">
        <NuxtLink
          to="/"
          :class="['flex items-center gap-2.5 min-w-0', isCollapsed ? 'lg:hidden' : '']"
        >
          <span class="w-3 h-3 rounded-full bg-[#00C864] dark:bg-[#00FF88] shadow-[0_0_12px_#00C864] shrink-0" />
          <span class="font-display font-extrabold text-lg tracking-wider truncate">
            IGENCO<span class="text-[#00C864] dark:text-[#00FF88]">//</span>ADMIN
          </span>
        </NuxtLink>

        <div class="flex items-center gap-1.5">
          <button
            v-if="!isCollapsed"
            type="button"
            class="hidden lg:flex p-2 rounded-xl border border-current/10 hover:bg-[#00C864]/10 cursor-pointer"
            title="สลับโหมดมืด/สว่าง"
            @click="emit('toggle-theme')"
          >
            <Contrast class="w-4 h-4" />
          </button>
          <button
            type="button"
            class="hidden lg:flex p-2 rounded-xl border border-current/10 hover:bg-[#00C864]/15 hover:text-[#00A854] dark:hover:text-[#00FF88] transition-colors cursor-pointer"
            :title="isCollapsed ? 'ขยายแถบเมนู' : 'ย่อแถบเมนู'"
            :aria-label="isCollapsed ? 'ขยายแถบเมนู' : 'ย่อแถบเมนู'"
            @click="toggleCollapse"
          >
            <PanelLeftOpen v-if="isCollapsed" class="w-4 h-4" />
            <PanelLeftClose v-else class="w-4 h-4" />
          </button>
          <button
            type="button"
            class="lg:hidden p-2 rounded-xl border border-current/10 hover:bg-black/5 cursor-pointer"
            aria-label="ปิดเมนู"
            @click="isMobileOpen = false"
          >
            <X class="w-4 h-4" />
          </button>
        </div>
      </div>

      <!-- User Profile Card (click: จัดการโปรไฟล์) -->
      <button
        type="button"
        :class="[
          'w-full text-left rounded-2xl bg-[#00C864]/10 border border-[#00C864]/25 hover:bg-[#00C864]/20 flex items-center transition-all duration-200 cursor-pointer',
          isCollapsed ? 'lg:justify-center lg:p-2 p-3 gap-3' : 'p-3 gap-3'
        ]"
        :title="isCollapsed ? `${currentUser.firstname} ${currentUser.lastname} (${userRoleLabel}) · จัดการโปรไฟล์` : 'จัดการโปรไฟล์'"
        @click="showProfile = true"
      >
        <div class="w-9 h-9 rounded-xl bg-[#00C864] text-[#022C22] font-extrabold flex items-center justify-center shrink-0">
          {{ (currentUser.firstname || 'A')[0].toUpperCase() }}
        </div>
        <div :class="['min-w-0', isCollapsed ? 'lg:hidden' : '']">
          <div class="text-sm font-bold truncate">
            {{ currentUser.firstname }} {{ currentUser.lastname }}
          </div>
          <div class="text-[11px] font-mono text-[#00A854] dark:text-[#00FF88] font-bold flex items-center gap-1">
            <ShieldCheck class="w-3 h-3 shrink-0" />
            <span class="truncate">{{ userRoleLabel }}</span>
          </div>
        </div>
      </button>

      <!-- Main Navigation List -->
      <nav class="space-y-1 overflow-y-auto lg:overflow-visible pr-0.5 flex-1" role="menubar">
        <div v-for="item in items" :key="item.id">
          <button
            :ref="el => setTriggerRef(item.id, el)"
            type="button"
            role="menuitem"
            :aria-expanded="hasChildren(item) ? Boolean(isCollapsed ? activePopoverItem?.id === item.id : expandedIds[item.id]) : undefined"
            :aria-haspopup="hasChildren(item) ? 'menu' : undefined"
            :title="isCollapsed ? item.label : undefined"
            :class="[
              'relative w-full rounded-xl text-xs sm:text-sm font-bold flex items-center transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00C864]',
              isCollapsed ? 'lg:justify-center lg:px-2 lg:py-2.5 px-3.5 py-2.5 justify-between' : 'justify-between px-3.5 py-2.5',
              isItemHighlighted(item)
                ? 'bg-[#00C864] text-[#022C22] dark:bg-[#00FF88] dark:text-[#020806] shadow-md'
                : 'hover:bg-black/5 dark:hover:bg-white/5 opacity-85 hover:opacity-100'
            ]"
            @click="onMainItemClick(item, $event)"
          >
            <span class="flex items-center gap-3 min-w-0">
              <component :is="item.icon" class="w-4 h-4 shrink-0" />
              <span :class="['truncate', isCollapsed ? 'lg:hidden' : '']">{{ item.label }}</span>
            </span>

            <!-- Collapsed Badge Dot -->
            <span
              v-if="isCollapsed && item.badge !== undefined && item.badge !== null && item.badge !== '' && item.badge !== 0"
              :class="[
                'hidden lg:inline-flex absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 items-center justify-center rounded-full text-[9px] font-mono font-bold shadow',
                item.badgeTone === 'warning' ? 'bg-amber-500 text-white' : 'bg-[#022C22] text-[#00FF88] dark:bg-white dark:text-[#022C22]'
              ]"
            >
              {{ item.badge }}
            </span>

            <!-- Expanded Badge + Chevron -->
            <span :class="['flex items-center gap-1.5 shrink-0', isCollapsed ? 'lg:hidden' : '']">
              <span
                v-if="item.badge !== undefined && item.badge !== null && item.badge !== ''"
                :class="[
                  'px-2 py-0.5 rounded-full text-[11px] font-mono tabular-nums',
                  item.badgeTone === 'warning'
                    ? 'bg-amber-500 text-white'
                    : isItemHighlighted(item)
                      ? 'bg-black/15 text-current'
                      : 'opacity-65'
                ]"
              >
                {{ item.badge }}
              </span>
              <ChevronDown
                v-if="hasChildren(item)"
                :class="[
                  'w-4 h-4 shrink-0 transition-transform duration-250',
                  expandedIds[item.id] ? 'rotate-180' : ''
                ]"
              />
            </span>
          </button>

          <!-- Expanded Mode: Smooth Accordion Submenu -->
          <div
            v-if="hasChildren(item)"
            :class="[
              'grid transition-[grid-template-rows,opacity] duration-250 ease-out',
              isCollapsed ? 'lg:hidden' : '',
              expandedIds[item.id] ? 'grid-rows-[1fr] opacity-100 mt-1' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
            ]"
          >
            <div class="overflow-hidden">
              <AdminSidebarSubmenu
                :items="item.children || []"
                @select="onSubmenuSelect"
              />
            </div>
          </div>
        </div>
      </nav>
    </div>

    <!-- Sticky Bottom Sidebar Actions -->
    <div class="space-y-1.5 pt-3 border-t border-current/10 text-xs shrink-0">
      <div
        :class="[
          'rounded-xl bg-[#00C864]/10 border border-[#00C864]/20 flex items-center',
          isCollapsed ? 'lg:justify-center lg:px-2 lg:py-2 px-3.5 py-2 justify-between' : 'px-3.5 py-2 justify-between'
        ]"
        :title="`สิทธิ์ของคุณ: ${currentUser?.role || 'admin'}`"
      >
        <span :class="['opacity-70', isCollapsed ? 'lg:hidden' : '']">สิทธิ์ของคุณ</span>
        <span class="font-mono font-bold text-[#00A854] dark:text-[#00FF88] truncate">
          {{ isCollapsed ? (currentUser?.role === 'adminsystem' ? 'SYS' : 'ADM') : (currentUser?.role || 'admin') }}
        </span>
      </div>

      <button
        type="button"
        :class="[
          'w-full rounded-xl bg-black/5 dark:bg-white/5 hover:bg-[#00C864]/15 font-semibold flex items-center transition-colors cursor-pointer',
          isCollapsed ? 'lg:justify-center lg:px-2 lg:py-2 px-3.5 py-2 justify-between' : 'px-3.5 py-2 justify-between'
        ]"
        title="เปลี่ยนชื่อ หรือเปลี่ยนรหัสผ่านของคุณ"
        @click="showProfile = true"
      >
        <span :class="[isCollapsed ? 'lg:hidden' : '']">จัดการโปรไฟล์</span>
        <UserCog class="w-3.5 h-3.5 opacity-60 shrink-0" />
      </button>

      <button
        type="button"
        :class="[
          'w-full rounded-xl bg-black/5 dark:bg-white/5 hover:bg-[#00C864]/15 font-semibold flex items-center transition-colors cursor-pointer',
          isCollapsed ? 'lg:justify-center lg:px-2 lg:py-2 px-3.5 py-2 justify-between' : 'px-3.5 py-2 justify-between'
        ]"
        title="อ่านว่าแต่ละตำแหน่งทำอะไรได้บ้าง"
        @click="showRolesGuide = true"
      >
        <span :class="[isCollapsed ? 'lg:hidden' : '']">แต่ละตำแหน่งทำอะไรได้</span>
        <HelpCircle class="w-3.5 h-3.5 opacity-60 shrink-0" />
      </button>

      <NuxtLink
        to="/"
        target="_blank"
        :class="[
          'w-full rounded-xl bg-black/5 dark:bg-white/5 hover:bg-[#00C864]/15 font-semibold flex items-center transition-colors',
          isCollapsed ? 'lg:justify-center lg:px-2 lg:py-2 px-3.5 py-2 justify-between' : 'px-3.5 py-2 justify-between'
        ]"
        title="เปิดดูหน้าเว็บหลัก"
      >
        <span :class="[isCollapsed ? 'lg:hidden' : '']">เปิดดูหน้าเว็บหลัก</span>
        <ExternalLink class="w-3.5 h-3.5 opacity-60 shrink-0" />
      </NuxtLink>

      <button
        type="button"
        :class="[
          'w-full rounded-xl text-red-600 dark:text-red-400 hover:bg-red-500/10 font-bold flex items-center gap-2 transition-colors cursor-pointer',
          isCollapsed ? 'lg:justify-center lg:px-2 lg:py-2 px-3.5 py-2' : 'px-3.5 py-2'
        ]"
        title="ออกจากระบบ"
        @click="emit('logout')"
      >
        <LogOut class="w-4 h-4 shrink-0" />
        <span :class="[isCollapsed ? 'lg:hidden' : '']">ออกจากระบบ</span>
      </button>
    </div>
  </aside>

  <AdminRolesGuide v-model="showRolesGuide" :current-role="currentUser?.role" />
  <AdminProfileModal v-model="showProfile" :current-user="currentUser" @updated="emit('profile-updated', $event)" />

  <!-- Collapsed Mode: Persistent Floating Popover (Teleported to avoid clipping) -->
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 scale-95 -translate-x-1"
      enter-to-class="opacity-100 scale-100 translate-x-0"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 scale-100 translate-x-0"
      leave-to-class="opacity-0 scale-95 -translate-x-1"
    >
      <div
        v-if="isCollapsed && activePopoverItem"
        ref="popoverEl"
        role="menu"
        :aria-label="activePopoverItem.label"
        class="fixed z-[120] w-64 max-h-[75vh] overflow-y-auto p-3 rounded-2xl bg-white/95 dark:bg-[#061f16]/95 backdrop-blur-2xl border border-[#00C864]/25 dark:border-[#00FF88]/25 shadow-[0_18px_45px_rgba(2,44,34,0.18)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.6)] space-y-2"
        :style="{ top: `${popoverPos.top}px`, left: `${popoverPos.left}px` }"
      >
        <div class="flex items-center justify-between px-2 pb-2 border-b border-current/10">
          <div class="flex items-center gap-2 min-w-0">
            <component :is="activePopoverItem.icon" class="w-4 h-4 text-[#00A854] dark:text-[#00FF88] shrink-0" />
            <span class="text-xs font-extrabold truncate text-[#022C22] dark:text-white">
              {{ activePopoverItem.label }}
            </span>
          </div>
          <button
            type="button"
            class="p-1 rounded-lg opacity-60 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            aria-label="ปิดเมนูลอย"
            @click="closePopover(true)"
          >
            <X class="w-3.5 h-3.5" />
          </button>
        </div>

        <AdminSidebarSubmenu
          :items="activePopoverItem.children || []"
          :in-popover="true"
          @select="onSubmenuSelect"
        />
      </div>
    </Transition>
  </Teleport>
</template>
