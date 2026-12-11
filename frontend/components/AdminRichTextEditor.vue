<script setup lang="ts">
import { Bold, ChevronDown, Highlighter, Italic, Link2, List, Mic, MicOff, Type } from 'lucide-vue-next'
import { inlineNewsText, RICH_TEXT_SIZES, safeNewsUrl, type InlineText, type RichTextSizeCode } from '~/shared/newsBlocks'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<{
  rows?: number
  maxlength?: number
  disabled?: boolean
  list?: boolean
  links?: boolean
  singleLine?: boolean
}>(), { rows: 3, maxlength: 20000 })
const model = defineModel<string>({ default: '' })
const editor = ref<HTMLDivElement>()
const editingLink = ref(false)
const linkUrl = ref('')
const textColor = ref('#087653')
const highlightColor = ref('#fff2a8')
const limitReached = ref(false)
const sizeSteps = ['s1', 's2', 'normal', 's4', 's5', 's6'] as const
type SizeStep = (typeof sizeSteps)[number]
const sizeLabels: Record<SizeStep, string> = {
  s1: '75%',
  s2: '88%',
  normal: '100%',
  s4: '120%',
  s5: '145%',
  s6: '180%'
}
const activeSize = ref<SizeStep>('normal')
const sizeCodeByValue = new Map<string, RichTextSizeCode>(
  Object.entries(RICH_TEXT_SIZES).map(([k, v]) => [v, k as RichTextSizeCode])
)
// แถบเครื่องมือพับเก็บได้ (จำค่าไว้ทุกช่องในเครื่องนี้) และพิมพ์ด้วยเสียง (Web Speech API ของเบราว์เซอร์)
const TOOLBAR_KEY = 'igenco-admin-rte-toolbar-open'
const toolbarOpen = ref(false)
const voiceSupported = ref(false)
const listening = ref(false)
const voiceError = ref('')
let recognition: any
onMounted(() => {
  try { toolbarOpen.value = localStorage.getItem(TOOLBAR_KEY) === '1' } catch { /* ignore */ }
  voiceSupported.value = Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)
})
function toggleToolbar() {
  toolbarOpen.value = !toolbarOpen.value
  try { localStorage.setItem(TOOLBAR_KEY, toolbarOpen.value ? '1' : '0') } catch { /* ignore */ }
}
function stopVoice() {
  try { recognition?.stop() } catch { /* ignore */ }
  listening.value = false
}
function toggleVoice() {
  if (listening.value) return stopVoice()
  if (!focusSelection()) return
  voiceError.value = ''
  const Ctor = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
  if (!Ctor) return
  recognition = new Ctor()
  recognition.lang = 'th-TH'
  recognition.continuous = true
  recognition.interimResults = false
  recognition.onresult = (event: any) => {
    for (let i = event.resultIndex; i < event.results.length; i++) {
      if (!event.results[i].isFinal) continue
      let text = String(event.results[i][0]?.transcript ?? '').trim()
      if (!text) continue
      if (props.singleLine) text = text.replace(/[\r\n]+/g, ' ')
      if (!focusSelection()) continue
      document.execCommand('insertText', false, text.slice(0, props.maxlength))
      saveInput()
    }
  }
  recognition.onerror = (event: any) => {
    voiceError.value = event?.error === 'not-allowed' || event?.error === 'service-not-allowed'
      ? 'ยังไม่ได้อนุญาตให้ใช้ไมโครโฟน กดไอคอนกุญแจข้างช่องที่อยู่เว็บเพื่ออนุญาต'
      : event?.error === 'no-speech' ? '' : 'พิมพ์ด้วยเสียงไม่สำเร็จ ลองใหม่อีกครั้ง'
    listening.value = false
  }
  recognition.onend = () => { listening.value = false }
  try {
    recognition.start()
    listening.value = true
  } catch {
    listening.value = false
  }
}
onBeforeUnmount(stopVoice)

let selection: Range | undefined
let lastValue: string | undefined

