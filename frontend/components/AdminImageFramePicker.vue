<script setup lang="ts">
// ปุ่ม "จัดตำแหน่งรูปในกรอบ" ใช้ซ้ำได้ทุกจุดที่ใส่รูป: เปิดหน้าต่างเลื่อน/ซูมรูป แล้วส่งลิงก์รูปที่มีค่าตำแหน่ง (#pos=...) กลับไป
// ใช้คู่กับ <FramedImage> ฝั่งหน้าเว็บ ซึ่งอ่านค่าตำแหน่งจากท้ายลิงก์เดียวกัน
const props = withDefaults(defineProps<{
  modelValue: string
  ratio: number
  ratioLabel: string
  frameName: string
  where: string
  defaultFit?: 'cover' | 'contain'
  disabled?: boolean
  buttonClass?: string
}>(), { defaultFit: 'cover', disabled: false, buttonClass: '' })
const emit = defineEmits<{ 'update:modelValue': [url: string] }>()
const open = ref(false)
defineExpose({ open: () => { open.value = true } })
function remove() {
  emit('update:modelValue', '')
  open.value = false
}
function save(url: string) {
  emit('update:modelValue', url)
  open.value = false
}
</script>

<template>
  <button
    v-if="modelValue"
    type="button"
    :disabled="disabled"
    class="inline-flex items-center rounded-xl border border-current/20 px-3 py-1.5 text-xs font-bold hover:bg-current/5 disabled:opacity-50 cursor-pointer"
    :class="buttonClass"
    @click="open = true"
  >จัดตำแหน่งรูปในกรอบ</button>
  <AdminImageFrameDialog
    :open="open"
    :model-value="modelValue"
    :ratio="ratio"
    :ratio-label="ratioLabel"
    :frame-name="frameName"
    :where="where"
    :default-fit="defaultFit"
    confirm-label="บันทึกตำแหน่ง"
    remove-label="ลบรูปนี้"
    @save="save"
    @remove="remove"
    @cancel="open = false"
  />
</template>
