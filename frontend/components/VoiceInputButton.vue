<script lang="ts">
type Recognition = {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}
let cancelActive: (() => void) | undefined
</script>

<script setup lang="ts">
import { Mic, MicOff } from 'lucide-vue-next'

const { tr } = useSiteText()
const props = defineProps<{ lang?: string; search?: boolean; disabled?: boolean; showLabel?: boolean }>()
const emit = defineEmits<{ transcript: [text: string] }>()
const locale = useState<'th' | 'en' | 'zh'>('site-locale')
const supported = ref(false)
const listening = ref(false)
const finishing = ref(false)
const button = ref<HTMLButtonElement>()
const message = ref('')
const language = computed(() => props.lang || { th: 'th-TH', en: 'en-US', zh: 'zh-CN' }[locale.value ?? 'th'])
const label = computed(() => tr(listening.value ? 'หยุดรับเสียง' : props.search ? 'ค้นหาด้วยเสียง' : 'พิมพ์ด้วยเสียง'))
const statusId = useId()
let BrowserRecognition: (new () => Recognition) | undefined
let recognition: Recognition | undefined
let visibilityObserver: MutationObserver | undefined

onMounted(() => {
  const browser = window as unknown as {
    SpeechRecognition?: new () => Recognition
    webkitSpeechRecognition?: new () => Recognition
  }
  BrowserRecognition = browser.SpeechRecognition || browser.webkitSpeechRecognition
  supported.value = Boolean(BrowserRecognition)
})

function clearSession() {
  visibilityObserver?.disconnect()
  visibilityObserver = undefined
  if (cancelActive === cancel) cancelActive = undefined
  recognition = undefined
  listening.value = false
  finishing.value = false
}

function isAvailable() {
  const element = button.value
  return Boolean(element?.getClientRects().length && !element.matches(':disabled'))
}

function cancel() {
  const current = recognition
  clearSession()
  current?.abort()
}

function toggle(event: MouseEvent) {
  if (!BrowserRecognition || props.disabled || (event.currentTarget as HTMLElement).closest('fieldset:disabled')) return
  if (recognition) {
    if (finishing.value) return
    finishing.value = true
    try {
      recognition.stop()
    } catch {
      cancel()
      message.value = 'หยุดรับเสียงไม่สำเร็จ กรุณาลองอีกครั้ง'
    }
    return
  }
  cancelActive?.()
  message.value = ''
  const current = new BrowserRecognition()
  recognition = current
  cancelActive = cancel
  current.lang = language.value
  current.continuous = false
  current.interimResults = false
  current.onresult = event => {
    if (recognition !== current) return
    if (!isAvailable()) { cancel(); return }
    const text = Array.from(event.results).filter(result => result.isFinal).map(result => result[0]?.transcript ?? '').join(' ').trim()
    if (text) emit('transcript', text)
    else message.value = 'ไม่ได้ยินคำพูด ลองใหม่หรือพิมพ์ได้เลย'
    clearSession()
  }
  current.onerror = event => {
    if (recognition !== current) return
    message.value = event.error === 'not-allowed' || event.error === 'service-not-allowed'
      ? 'ใช้ไมค์ไม่ได้ กรุณาตรวจสิทธิ์ไมโครโฟนในเบราว์เซอร์'
      : event.error === 'no-speech' ? 'ไม่ได้ยินคำพูด ลองพูดอีกครั้ง' : 'รับเสียงไม่สำเร็จ ลองใหม่หรือพิมพ์ได้เลย'
    clearSession()
  }
  current.onend = () => {
    if (recognition === current) {
      message.value = 'ไม่ได้รับข้อความจากเสียง ลองอีกครั้ง'
      clearSession()
    }
  }
  try {
    current.start()
    listening.value = true
    visibilityObserver = new MutationObserver(() => { if (!isAvailable()) cancel() })
    for (let element: HTMLElement | null = button.value ?? null; element; element = element.parentElement) {
      visibilityObserver.observe(element, { attributes: true, attributeFilter: ['style', 'hidden', 'class', 'disabled'] })
    }
  } catch {
    clearSession()
    message.value = 'เริ่มใช้ไมค์ไม่สำเร็จ กรุณาลองอีกครั้ง'
  }
}

watch([language, () => props.disabled], () => { cancel(); message.value = '' })
onBeforeUnmount(cancel)
</script>

<template>
  <span v-if="supported" class="inline-flex align-middle" :class="search ? 'absolute right-1 top-1/2 -translate-y-1/2' : 'relative'">
    <button ref="button" type="button" :disabled="disabled" :aria-label="label" :title="label" :aria-pressed="listening" :aria-busy="finishing"
      :aria-describedby="message || listening ? statusId : undefined"
      class="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-semibold focus-visible:ring-2 focus-visible:ring-emerald-600 disabled:opacity-40"
      :class="listening ? 'bg-red-500/15 text-red-700 dark:text-red-300' : 'text-emerald-800 hover:bg-emerald-500/15 dark:text-emerald-200'"
      @mousedown.prevent @click="toggle">
      <MicOff v-if="listening" class="size-4" aria-hidden="true" />
      <Mic v-else class="size-4" aria-hidden="true" />
      <span v-if="showLabel">{{ label }}</span>
    </button>
    <span v-if="listening || message" :id="statusId" role="status" class="absolute right-0 top-full z-20 mt-1 w-max max-w-56 rounded-lg border border-current/15 bg-white px-2 py-1 text-xs text-[#022C22] shadow-md dark:bg-[#061811] dark:text-white">
      {{ finishing ? tr('กำลังถอดเสียง…') : listening ? tr('กำลังฟัง…') : tr(message) }}
    </span>
  </span>
</template>
