<script setup lang="ts">
import { Bold, Highlighter, Italic, Link2, List, Type } from 'lucide-vue-next'
import { safeEmailTextColor, safeReplyLink, type EmailPreviewNode } from '~/shared/inquiryReply'

const props = defineProps<{ initialText: string }>()
const emit = defineEmits<{ input: [content: EmailPreviewNode[]] }>()
const editor = ref<HTMLDivElement | null>(null)
const editorId = useId()
const linkPanelOpen = ref(false)
const linkText = ref('')
const linkError = ref('')
const linkInput = ref<HTMLInputElement | null>(null)
let linkSelection: Range | undefined
let colorSelection: Range | undefined
const textColor = ref('#087653')
const highlightColor = ref('#fff2a8')

const tags: Record<string, Exclude<EmailPreviewNode, string>['tag']> = {
  DIV: 'div', P: 'div', BR: 'br', B: 'strong', STRONG: 'strong',
  I: 'em', EM: 'em', UL: 'ul', LI: 'li', A: 'a'
}
const tools = [
  { title: 'ตัวหนา', command: 'bold', icon: Bold },
  { title: 'ตัวเอียง', command: 'italic', icon: Italic },
  { title: 'รายการหัวข้อย่อย', command: 'insertUnorderedList', icon: List }
] as const

function readContent(parent: Node): EmailPreviewNode[] {
  return [...parent.childNodes].flatMap((node): EmailPreviewNode[] => {
    if (node.nodeType === Node.TEXT_NODE) return [node.textContent || '']
    if (!(node instanceof HTMLElement)) return []
    const children = readContent(node)
    const color = safeEmailTextColor(node.style.color || node.getAttribute('color') || '')
    const backgroundColor = safeEmailTextColor(node.style.backgroundColor)
    const formatted: EmailPreviewNode[] = color || backgroundColor
      ? [{ tag: 'span', children, color, backgroundColor }]
      : children
    const tag = tags[node.tagName]
    if (!tag) return formatted
    if (tag === 'a') {
      const href = safeReplyLink(node.getAttribute('href') || '')
      return href ? [{ tag, children: formatted, href }] : formatted
    }
    return [{ tag, children: formatted }]
  })
}

function updatePreview() {
  if (editor.value) {
    const content = editor.value.textContent?.trim() ? readContent(editor.value) : []
    emit('input', content)
  }
}

onMounted(() => {
  if (!editor.value) return
  editor.value.replaceChildren(...props.initialText.split('\n').map(line => {
    const paragraph = document.createElement('div')
    if (line) paragraph.textContent = line
    else paragraph.append(document.createElement('br'))
    return paragraph
  }))
  updatePreview()
})

function selectionInside() {
  const selection = window.getSelection()
  const range = selection?.rangeCount ? selection.getRangeAt(0) : undefined
  return range && editor.value?.contains(range.commonAncestorContainer) ? range : undefined
}

function focusEditor() {
  const input = editor.value
  if (!input) return
  const range = selectionInside()?.cloneRange() || document.createRange()
  if (!selectionInside()) {
    range.selectNodeContents(input)
    range.collapse(false)
  }
  input.focus()
  const selection = window.getSelection()
  selection?.removeAllRanges()
  selection?.addRange(range)
}

function format(command: typeof tools[number]['command']) {
  focusEditor()
  document.execCommand(command)
  updatePreview()
}

function insertTranscript(text: string) {
  focusEditor()
  document.execCommand('insertText', false, text)
  updatePreview()
}

function rememberColorSelection() {
  const selection = selectionInside()
  if (selection) colorSelection = selection.collapsed ? undefined : selection.cloneRange()
}

function applyColor(event: Event, command: 'foreColor' | 'hiliteColor') {
  const color = safeEmailTextColor((event.target as HTMLInputElement).value)
  const input = editor.value
  if (!color || !input || !colorSelection || colorSelection.collapsed ||
      !input.contains(colorSelection.commonAncestorContainer)) return

  input.focus()
  const selection = window.getSelection()
  selection?.removeAllRanges()
  selection?.addRange(colorSelection)
  document.execCommand('styleWithCSS', false, 'true')
  try {
    document.execCommand(command, false, color)
  } finally {
    document.execCommand('styleWithCSS', false, 'false')
  }
  rememberColorSelection()
  updatePreview()
}

function pasteText(event: ClipboardEvent) {
  const text = event.clipboardData?.getData('text/plain') || ''
  if (text) document.execCommand('insertText', false, text.slice(0, 10000))
  updatePreview()
}