function hexColor(value: string) {
  if (/^#[0-9a-f]{6}$/i.test(value)) return value.slice(1).toLowerCase()
  const rgb = value.match(/^rgb\(\s*(\d{1,3}),\s*(\d{1,3}),\s*(\d{1,3})\s*\)$/)
  return rgb?.slice(1).map(channel => Math.min(255, Number(channel)).toString(16).padStart(2, '0')).join('') ?? ''
}

function renderStoredValue() {
  if (!editor.value || lastValue === model.value) return
  lastValue = model.value
  selection = undefined
  const content = model.value ?? ''
  const listLines = props.list ? content.split('\n') : []
  const hasList = listLines.some(line => line.startsWith('- '))
  function appendInline(parent: HTMLElement, content: string) {
    for (const part of inlineNewsText(content)) {
      if (!part.href && !part.style && part.tag === 'span') {
        parent.append(document.createTextNode(part.text))
        continue
      }
      const child = document.createElement(part.tag === 'a' && !props.links ? 'span' : part.tag)
      child.textContent = part.text
      if (part.href && props.links) child.setAttribute('href', part.href)
      if (part.style) Object.assign(child.style, part.style)
      const sizeCode = part.style?.fontSize ? sizeCodeByValue.get(part.style.fontSize) : undefined
      if (sizeCode) child.dataset.size = sizeCode
      parent.append(child)
    }
  }
  editor.value.replaceChildren()
  if (!hasList) {
    appendInline(editor.value, content)
    return
  }
  let bullets: HTMLUListElement | undefined
  for (const line of listLines) {
    if (line.startsWith('- ')) {
      if (!bullets) {
        bullets = document.createElement('ul')
        editor.value.append(bullets)
      }
      const item = document.createElement('li')
      appendInline(item, line.slice(2))
      bullets.append(item)
    } else {
      bullets = undefined
      const row = document.createElement('div')
      appendInline(row, line)
      if (!row.hasChildNodes()) row.append(document.createElement('br'))
      editor.value.append(row)
    }
  }
}

type InlineFormat = NonNullable<InlineText['style']> & { href?: string }
function encodePart(text: string) {
  return text.replace(/[|%\]]/g, value => encodeURIComponent(value))
}

function serialize(parent: Node, format: InlineFormat = {}): string {
  return [...parent.childNodes].map(node => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent ?? ''
      const sizeCode = format.fontSize ? (sizeCodeByValue.get(format.fontSize) ?? '') : ''
      const flags = (format.fontWeight === 'bold' ? 'b' : '') + (format.fontStyle === 'italic' ? 'i' : '') + sizeCode
      const color = hexColor(format.color ?? '')
      const background = hexColor(format.backgroundColor ?? '')
      if (!flags && !color && !background && !format.href) return text
      return text.split('\n').map(line => line
        ? '[[r|' + flags + '|' + color + '|' + background + '|' + encodePart(format.href ?? '') + '|' + encodePart(line) + ']]'
        : '').join('\n')
    }
    if (!(node instanceof HTMLElement)) return ''
    if (node.tagName === 'BR') return '\n'
    const childFormat = { ...format }
    if (['B', 'STRONG'].includes(node.tagName) || /^(bold|[6-9]00)$/.test(node.style.fontWeight)) childFormat.fontWeight = 'bold'
    if (['EM', 'I'].includes(node.tagName) || node.style.fontStyle === 'italic') childFormat.fontStyle = 'italic'
    if (node.style.color || node.getAttribute('color')) childFormat.color = node.style.color || node.getAttribute('color') || undefined
    if (node.style.backgroundColor) childFormat.backgroundColor = node.style.backgroundColor
    const nodeSize = (node.dataset.size as RichTextSizeCode | undefined) || (node.style.fontSize ? sizeCodeByValue.get(node.style.fontSize) : undefined)
    if (nodeSize && RICH_TEXT_SIZES[nodeSize]) childFormat.fontSize = RICH_TEXT_SIZES[nodeSize]
    if (node.tagName === 'A' && props.links) childFormat.href = safeNewsUrl(node.getAttribute('href')) || undefined
    const content = serialize(node, childFormat)
    if (node.tagName === 'LI') return '- ' + content.replace(/\n+$/, '') + '\n'
    if (node.tagName === 'UL') return '\n' + content + '\n'
    if (['DIV', 'P'].includes(node.tagName)) return '\n' + content.replace(/\n$/, '')
    return content
  }).join('')
}

onMounted(renderStoredValue)
watch(model, renderStoredValue)

function saveInput() {
  if (!editor.value) return
  const serialized = serialize(editor.value)
  const next = props.singleLine ? serialized.replace(/[\r\n]+/g, ' ').trim() : serialized.replace(/^\n|\n$/g, '')
  limitReached.value = next.length > props.maxlength
  if (limitReached.value) {
    lastValue = undefined
    renderStoredValue()
    return
  }
  lastValue = next
  model.value = next
  rememberSelection()
}

