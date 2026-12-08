export const defaultInquiryEmailTemplate = {
  heading: 'ทีมงาน IGENCO',
  tagline: 'ตอบกลับคำขอปรึกษาและสอบถามข้อมูล',
  preheader: 'ข้อความตอบกลับจากทีมงาน IGENCO',
  signature: 'ทีมงาน IGENCO\nบริษัท ไอเจนโก้ จำกัด',
  contactEmail: 'support@igenco.co.th',
  websiteUrl: 'https://igenco.co.th',
  logoUrl: 'https://newigenco1.vercel.app/images/careers/igenco-logo.png',
  actionLabel: '',
  actionUrl: '',
  accentColor: '#087653',
  backgroundColor: '#eef6f2',
  textColor: '#17362e',
  headingSize: 28,
  messageSize: 16
}

export type InquiryEmailTemplate = typeof defaultInquiryEmailTemplate
export type InquiryEmailTemplateResult = { data: InquiryEmailTemplate; version: string | null }

export const inquiryTemplateTextLimits = {
  heading: 100, tagline: 180, preheader: 150, signature: 600, contactEmail: 254,
  websiteUrl: 500, logoUrl: 500, actionLabel: 60, actionUrl: 500
} as const
export const inquiryTemplateColors = ['accentColor', 'backgroundColor', 'textColor'] as const
export const INQUIRY_LOGO_MAX_BYTES = 512 * 1024
export const INQUIRY_LOGO_CONTENT_ID = 'igenco-inquiry-logo'

export function inquiryLogoMediaId(value: string) {
  const match = value.match(/^\/api\/media\/([1-9]\d{0,8})$/)
  return match ? Number(match[1]) : null
}

export function safeTemplateUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : ''
  } catch {
    return ''
  }
}

export function normalizeInquiryEmailTemplate(raw: unknown): InquiryEmailTemplate {
  const source = raw && typeof raw === 'object' ? raw as Record<string, unknown> : {}
  const result = { ...defaultInquiryEmailTemplate }
  for (const key of Object.keys(inquiryTemplateTextLimits) as (keyof typeof inquiryTemplateTextLimits)[]) {
    const value = source[key]
    if (typeof value === 'string') result[key] = value.trim().slice(0, inquiryTemplateTextLimits[key])
  }
  result.heading ||= defaultInquiryEmailTemplate.heading
  result.signature ||= defaultInquiryEmailTemplate.signature
  if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[a-z]{2,}$/i.test(result.contactEmail)) result.contactEmail = ''
  for (const key of ['websiteUrl', 'actionUrl'] as const) result[key] = safeTemplateUrl(result[key])
  if (!inquiryLogoMediaId(result.logoUrl)) result.logoUrl = safeTemplateUrl(result.logoUrl)
  if (!result.actionLabel || !result.actionUrl) {
    result.actionLabel = ''
    result.actionUrl = ''
  }
  for (const key of inquiryTemplateColors) {
    const color = source[key]
    if (typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color)) result[key] = color
  }
  for (const [key, min, max] of [['headingSize', 18, 36], ['messageSize', 14, 24]] as const) {
    const value = source[key]
    if (typeof value === 'number' && Number.isFinite(value)) result[key] = Math.min(max, Math.max(min, Math.round(value)))
  }
  return result
}

export function readableAccentText(color: string) {
  const [r, g, b] = [1, 3, 5].map(index => {
    const channel = parseInt(color.slice(index, index + 2), 16) / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  const luminance = 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
  return luminance > 0.179 ? '#000000' : '#ffffff'
}
