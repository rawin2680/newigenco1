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

let disposed = false
let closeAlert: (() => void) | undefined

onMounted(async () => {
  try {
    const { default: Swal } = await import('sweetalert2')
    if (disposed) return
    let popup: HTMLElement | undefined
    const result = await Swal.fire({
      titleText: props.title,
      text: props.message,
      icon: props.destructive ? 'warning' : 'question',
      confirmButtonText: props.confirmLabel || 'ยืนยันการบันทึก',
      cancelButtonText: 'ยกเลิก',
      confirmButtonColor: props.destructive ? '#b91c1c' : '#047857',
      cancelButtonColor: '#475569',
      showCancelButton: true,
      focusCancel: true,
      returnFocus: true,
      reverseButtons: true,
      allowOutsideClick: false,
      keydownListenerCapture: true,
      heightAuto: false,
      customClass: { container: 'igenco-confirmation-container', popup: 'igenco-confirmation-popup' },
      willOpen: element => {
        popup = element
        closeAlert = () => { if (Swal.getPopup() === popup) Swal.close() }
      }
    })
    if (!disposed) emit('resolve', result.isConfirmed)
  } catch {
    if (!disposed) dialog.value?.showModal()
  }
})

onBeforeUnmount(() => {
  disposed = true
  closeAlert?.()
  dialog.value?.close()
})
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
        class="cursor-pointer rounded-xl px-4 py-2 text-xs font-bold"
        :class="destructive ? 'bg-red-700 text-white hover:bg-red-800' : 'bg-[#00C864] text-[#022C22] hover:bg-[#00b359]'"
        @click="emit('resolve', true)"
      >{{ confirmLabel || 'ยืนยันการบันทึก' }}</button>
    </div>
  </dialog>
</template>

<style>
.swal2-container.igenco-confirmation-container {
  z-index: 200;
}

.swal2-popup.igenco-confirmation-popup {
  width: min(26rem, calc(100vw - 2rem));
  padding: 1.25rem;
  border: 1px solid rgb(6 78 59 / 18%);
  border-radius: 1.5rem;
  background: #fbfdfa;
  color: #022c22;
  box-shadow: 0 16px 40px rgb(2 44 34 / 16%);
}

html.dark .swal2-popup.igenco-confirmation-popup {
  background: #0b2419;
  color: #f4fbf7;
  border-color: rgb(167 243 208 / 22%);
}

.igenco-confirmation-popup .swal2-icon {
  box-sizing: border-box;
  justify-self: start;
  width: 2.5rem;
  height: 2.5rem;
  margin: 0 0 0.75rem;
  border: 0;
  border-radius: 0.75rem;
  background: #e2f6eb;
  color: #047857;
}

.igenco-confirmation-popup .swal2-icon.swal2-warning {
  background: #fce8e6;
  color: #b91c1c;
}

.igenco-confirmation-popup .swal2-icon-content {
  font-size: 1.5rem;
  font-weight: 700;
}

.igenco-confirmation-popup .swal2-title {
  padding: 0;
  color: inherit;
  font-size: 1.125rem;
  font-weight: 800;
  line-height: 1.4;
  text-align: start;
}

.igenco-confirmation-popup .swal2-html-container {
  margin: 0.5rem 0 0;
  padding: 0;
  color: inherit;
  font-size: 0.875rem;
  text-align: start;
  overflow-wrap: anywhere;
}

.igenco-confirmation-popup .swal2-actions {
  justify-content: flex-end;
  gap: 0.5rem;
  width: 100%;
  margin: 1rem 0 0;
  padding-top: 0.875rem;
  border-top: 1px solid rgb(6 78 59 / 16%);
}

.igenco-confirmation-popup .swal2-styled {
  min-height: 2.5rem;
  margin: 0;
  padding: 0.5rem 0.875rem;
  border-radius: 0.75rem;
  font-size: 0.8125rem;
  font-weight: 700;
}

.igenco-confirmation-popup .swal2-styled.swal2-cancel {
  border: 1px solid rgb(6 78 59 / 20%);
  background: #edf3ef;
  color: #103a2e;
}

html.dark .igenco-confirmation-popup .swal2-actions {
  border-color: rgb(167 243 208 / 18%);
}

html.dark .igenco-confirmation-popup .swal2-styled.swal2-cancel {
  border-color: rgb(167 243 208 / 24%);
  background: #18392c;
  color: #f4fbf7;
}
</style>
