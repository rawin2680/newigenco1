export const blockTypes = {
  heading: 'หัวข้อ', paragraph: 'ข้อความ', image: 'รูปภาพ', gallery: 'แกลเลอรี',
  video: 'วิดีโอ / YouTube', table: 'ตาราง', file: 'PDF / ไฟล์',
  highlight: 'ข้อความเน้น', link: 'ปุ่ม / ลิงก์'
}

export type Media = { id?: number; url: string; alt: string; caption: string }
export type ParagraphFormat = {
  alignment?: 'left' | 'center' | 'right'
  lineSpacing?: 'compact' | 'normal' | 'loose'
  paragraphSpacing?: 'compact' | 'normal' | 'loose'
}

const lineSpacing = { compact: '1.4', normal: '1.65', loose: '2' }
const paragraphSpacing = { compact: '0.5rem', normal: '1rem', loose: '1.75rem' }

export function normalizeParagraphFormat(value: unknown): ParagraphFormat | undefined {
  if (!value || typeof value !== 'object') return
  const { alignment, lineSpacing: line, paragraphSpacing: gap } = value as ParagraphFormat
  const format: ParagraphFormat = {}
  if (alignment === 'left' || alignment === 'center' || alignment === 'right') format.alignment = alignment
  if (typeof line === 'string' && Object.hasOwn(lineSpacing, line)) format.lineSpacing = line
  if (typeof gap === 'string' && Object.hasOwn(paragraphSpacing, gap)) format.paragraphSpacing = gap
  if (Object.keys(format).length) return format
}

export function paragraphTextStyle(value?: ParagraphFormat) {
  const format = normalizeParagraphFormat(value)
  return {
    textAlign: format?.alignment,
    maxWidth: format?.alignment ? 'none' : undefined,
    lineHeight: format?.lineSpacing ? lineSpacing[format.lineSpacing] : undefined
  }
}

export function paragraphGapStyle(value?: ParagraphFormat) {
  const gap = normalizeParagraphFormat(value)?.paragraphSpacing
  return gap ? { '--paragraph-gap': paragraphSpacing[gap] } : undefined
}

export type NewsBlock = {
  id: string
  type: keyof typeof blockTypes
  visible: boolean
  data: {
    title: string; text: string; level: 'h2' | 'h3'; url: string
    badge?: string; hideBadge?: boolean
    media: Media[]; columns: string[]; rows: string[][]
    paragraphFormat?: ParagraphFormat
  }
}

export const blankMedia = (): Media => ({ url: '', alt: '', caption: '' })
export const blankBlock = (type: NewsBlock['type']): NewsBlock => ({
  id: globalThis.crypto.randomUUID(), type, visible: true,
  data: { title: '', text: '', level: 'h2', url: '', media: [blankMedia()], columns: ['หัวคอลัมน์'], rows: [['']] }
})

export function safeNewsUrl(value: unknown): string {
  if (typeof value !== 'string') return ''
  const url = value.trim()
  if (/[\x00-\x20\\]/.test(url)) return ''
  if (/^\/(?!\/)/.test(url) || url.startsWith('#') || /^tel:\+?[\d-]{6,20}$/.test(url)) return url
  try {
    const parsed = new URL(url)
    return ['https:', 'http:'].includes(parsed.protocol) && !parsed.username && !parsed.password ? parsed.href : ''
  } catch {
    return ''
  }
}

export function youtubeEmbed(value: string) {
  const url = safeNewsUrl(value)
  if (!/^https?:/.test(url)) return ''
  const parsed = new URL(url)
  const id = parsed.hostname === 'youtu.be' ? parsed.pathname.slice(1)
    : ['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(parsed.hostname)
      ? parsed.searchParams.get('v') || parsed.pathname.match(/^\/(?:embed|shorts)\/([^/]+)$/)?.[1] : ''
  return id && /^[\w-]{11}$/.test(id) ? 'https://www.youtube-nocookie.com/embed/' + id : ''
}

export const RICH_TEXT_SIZES = {
  s1: '0.75em',
  s2: '0.875em',
  s4: '1.2em',
  s5: '1.45em',
  s6: '1.8em'
} as const

export type RichTextSizeCode = keyof typeof RICH_TEXT_SIZES

export type InlineText = {
  tag: 'a' | 'strong' | 'em' | 'span'
  text: string
  href?: string
  style?: { color?: string; backgroundColor?: string; fontWeight?: 'bold'; fontStyle?: 'italic'; fontSize?: string; lineHeight?: string }
}

const richTextToken = /\[\[r\|(b?i?(?:s[1-6])?)\|([0-9a-f]{6})?\|([0-9a-f]{6})?\|([^|\n\]]*)\|([^\n\]]+)\]\]/g

