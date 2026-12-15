<script setup lang="ts">
import { X } from 'lucide-vue-next'
import type { CoverLocale } from '~/shared/siteCover'

// Popup วันสำคัญบนหน้าแรก แสดงเมื่อมี Popup ที่เผยแพร่และอยู่ในช่วงวันที่ ปิดแล้วไม่เด้งซ้ำในเซสชันเดียวกัน
const props = defineProps<{
  popup: { id: string; title: Record<CoverLocale, string>; image: string; updatedAt?: string } | null
  locale: CoverLocale
  preview?: boolean
}>()

const dismissed = ref(false)
const key = computed(() => props.popup ? `igenco-popup-${props.popup.id}-${props.popup.updatedAt || ''}` : '')
const visible = computed(() => Boolean(props.popup?.image) && !dismissed.value)
const caption = computed(() => props.popup?.title[props.locale] || props.popup?.title.th || props.popup?.title.en || props.popup?.title.zh || '')

function close() {
  dismissed.value = true
  if (!props.preview && import.meta.client && key.value) sessionStorage.setItem(key.value, '1')
}
onMounted(() => {
  if (!props.preview && key.value && sessionStorage.getItem(key.value)) dismissed.value = true
})
watch(() => props.popup?.id, () => { dismissed.value = false })
watch(() => props.popup?.image, () => { dismissed.value = false })
</script>

<template>
  <Teleport to="body" :disabled="preview">
    <div v-if="visible" class="fixed inset-0 z-[200] grid place-items-center bg-black/60 p-4" role="dialog" aria-modal="true" :aria-label="caption || 'Popup'" @click.self="close">
      <div class="relative w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl">
        <button type="button" aria-label="ปิด" class="absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-full bg-black/55 text-white hover:bg-black/75" @click="close">
          <X class="size-5" aria-hidden="true" />
        </button>
        <img :src="popup!.image" :alt="caption" class="block max-h-[78vh] w-full object-contain">
        <p v-if="caption" class="px-5 py-3 text-center text-sm font-bold text-[#022C22]">{{ caption }}</p>
      </div>
    </div>
  </Teleport>
</template>