async function openLink() {
  focusEditor()
  linkSelection = selectionInside()?.cloneRange()
  linkText.value = ''
  linkError.value = ''
  linkPanelOpen.value = true
  await nextTick()
  linkInput.value?.focus()
}

function insertLink() {
  const url = safeReplyLink(linkText.value.trim())
  if (!url) {
    linkError.value = 'กรุณาใส่ลิงก์ที่ขึ้นต้นด้วย https:// หรือ http://'
    return
  }
  if (!linkSelection || !editor.value?.contains(linkSelection.commonAncestorContainer)) return

  editor.value.focus()
  const selection = window.getSelection()
  selection?.removeAllRanges()
  selection?.addRange(linkSelection)
  if (linkSelection.collapsed) {
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.textContent = url
    document.execCommand('insertHTML', false, anchor.outerHTML)
  } else {
    document.execCommand('createLink', false, url)
  }
  linkPanelOpen.value = false
  updatePreview()
}
</script>

<template>
  <div class="space-y-2">
    <span :id="editorId" class="text-xs font-bold">ข้อความสำหรับลองดูตัวอย่าง</span>
    <div class="rounded-xl border border-current/15 focus-within:ring-2 focus-within:ring-emerald-600/50">
      <div role="group" aria-label="จัดรูปแบบข้อความตัวอย่าง" class="flex flex-wrap gap-1 border-b border-current/10 px-2 py-1.5">
        <button
          v-for="tool in tools"
          :key="tool.command"
          type="button"
          :title="tool.title"
          :aria-label="tool.title"
          class="rounded-lg p-2 hover:bg-current/10 focus-visible:ring-2 focus-visible:ring-emerald-600"
          @mousedown.prevent
          @click="format(tool.command)"
        ><component :is="tool.icon" class="size-4" aria-hidden="true" /></button>
        <button type="button" aria-label="แทรกลิงก์" title="แทรกลิงก์" class="rounded-lg p-2 hover:bg-current/10 focus-visible:ring-2 focus-visible:ring-emerald-600" @mousedown.prevent @click="openLink">
          <Link2 class="size-4" aria-hidden="true" />
        </button>
        <label title="สีตัวอักษรของข้อความที่เลือก" class="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 hover:bg-current/10 focus-within:ring-2 focus-within:ring-emerald-600" @pointerdown="rememberColorSelection">
          <Type class="size-4" aria-hidden="true" />
          <input v-model="textColor" type="color" aria-label="สีตัวอักษรของข้อความที่เลือก" class="size-5 cursor-pointer" @change="applyColor($event, 'foreColor')">
        </label>
        <label title="สีไฮไลต์ของข้อความที่เลือก" class="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 hover:bg-current/10 focus-within:ring-2 focus-within:ring-emerald-600" @pointerdown="rememberColorSelection">
          <Highlighter class="size-4" aria-hidden="true" />
          <input v-model="highlightColor" type="color" aria-label="สีไฮไลต์ของข้อความที่เลือก" class="size-5 cursor-pointer" @change="applyColor($event, 'hiliteColor')">
        </label>
        <VoiceInputButton lang="th-TH" @transcript="insertTranscript" />
      </div>
      <div
        ref="editor"
        contenteditable="true"
        role="textbox"
        aria-multiline="true"
        :aria-labelledby="editorId"
        class="min-h-28 max-h-64 overflow-y-auto break-words px-3 py-2 text-sm leading-relaxed outline-none [&_a]:underline [&_ul]:list-disc [&_ul]:pl-5"
        @input="updatePreview"
        @mouseup="rememberColorSelection"
        @keyup="rememberColorSelection"
        @paste.prevent="pasteText"
        @drop.prevent
        @click.prevent
      />
    </div>
    <div v-if="linkPanelOpen" class="space-y-1">
      <div class="flex flex-wrap gap-2">
        <input ref="linkInput" v-model="linkText" type="url" aria-label="ที่อยู่ลิงก์" placeholder="https://…" class="min-w-0 flex-1 rounded-xl border border-current/15 bg-transparent px-3 py-2 text-sm" @keydown.enter.prevent="insertLink">
        <button type="button" class="rounded-xl bg-current/5 px-3 py-2 text-xs font-bold" @click="insertLink">แทรกลิงก์</button>
        <button type="button" class="text-xs underline" @click="linkPanelOpen = false">ยกเลิก</button>
      </div>
      <p v-if="linkError" role="alert" class="text-xs text-red-700 dark:text-red-300">{{ linkError }}</p>
    </div>
  </div>
</template>
