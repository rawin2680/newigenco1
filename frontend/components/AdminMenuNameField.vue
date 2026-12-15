<script setup lang="ts">
import { mergeNavbarConfig, type NavbarMenuNode } from '~/shared/navbarConfig'

// ช่องแก้ "ชื่อที่แสดงบนเมนูเว็บ" ของหน้า/รายการหนึ่ง วางไว้ในหน้าแก้ไขของรายการนั้นเอง
// ใช้ข้อมูลชุดเดียวกับหน้า "จัดการเมนู Navbar" จึงซิงก์กันอัตโนมัติ
const props = defineProps<{ href: string }>()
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
  try {
    const res = await $fetch<{ data: unknown }>('/api/admin/navbar-config')
    node.value = findNode(mergeNavbarConfig(res?.data).items)
    draft.value = node.value?.label ?? ''
  } catch {
    node.value = null
  }
}
watch(() => props.href, load, { immediate: true })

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
  <form v-if="node" class="mx-auto flex w-full max-w-7xl flex-wrap items-end gap-3 border-b border-current/10 bg-emerald-500/[0.04] px-5 py-3 sm:px-8 lg:px-10" @submit.prevent="save">
    <label class="grid min-w-0 grow gap-1 text-sm font-bold sm:max-w-md">
      ชื่อที่แสดงบนเมนูเว็บ
      <input v-model="draft" required maxlength="80" class="min-w-0 rounded-lg border border-current/20 bg-transparent px-3 py-2 font-normal">
    </label>
    <button type="submit" :disabled="saving || !draft.trim() || draft.trim() === node.label"
      class="rounded-lg bg-emerald-700 px-3 py-2 text-sm font-bold text-white disabled:opacity-50">บันทึกชื่อเมนู</button>
    <p v-if="message" role="status" class="text-xs opacity-80">{{ message }}</p>
  </form>
</template>
