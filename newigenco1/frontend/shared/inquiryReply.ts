import {
  defaultInquiryEmailTemplate, INQUIRY_LOGO_CONTENT_ID, normalizeInquiryEmailTemplate, readableAccentText, type InquiryEmailTemplate
} from './inquiryEmailTemplate'
import { splitRichText } from './newsBlocks'

export const REPLY_SUBJECT = 'ตอบกลับเรื่องที่คุณสอบถามกับ IGENCO'
export const REPLY_SUBJECT_LIMIT = 200
export const REPLY_MESSAGE_LIMIT = 10000

export const REPLY_PDF_LIMIT = 2 * 1024 * 1024

export function safeReplyLink(input: string) {
  try {
    const url = new URL(input)
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? url.href : ''
  } catch {
    return ''
  }
}
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]!)

const formatLegacyInline = (line: string, html: boolean) => line
  .split(/(\[[^\[\]]+\]\([^\s()]+\)|\*\*[^*]+\*\*|\*[^*]+\*)/g)
  .map(part => {
    const link = part.match(/^\[([^\[\]]+)\]\(([^\s()]+)\)$/)
    if (link) {
      const url = safeReplyLink(link[2]!)
      if (!url) return html ? escapeHtml(part) : part
      return html ? '<a href="' + escapeHtml(url) + '">' + escapeHtml(link[1]!) + '</a>' : link[1] + ' (' + url + ')'
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      const value = part.slice(2, -2)
      return html ? '<strong>' + escapeHtml(value) + '</strong>' : value
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      const value = part.slice(1, -1)
      return html ? '<em>' + escapeHtml(value) + '</em>' : value
    }
    return html ? escapeHtml(part) : part
  }).join('')

const formatInline = (line: string, html: boolean) => splitRichText(line).map(part => {
  if (typeof part === 'string') return formatLegacyInline(part, html)
  const link = safeReplyLink(part.href ?? '')
  if (!html) return link ? part.text + ' (' + link + ')' : part.text
  const style = [
    part.style?.color && 'color:' + part.style.color,
    part.style?.backgroundColor && 'background-color:' + part.style.backgroundColor,
    part.style?.fontWeight && 'font-weight:bold',
    part.style?.fontStyle && 'font-style:italic'
  ].filter(Boolean).join(';')
  const text = escapeHtml(part.text)
  const formatted = style ? '<span style="' + escapeHtml(style) + '">' + text + '</span>' : text
  return link ? '<a href="' + escapeHtml(link) + '">' + formatted + '</a>' : formatted
}).join('')

export function inquiryReplyText(message: string, template = defaultInquiryEmailTemplate) {
  const settings = normalizeInquiryEmailTemplate(template)
  const body = message.trim().split(/\r?\n/)
    .map(line => formatInline(line.replace(/^\s*-\s+/, '• '), false)).join('\n')
  const action = settings.actionLabel ? settings.actionLabel + ': ' + settings.actionUrl : ''
  const signature = settings.signature.split(/\r?\n/).map(line => formatInline(line, false)).join('\n')
  return [settings.heading, body, action, [signature, settings.contactEmail, settings.websiteUrl].filter(Boolean).join('\n')]
    .filter(Boolean).join('\n\n')
}

export type EmailPreviewNode = string | {
  tag: 'div' | 'br' | 'strong' | 'em' | 'ul' | 'li' | 'a' | 'span'
  children: EmailPreviewNode[]
  href?: string
  color?: string
  backgroundColor?: string
}

