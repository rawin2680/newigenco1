<script setup lang="ts">
// กรอบแสดงหน้าเว็บจริงในหลังบ้าน (iframe) ส่งข้อมูลที่กำลังแก้ไปให้หน้า /admin/*-preview วาดด้วย postMessage
// fit: ย่อทั้งหน้าให้พอดีความกว้างกล่อง (ใช้ในแผงด้านขวาของฟอร์ม)
const props = defineProps<{
  src: string
  title: string
  messageType: string
  payload: Record<string, unknown>
  fit?: boolean
  height?: number
  initialViewport?: number
  focusId?: string
}>()
const emit = defineEmits<{ pick: [blockId: string] }>()
const frame = ref<HTMLIFrameElement | null>(null)
const box = ref<HTMLElement | null>(null)
const viewport = ref(props.initialViewport || 1280)
const boxWidth = ref(0)
const frameHeight = computed(() => props.height || 560)
const scale = computed(() => props.fit && boxWidth.value ? Math.min(1, boxWidth.value / viewport.value) : 1)
function send() {
  const theme = document.documentElement.classList.contains('dark')
  frame.value?.contentWindow?.postMessage({
    type: props.messageType, ...JSON.parse(JSON.stringify(props.payload)), theme
  }, window.location.origin)
}
function sendFocus() {
  frame.value?.contentWindow?.postMessage({ type: 'igenco-preview-focus', blockId: props.focusId || '' }, window.location.origin)
}
function ready(event: MessageEvent) {
  if (event.origin !== window.location.origin || event.source !== frame.value?.contentWindow) return
  if (event.data === props.messageType + '-ready') { send(); setTimeout(sendFocus, 400) }
  else if (event.data?.type === 'igenco-preview-pick' && event.data.blockId) emit('pick', String(event.data.blockId))
}
let observer: ResizeObserver | undefined
onMounted(() => {
  window.addEventListener('message', ready)
  if (props.fit && box.value) {
    observer = new ResizeObserver(([entry]) => { boxWidth.value = entry?.contentRect.width || 0 })
    observer.observe(box.value)
  }
})
onBeforeUnmount(() => {
  window.removeEventListener('message', ready)
  observer?.disconnect()
})
watch(() => props.payload, send, { deep: true })
watch(() => props.focusId, sendFocus)
</script>

<template>
  <div class="space-y-3">
    <div class="flex flex-wrap gap-2" aria-label="ขนาดหน้าจอตัวอย่าง">
      <button v-for="device in [{ name: 'มือถือ', width: 390 }, { name: 'แท็บเล็ต', width: 768 }, { name: 'เดสก์ท็อป', width: 1280 }]" :key="device.width"
        type="button" :aria-pressed="viewport === device.width" class="rounded-xl border border-current/15 px-3 py-1.5 text-xs font-bold"
        :class="viewport === device.width ? 'bg-emerald-600 text-white' : ''" @click="viewport = device.width">{{ device.name }}</button>
    </div>
    <p v-if="focusId !== undefined" class="text-[11px] opacity-60">กดส่วนไหนในตัวอย่าง เพื่อไปแก้ส่วนนั้นทางซ้าย</p>
    <div ref="box" class="rounded-xl border border-current/15 bg-white" :class="fit ? 'overflow-hidden' : 'overflow-x-auto'"
      :style="fit ? { height: Math.round(frameHeight * scale) + 'px' } : undefined">
      <iframe ref="frame" :src="src" :title="title" class="block max-w-none origin-top-left"
        :class="(!fit || scale >= 1) && 'mx-auto'"
        :style="{ width: viewport + 'px', height: frameHeight + 'px', transform: scale < 1 ? `scale(${scale})` : undefined }"
        @load="send" />
    </div>
  </div>
</template>