function disabled() {
  return props.disabled || !!editor.value?.closest('fieldset:disabled')
}

function rememberSelection() {
  const current = window.getSelection()
  const range = current?.rangeCount ? current.getRangeAt(0) : undefined
  if (range && editor.value?.contains(range.commonAncestorContainer)) {
    selection = range.cloneRange()
    activeSize.value = currentSelectionSize(range.commonAncestorContainer, range)
  }
}

function focusSelection() {
  if (!editor.value || disabled()) return false
  editor.value.focus()
  if (selection && editor.value.contains(selection.commonAncestorContainer)) {
    const current = window.getSelection()
    current?.removeAllRanges()
    current?.addRange(selection)
  }
  return true
}

function format(command: 'bold' | 'italic' | 'insertUnorderedList' | 'foreColor' | 'hiliteColor' | 'createLink', value?: string) {
  if (!focusSelection()) return
  const colorCommand = command === 'foreColor' || command === 'hiliteColor'
  if (colorCommand) document.execCommand('styleWithCSS', false, 'true')
  try {
    document.execCommand(command, false, value)
  } finally {
    if (colorCommand) document.execCommand('styleWithCSS', false, 'false')
  }
  saveInput()
}

function findSizeAncestor(node: Node | null): HTMLElement | null {
  let el: HTMLElement | null = node instanceof HTMLElement ? node : node?.parentElement ?? null
  while (el && el !== editor.value) {
    const code = (el.dataset.size as RichTextSizeCode | undefined) || (el.style.fontSize ? sizeCodeByValue.get(el.style.fontSize) : undefined)
    if (code && RICH_TEXT_SIZES[code]) return el
    el = el.parentElement
  }
  return null
}

function currentSelectionSize(node: Node | null, range?: Range): SizeStep {
  const anc = findSizeAncestor(node)
  if (anc) {
    const code = (anc.dataset.size as RichTextSizeCode | undefined) || (anc.style.fontSize ? sizeCodeByValue.get(anc.style.fontSize) : undefined)
    if (code && RICH_TEXT_SIZES[code]) return code
  }
  if (range) {
    const startAnc = findSizeAncestor(range.startContainer)
    if (startAnc) {
      const code = (startAnc.dataset.size as RichTextSizeCode | undefined) || (startAnc.style.fontSize ? sizeCodeByValue.get(startAnc.style.fontSize) : undefined)
      if (code && RICH_TEXT_SIZES[code]) return code
    }
    const inner = range.cloneContents().querySelector('[data-size]') as HTMLElement | null
    const innerCode = inner?.dataset.size as RichTextSizeCode | undefined
    if (innerCode && RICH_TEXT_SIZES[innerCode]) return innerCode
  }
  return 'normal'
}

function makeSizedSpan(step: SizeStep): HTMLSpanElement {
  const span = document.createElement('span')
  if (step !== 'normal') {
    span.dataset.size = step
    span.style.fontSize = RICH_TEXT_SIZES[step]
    span.style.lineHeight = '1.4'
  }
  return span
}

function stripInnerSizes(root: DocumentFragment | HTMLElement) {
  root.querySelectorAll('[data-size]').forEach((child) => {
    if (child instanceof HTMLElement) {
      delete child.dataset.size
      child.style.fontSize = ''
      child.style.lineHeight = ''
    }
  })
}

