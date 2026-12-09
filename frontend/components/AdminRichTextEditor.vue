<script setup lang="ts">
import { Bold, Highlighter, Italic, Link2, List, Type } from 'lucide-vue-next'
import { inlineNewsText, safeNewsUrl, type InlineText } from '~/shared/newsBlocks'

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
      const flags = (format.fontWeight === 'bold' ? 'b' : '') + (format.fontStyle === 'italic' ? 'i' : '')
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
  if (range && editor.value?.contains(range.commonAncestorContainer)) selection = range.cloneRange()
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
    <div role="group" aria-label="จัดรูปแบบข้อความ" class="flex flex-wrap items-center gap-1 border-b border-current/10 px-2 py-1">
      <button type="button" :disabled="props.disabled" aria-label="ตัวหนา" title="ตัวหนา" class="rounded-lg p-2 hover:bg-current/10" @mousedown.prevent @click="format('bold')"><Bold class="size-4" /></button>
      <button type="button" :disabled="props.disabled" aria-label="ตัวเอียง" title="ตัวเอียง" class="rounded-lg p-2 hover:bg-current/10" @mousedown.prevent @click="format('italic')"><Italic class="size-4" /></button>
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
      class="max-h-80 overflow-y-auto whitespace-pre-wrap break-words px-3.5 py-2.5 text-sm font-normal outline-none empty:before:pointer-events-none empty:before:text-current/40 empty:before:content-[attr(data-placeholder)] [&_a]:underline [&_ul]:list-disc [&_ul]:pl-5"
      @input="saveInput"
      @beforeinput="(disabled() || (singleLine && ['insertParagraph', 'insertLineBreak'].includes(($event as InputEvent).inputType))) && $event.preventDefault()"
      @mouseup="rememberSelection"
      @keyup="rememberSelection"
      @paste.prevent="pasteText"
      @drop.prevent
      @click.prevent
    />
    <p v-if="limitReached" role="status" class="border-t border-current/10 px-3 py-1.5 text-xs text-red-700 dark:text-red-300">ข้อความและรูปแบบเกินขนาดที่ช่องนี้รองรับ</p>
  </div>
</template>
