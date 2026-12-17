<script setup lang="ts">
import { mergeNavbarConfig, type NavbarMenuNode } from '~/shared/navbarConfig'

// ช่องแก้ "ชื่อที่แสดงบนเมนูเว็บ" ของหน้า/รายการหนึ่ง วางไว้ในหน้าแก้ไขของรายการนั้นเอง
// ใช้ข้อมูลชุดเดียวกับหน้า "จัดการเมนู Navbar" จึงซิงก์กันอัตโนมัติ
const props = defineProps<{ href: string; navbarItems?: NavbarMenuNode[] }>()
const emit = defineEmits<{ saved: [] }>()

const node = ref<NavbarMenuNode | null>(null)
const draft = ref('')
const saving = ref(false)
const message = ref('')

function findNode(nodes: NavbarMenuNode[]): NavbarMenuNode | null {
  const all: NavbarMenuNode[] = []
  const walk = (list: NavbarMenuNode[]) => list.forEach(item => { if (item.href === props.href) all.push(item); walk(item.children ?? []) })
  walk(nodes)
  return all.find(item => !item.id.startsWith('nav-')) ?? all[0] ?? null
}

async function load() {
  message.value = ''
  if (props.navbarItems?.length) {
    node.value = findNode(props.navbarItems)
    draft.value = node.value?.label ?? ''
    return
  }
  try {
    const res = await $fetch<{ data: unknown }>('/api/admin/navbar-config')
    node.value = findNode(mergeNavbarConfig(res?.data).items)
    draft.value = node.value?.label ?? ''
  } catch {
    node.value = null
  }
}
watch(() => [props.href, props.navbarItems] as const, load, { immediate: true })

async function save() {
  if (!node.value || saving.value || !draft.value.trim()) return
  saving.value = true
  message.value = ''
  try {
    await $fetch('/api/admin/contact-directory', {
      method: 'PUT',
      body: { section: 'website', action: 'rename-page', id: node.value.id, href: props.href, title: draft.value }
    })
    node.value = { ...node.value, label: draft.value.trim() }
    message.value = 'บันทึกชื่อเมนูแล้ว'
    emit('saved')
  } catch (error) {
    message.value = (error as { data?: { message?: string } }).data?.message || 'บันทึกชื่อเมนูไม่สำเร็จ'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <form v-if="node" class="mx-auto flex w-full max-w-7xl flex-wrap items-end gap-3 border-b border-slate-200/80 bg-slate-50/80 px-5 py-3.5 dark:border-white/10 dark:bg-[#071f16] sm:px-8 lg:px-10" @submit.prevent="save">
    <label class="grid min-w-0 grow gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 sm:max-w-md">
      ชื่อที่แสดงบนเมนูเว็บ
      <input v-model="draft" required maxlength="80" class="min-w-0 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-900 outline-none transition focus:border-[#00A854] dark:border-slate-700 dark:bg-slate-900 dark:text-white">
    </label>
    <button type="submit" :disabled="saving || !draft.trim() || draft.trim() === node.label"
      class="rounded-xl bg-[#00C864] px-4 py-2.5 text-xs font-bold text-[#022C22] shadow-xs transition hover:bg-[#00b359] disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none dark:disabled:bg-slate-800 dark:disabled:text-slate-500 cursor-pointer disabled:cursor-not-allowed">บันทึกชื่อเมนู</button>
    <p v-if="message" role="status" class="text-xs font-semibold text-emerald-700 dark:text-emerald-300">{{ message }}</p>
  </form>
</template>