export function safeEmailTextColor(value: string) {
  if (/^#[0-9a-f]{6}$/i.test(value)) return value
  const rgb = value.match(/^rgb\(\s*(\d{1,3}),\s*(\d{1,3}),\s*(\d{1,3})\s*\)$/)
  if (!rgb) return ''
  const channels = rgb.slice(1).map(Number)
  if (channels.some(channel => channel > 255)) return ''
  return '#' + channels.map(channel => channel.toString(16).padStart(2, '0')).join('')
}

function renderPreviewNode(node: EmailPreviewNode): string {
  if (typeof node === 'string') return escapeHtml(node)
  const children = node.children.map(renderPreviewNode).join('')
  switch (node.tag) {
    case 'br': return '<br>'
    case 'div': return `<div>${children}</div>`
    case 'strong': return `<strong>${children}</strong>`
    case 'em': return `<em>${children}</em>`
    case 'ul': return `<ul>${children}</ul>`
    case 'li': return `<li>${children}</li>`
    case 'span': {
      const color = safeEmailTextColor(node.color || '')
      const background = safeEmailTextColor(node.backgroundColor || '')
      const style = [color && `color:${color}`, background && `background-color:${background}`].filter(Boolean).join(';')
      return style ? `<span style="${style}">${children}</span>` : children
    }
    case 'a': {
      const href = safeReplyLink(node.href || '')
      return href ? `<a href="${escapeHtml(href)}">${children}</a>` : children
    }
  }
}

function buildInquiryEmail(message: string, template: InquiryEmailTemplate, inlineLogo: boolean, previewContent?: EmailPreviewNode[]) {
  const settings = normalizeInquiryEmailTemplate(template)
  const { accentColor, backgroundColor, textColor, headingSize, messageSize } = settings
  const accentText = readableAccentText(accentColor)
  const parts: string[] = []
  let inList = false
  for (const line of message.trim().split(/\r?\n/)) {
    const bullet = line.match(/^\s*-\s+(.+)$/)
    if (bullet) {
      if (!inList) parts.push('<ul>')
      parts.push('<li>' + formatInline(bullet[1]!, true) + '</li>')
      inList = true
    } else {
      if (inList) parts.push('</ul>')
      parts.push(line.trim() ? '<div>' + formatInline(line, true) + '</div>' : '<br>')
      inList = false
    }
  }
  if (inList) parts.push('</ul>')
  const signature = settings.signature.split(/\r?\n/).map(line => formatInline(line, true)).join('<br>')
  const logoSource = inlineLogo ? 'cid:' + INQUIRY_LOGO_CONTENT_ID : settings.logoUrl
  const logo = logoSource
    ? `<img src="${escapeHtml(logoSource)}" width="96" alt="IGENCO" style="display:block;width:96px;max-width:100%;height:auto;margin:0 0 14px;">`
    : ''
  const action = settings.actionLabel
    ? `<p style="margin:24px 0 0;"><a href="${escapeHtml(settings.actionUrl)}" style="display:inline-block;background:${accentColor};color:${accentText};padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:700;">${escapeHtml(settings.actionLabel)}</a></p>`
    : ''
  const contact = [
    settings.contactEmail && `<a style="color:inherit;" href="mailto:${escapeHtml(settings.contactEmail)}">${escapeHtml(settings.contactEmail)}</a>`,
    settings.websiteUrl && `<a style="color:inherit;" href="${escapeHtml(settings.websiteUrl)}">${escapeHtml(new URL(settings.websiteUrl).hostname)}</a>`
  ].filter(Boolean).join(' &nbsp;·&nbsp; ')
  const style = `margin:0;background:${backgroundColor};color:${textColor};font-family:Arial,Tahoma,sans-serif;`
  const table = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${backgroundColor}">
  <tr><td align="center" style="padding:24px 12px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#ffffff" style="max-width:600px;border:1px solid #dce8e1;border-radius:12px;">
      <tr><td style="padding:24px;background:${accentColor};color:${accentText};border-radius:11px 11px 0 0;">
        <h1 style="font-size:${headingSize}px;line-height:1.3;margin:0;">${escapeHtml(settings.heading)}</h1>
        ${settings.tagline ? `<p style="font-size:14px;line-height:1.5;margin:6px 0 0;">${escapeHtml(settings.tagline)}</p>` : ''}
      </td></tr>
      <tr><td style="padding:24px;color:${textColor};font-size:${messageSize}px;line-height:1.65;overflow-wrap:anywhere;">
        ${previewContent ? previewContent.map(renderPreviewNode).join('') : parts.join('')}${action}
      </td></tr>
      <tr><td style="padding:20px 24px;border-top:1px solid #dce8e1;color:${textColor};font-size:14px;line-height:1.6;">
        ${logo}${signature}${contact ? `<div style="margin-top:8px;">${contact}</div>` : ''}
      </td></tr>
    </table>
  </td></tr>
</table>`
  return { style, table, preheader: escapeHtml(settings.preheader) }
}

export function inquiryReplyHtml(message: string, template: InquiryEmailTemplate = defaultInquiryEmailTemplate, inlineLogo = false) {
  const { style, table, preheader } = buildInquiryEmail(message, template, inlineLogo)
  return `<!doctype html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="${style}">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${preheader}</div>
${table}</body></html>`
}

export function inquiryReplyPreviewHtml(message: string, template: InquiryEmailTemplate, previewContent?: EmailPreviewNode[]) {
  const { style, table } = buildInquiryEmail(message, template, false, previewContent)
  return `<div style="${style}">${table}</div>`
}