function changeFontSize(delta: -1 | 1) {
  if (!focusSelection()) return
  const sel = window.getSelection()
  if (!sel || !sel.rangeCount) return
  const range = sel.getRangeAt(0)
  if (!editor.value?.contains(range.commonAncestorContainer)) return
  if (range.collapsed) return

  const cur = currentSelectionSize(range.commonAncestorContainer, range)
  const idx = sizeSteps.indexOf(cur)
  const next = sizeSteps[Math.min(sizeSteps.length - 1, Math.max(0, idx + delta))] || 'normal'
  activeSize.value = next

  const ancestor = findSizeAncestor(range.commonAncestorContainer)
  const targetSpan = makeSizedSpan(next)

  if (ancestor) {
    const ancCode = ((ancestor.dataset.size as RichTextSizeCode | undefined) || (ancestor.style.fontSize ? sizeCodeByValue.get(ancestor.style.fontSize) : undefined) || 'normal') as SizeStep

    const beforeRange = document.createRange()
    beforeRange.setStart(ancestor, 0)
    beforeRange.setEnd(range.startContainer, range.startOffset)

    const afterRange = document.createRange()
    afterRange.setStart(range.endContainer, range.endOffset)
    afterRange.setEnd(ancestor, ancestor.childNodes.length)

    const beforeFrag = beforeRange.cloneContents()
    const midFrag = range.cloneContents()
    const afterFrag = afterRange.cloneContents()
    stripInnerSizes(midFrag)

    const parent = ancestor.parentNode!
    const frag = document.createDocumentFragment()
    if (beforeFrag.textContent) {
      const bSpan = makeSizedSpan(ancCode)
      bSpan.appendChild(beforeFrag)
      frag.appendChild(bSpan)
    }
    targetSpan.appendChild(midFrag)
    frag.appendChild(targetSpan)
    if (afterFrag.textContent) {
      const aSpan = makeSizedSpan(ancCode)
      aSpan.appendChild(afterFrag)
      frag.appendChild(aSpan)
    }
    parent.replaceChild(frag, ancestor)
  } else {
    const contents = range.extractContents()
    stripInnerSizes(contents)
    targetSpan.appendChild(contents)
    range.insertNode(targetSpan)
  }

  const updated = document.createRange()
  updated.selectNodeContents(targetSpan)
  sel.removeAllRanges()
  sel.addRange(updated)
  selection = updated.cloneRange()
  saveInput()
}

function insertLink() {
  const url = safeNewsUrl(linkUrl.value)
  if (!url || !focusSelection()) return
  if (window.getSelection()?.isCollapsed) {
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.textContent = url
    document.execCommand('insertHTML', false, anchor.outerHTML)
    saveInput()
  } else {
    format('createLink', url)
  }
  editingLink.value = false
}

function pasteText(event: ClipboardEvent) {
  if (disabled()) return
  let text = event.clipboardData?.getData('text/plain') ?? ''
  if (props.singleLine) text = text.replace(/[\r\n]+/g, ' ')
  if (text) document.execCommand('insertText', false, text.slice(0, props.maxlength))
}
</script>