export function splitRichText(text: string): (string | InlineText)[] {
  const parts: (string | InlineText)[] = []
  let offset = 0
  for (const match of text.matchAll(richTextToken)) {
    const value = decodeRichTextToken(match[0])
    if (!value) continue
    parts.push(text.slice(offset, match.index), value)
    offset = match.index + match[0].length
  }
  parts.push(text.slice(offset))
  return parts
}

function decodeRichTextToken(token: string): InlineText | undefined {
  const match = [...token.matchAll(richTextToken)][0]
  if (!match || match[0] !== token) return
  const [, flags, color, background, encodedHref, encodedText] = match
  try {
    const href = safeNewsUrl(decodeURIComponent(encodedHref ?? '')) || undefined
    const sizeMatch = flags?.match(/s[1-6]/)?.[0] as RichTextSizeCode | undefined
    return {
      tag: href ? 'a' : flags?.includes('b') ? 'strong' : flags?.includes('i') ? 'em' : 'span',
      text: decodeURIComponent(encodedText ?? ''),
      href,
      style: {
        color: color ? '#' + color : undefined,
        backgroundColor: background ? '#' + background : undefined,
        fontWeight: flags?.includes('b') ? 'bold' : undefined,
        fontStyle: flags?.includes('i') ? 'italic' : undefined,
        fontSize: sizeMatch ? RICH_TEXT_SIZES[sizeMatch] : undefined,
        lineHeight: sizeMatch ? '1.4' : undefined
      }
    }
  } catch {
    return
  }
}

export function inlineNewsText(text: string): InlineText[] {
  return splitRichText(text).flatMap(segment => {
    if (typeof segment !== 'string') return [segment]
    return segment.split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*|\[[^\]\n]+\]\([^\s)]+\))/g).map((part): InlineText => {
      const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
      if (link) return { tag: 'a', text: link[1]!, href: safeNewsUrl(link[2]) || undefined }
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) return { tag: 'strong', text: part.slice(2, -2) }
      if (part.startsWith('*') && part.endsWith('*') && part.length > 2) return { tag: 'em', text: part.slice(1, -1) }
      return { tag: 'span', text: part }
    })
  })
}

export function editablePageHeading(main: string, highlight: string) {
  const accent = inlineNewsText(highlight).filter(part => part.text).map(part => {
    const style = part.style
    const size = Object.entries(RICH_TEXT_SIZES).find(([, value]) => value === style?.fontSize)?.[0] ?? ''
    const flags = (part.tag === 'strong' || style?.fontWeight ? 'b' : '')
      + (part.tag === 'em' || style?.fontStyle ? 'i' : '') + size
    return `[[r|${flags}|${style?.color?.slice(1) || '008a45'}|${style?.backgroundColor?.slice(1) || ''}|${encodeURIComponent(part.href ?? '')}|${encodeURIComponent(part.text)}]]`
  }).join('')
  return [main, accent].filter(Boolean).join(' ')
}

export function plainFormattedText(text?: string | null) {
  return inlineNewsText(text ?? '').map(part => part.text).join('')
}
export function selectNewsBlocks(blocks: NewsBlock[], coverUrls: string[], mediaUrl: (url: string) => string) {
  const imageUrls = new Set(coverUrls)
  return blocks.flatMap(block => {
    if (!block.visible) return []
    const { data } = block
    switch (block.type) {
      case 'heading': return data.title.trim() ? [block] : []
      case 'paragraph': return data.text.trim() ? [block] : []
      case 'highlight': return data.title.trim() || data.text.trim() ? [block] : []
      case 'link': return safeNewsUrl(data.url) && data.title.trim() ? [block] : []
      case 'table': return data.columns.length && data.rows.some(row => row.some(cell => cell.trim())) ? [block] : []
      case 'video':
        return youtubeEmbed(data.url) || (data.media[0] && mediaUrl(data.media[0].url)) ? [block] : []
      case 'file': return data.media[0] && mediaUrl(data.media[0].url) ? [block] : []
      case 'gallery':
      case 'image': {
        const media = data.media.filter(photo => {
          const url = mediaUrl(photo.url)
          if (!url || imageUrls.has(url)) return false
          imageUrls.add(url)
          return true
        })
        return media.length ? [{ ...block, type: media.length === 1 ? 'image' as const : block.type, data: { ...data, media } }] : []
      }
      default: return []
    }
  })
}
