<script setup lang="ts">
import { ShieldAlert } from 'lucide-vue-next'

const props = defineProps<{
  title: string
  message: string
  confirmLabel?: string
  destructive?: boolean
}>()
const emit = defineEmits<{ resolve: [confirmed: boolean] }>()
const dialog = ref<HTMLDialogElement | null>(null)
const titleId = useId()
const descriptionId = useId()

onMounted(() => dialog.value?.showModal())
onBeforeUnmount(() => dialog.value?.close())
</script>

<template>
  <dialog
    ref="dialog"
    role="alertdialog"
    :aria-labelledby="titleId"
    :aria-describedby="descriptionId"
    class="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl border border-current/10 bg-white p-6 text-[#022C22] shadow-2xl backdrop:bg-black/70 dark:bg-[#03150e] dark:text-white"
    @cancel.prevent="emit('resolve', false)"
  >
    <div class="flex items-center gap-3">
      <ShieldAlert class="size-5 shrink-0" :class="props.destructive ? 'text-red-600 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-300'" aria-hidden="true" />
      <h2 :id="titleId" class="text-base font-extrabold">{{ title }}</h2>
    </div>
    <p :id="descriptionId" class="mt-3 break-words text-sm opacity-80">{{ message }}</p>
    <div class="mt-5 flex flex-wrap justify-end gap-2">
      <button type="button" autofocus class="cursor-pointer rounded-xl bg-current/5 px-4 py-2 text-xs font-bold" @click="emit('resolve', false)">ยกเลิก</button>
      <button
        type="button"
        class="cursor-pointer rounded-xl px-4 py-2 text-xs font-bold text-white"
        :class="destructive ? 'bg-red-700 hover:bg-red-800' : 'bg-emerald-700 hover:bg-emerald-800'"
        @click="emit('resolve', true)"
      >{{ confirmLabel || 'ยืนยันการบันทึก' }}</button>
    </div>
  </dialog>
</template>