<template>
  <div :class="$attrs.class" class="overflow-hidden rounded-xl border border-current/15 bg-white dark:bg-black/30 focus-within:ring-2 focus-within:ring-emerald-600/40">
    <div class="flex flex-wrap items-center gap-1 border-b border-current/10 px-2 py-1">
      <button type="button" :aria-expanded="toolbarOpen" class="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-bold hover:bg-current/10 cursor-pointer" @mousedown.prevent @click="toggleToolbar">
        <ChevronDown class="size-4 transition-transform" :class="toolbarOpen ? 'rotate-180' : ''" aria-hidden="true" />
        {{ toolbarOpen ? 'ซ่อนเครื่องมือ' : 'เครื่องมือจัดรูปแบบ' }}
      </button>
      <button v-if="voiceSupported" type="button" :disabled="props.disabled" :aria-pressed="listening" :aria-label="listening ? 'หยุดพิมพ์ด้วยเสียง' : 'พิมพ์ด้วยเสียง'" :title="listening ? 'กำลังฟัง… กดเพื่อหยุด' : 'พิมพ์ด้วยเสียง (ภาษาไทย)'"
        class="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-bold cursor-pointer transition-colors"
        :class="listening ? 'bg-red-500 text-white animate-pulse' : 'hover:bg-current/10'" @mousedown.prevent @click="toggleVoice">
        <component :is="listening ? MicOff : Mic" class="size-4" aria-hidden="true" />{{ listening ? 'กำลังฟัง… กดหยุด' : 'พิมพ์ด้วยเสียง' }}
      </button>
    </div>
    <div v-show="toolbarOpen" role="group" aria-label="จัดรูปแบบข้อความ" class="flex flex-wrap items-center gap-1 border-b border-current/10 px-2 py-1">
      <button type="button" :disabled="props.disabled" aria-label="ตัวหนา" title="ตัวหนา" class="rounded-lg p-2 hover:bg-current/10" @mousedown.prevent @click="format('bold')"><Bold class="size-4" /></button>
      <button type="button" :disabled="props.disabled" aria-label="ตัวเอียง" title="ตัวเอียง" class="rounded-lg p-2 hover:bg-current/10" @mousedown.prevent @click="format('italic')"><Italic class="size-4" /></button>
      <div class="inline-flex items-center rounded-lg border border-current/10 bg-black/[0.02] dark:bg-white/5 px-1">
        <button type="button" :disabled="props.disabled" aria-label="ลดขนาดตัวอักษร" title="ลดขนาดตัวอักษร (คลุมข้อความก่อนกด)" class="rounded-md px-1.5 py-1 text-xs font-extrabold hover:bg-current/10 cursor-pointer" @mousedown.prevent @click="changeFontSize(-1)">A-</button>
        <span class="min-w-[2.75rem] text-center text-[11px] font-mono font-bold opacity-75" title="ขนาดตัวอักษรปัจจุบัน">{{ sizeLabels[activeSize] }}</span>
        <button type="button" :disabled="props.disabled" aria-label="เพิ่มขนาดตัวอักษร" title="เพิ่มขนาดตัวอักษร (คลุมข้อความก่อนกด)" class="rounded-md px-1.5 py-1 text-xs font-extrabold hover:bg-current/10 cursor-pointer" @mousedown.prevent @click="changeFontSize(1)">A+</button>
      </div>
      <button v-if="list" type="button" :disabled="props.disabled" aria-label="รายการหัวข้อย่อย" title="รายการหัวข้อย่อย" class="rounded-lg p-2 hover:bg-current/10" @mousedown.prevent @click="format('insertUnorderedList')"><List class="size-4" /></button>
      <button v-if="links" type="button" :disabled="props.disabled" aria-label="แทรกลิงก์" title="แทรกลิงก์" class="rounded-lg p-2 hover:bg-current/10" @mousedown.prevent @click="rememberSelection(); editingLink = !editingLink; linkUrl = ''"><Link2 class="size-4" /></button>
      <label class="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 hover:bg-current/10" title="สีตัวอักษร" @pointerdown="rememberSelection">
        <Type class="size-4" aria-hidden="true" />
        <input v-model="textColor" type="color" :disabled="props.disabled" aria-label="สีตัวอักษร" class="size-5 cursor-pointer" @change="format('foreColor', textColor)">
      </label>
      <label class="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 hover:bg-current/10" title="สีไฮไลต์" @pointerdown="rememberSelection">
        <Highlighter class="size-4" aria-hidden="true" />
        <input v-model="highlightColor" type="color" :disabled="props.disabled" aria-label="สีไฮไลต์" class="size-5 cursor-pointer" @change="format('hiliteColor', highlightColor)">
      </label>
    </div>
    <div v-if="editingLink" class="flex flex-wrap items-center gap-2 border-b border-current/10 p-2">
      <input v-model="linkUrl" aria-label="URL ของลิงก์" placeholder="https://example.com" class="min-w-0 flex-1 rounded-md border border-current/15 bg-transparent px-2 py-1.5 text-sm" @keydown.enter.prevent="insertLink">
      <button type="button" :disabled="!safeNewsUrl(linkUrl)" class="rounded-md bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-40" @click="insertLink">แทรก</button>
      <button type="button" class="p-1.5 text-xs font-bold" @click="editingLink = false">ยกเลิก</button>
    </div>
    <div
      ref="editor"
      v-bind="{ ...$attrs, class: undefined, placeholder: undefined, required: undefined }"
      :contenteditable="!props.disabled"
      :aria-disabled="props.disabled"
      :aria-required="$attrs.required !== undefined"
      :data-placeholder="$attrs.placeholder"
      :style="{ minHeight: (rows * 1.5 + 1.25) + 'rem' }"
      role="textbox"
      :aria-multiline="!singleLine"
      class="max-h-80 overflow-y-auto whitespace-pre-wrap break-words px-3.5 py-2.5 text-sm leading-relaxed font-normal outline-none empty:before:pointer-events-none empty:before:text-current/40 empty:before:content-[attr(data-placeholder)] [&_a]:underline [&_ul]:list-disc [&_ul]:pl-5"
      @input="saveInput"
      @beforeinput="(disabled() || (singleLine && ['insertParagraph', 'insertLineBreak'].includes(($event as InputEvent).inputType))) && $event.preventDefault()"
      @mouseup="rememberSelection"
      @keyup="rememberSelection"
      @paste.prevent="pasteText"
      @drop.prevent
      @click.prevent
    />
    <p v-if="voiceError" role="alert" class="border-t border-current/10 px-3 py-1.5 text-xs text-red-700 dark:text-red-300">{{ voiceError }}</p>
    <p v-if="limitReached" role="status" class="border-t border-current/10 px-3 py-1.5 text-xs text-red-700 dark:text-red-300">ข้อความและรูปแบบเกินขนาดที่ช่องนี้รองรับ</p>
  </div>
</template>
