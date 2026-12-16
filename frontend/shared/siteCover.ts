import { safeNewsUrl } from './newsBlocks'

const text = (value: unknown, max: number) => typeof value === 'string' ? value.trim().slice(0, max) : ''

export type CoverLocale = 'th' | 'en' | 'zh'
export const coverLocales: CoverLocale[] = ['th', 'en', 'zh']

export type HeroCard = { value: string; label: string }
export type HeroText = {
  title: string
  tagline: string
  subtitle: string
  ctaProducts: string
  ctaContact: string
  cards: HeroCard[]
}
export type HeroByLocale = Record<CoverLocale, HeroText>

export const MAX_POPUP_IMAGES = 10

export type CoverPopup = {
  id: string
  title: Record<CoverLocale, string>
  images: string[]
  startAt: string
  endAt: string
  published: boolean
  updatedAt: string
}

export type PopupDisplay = Pick<CoverPopup, 'id' | 'title' | 'images'> & Partial<Pick<CoverPopup, 'updatedAt'>>

export type PublishedPopup = Pick<CoverPopup, 'id' | 'title' | 'images' | 'endAt' | 'updatedAt'> & {
  image: string | undefined
}

export type SiteLogo = { image: string; name: string; sub: Record<CoverLocale, string> }
export const DEFAULT_LOGO_IMAGE = '/images/igenco-logo-3d.png'
export function defaultLogo(): SiteLogo {
  return { image: '', name: 'IGENCO', sub: { th: 'บริษัท ไอเจนโก้ จำกัด', en: 'IGENCO Co., Ltd.', zh: 'IGENCO 有限公司' } }
}
export function normalizeLogo(raw: unknown): SiteLogo {
  const base = defaultLogo()
  const src = (raw && typeof raw === 'object' ? raw : {}) as Partial<SiteLogo>
  const sub = (src.sub && typeof src.sub === 'object' ? src.sub : {}) as Partial<Record<CoverLocale, unknown>>
  return {
    image: safeNewsUrl(src.image),
    name: text(src.name, 40) || base.name,
    sub: { th: text(sub.th, 80) || base.sub.th, en: text(sub.en, 80) || base.sub.en, zh: text(sub.zh, 80) || base.sub.zh }
  }
}

export type HolidayThemeItem = {
  id: string
  name: string
  description: string
  bannerText: string
  accentColor: string
  surfaceGradient: string
  backgroundImage: string
  grayscale: boolean
  isCustom?: boolean
  startAt: string
  endAt: string
}

export type HolidayThemeConfig = {
  activeThemeId: string
  autoSchedule: boolean
  scheduleStartAt: string
  scheduleEndAt: string
  themes: HolidayThemeItem[]
  updatedAt: string | null
}

export type SiteCoverData = {
  logoDraft: SiteLogo
  logo: SiteLogo | null
  draft: HeroByLocale
  published: HeroByLocale | null
  publishedAt: string | null
  draftSavedAt: string | null
  popups: CoverPopup[]
  holidayTheme: HolidayThemeConfig
}

export const COVER_SLUG = 'site-cover'

// ข้อความตั้งต้นของหน้าปก (ตรงกับที่เว็บแสดงอยู่เดิม) ใช้เป็นค่าเริ่มต้นและค่าสำรองเมื่อไม่ได้แก้ไข
export function defaultHeroText(locale: CoverLocale): HeroText {
  if (locale === 'en') {
    return {
      title: 'IGENCO Co., Ltd.',
      tagline: 'Digital Technology for Modern Enterprises',
      subtitle: 'Developing and delivering enterprise software and digital solutions to support management and elevate organizational efficiency.',
      ctaProducts: 'Explore Solutions',
      ctaContact: 'Free Consultation',
      cards: [
        { value: '2010', label: 'Year founded' },
        { value: '4232', label: 'Consultant registration no.' },
        { value: 'BOI', label: 'Investment promotion' },
        { value: 'ISO/IEC 29110', label: 'Software development standard' }
      ]
    }
  }
  if (locale === 'zh') {
    return {
      title: 'IGENCO 有限公司',
      tagline: '面向现代企业的数字科技',
      subtitle: '开发并提供企业级软件与数字化解决方案，助力管理决策并全面提升组织工作效率。',
      ctaProducts: '浏览产品与服务',
      ctaContact: '免费咨询',
      cards: [
        { value: '2010', label: '成立年份' },
        { value: '4232', label: '顾问注册编号' },
        { value: 'BOI', label: '投资促进支持' },
        { value: 'ISO/IEC 29110', label: '软件开发标准' }
      ]
    }
  }
  return {
    title: 'บริษัท ไอเจนโก้ จำกัด',
    tagline: 'เทคโนโลยีดิจิทัล เพื่อองค์กรยุคใหม่',
    subtitle: 'พัฒนาและให้บริการซอฟต์แวร์และโซลูชันดิจิทัล เพื่อสนับสนุนการบริหารจัดการและยกระดับประสิทธิภาพการทำงานขององค์กร',
    ctaProducts: 'เลือกชมสินค้าและบริการ',
    ctaContact: 'ติดต่อขอคำปรึกษา',
    cards: [
      { value: 'พ.ศ. 2553', label: 'ปีก่อตั้งบริษัท' },
      { value: '4232', label: 'เลขทะเบียนที่ปรึกษา' },
      { value: 'BOI', label: 'ได้รับการส่งเสริมการลงทุน' },
      { value: 'ISO/IEC 29110', label: 'มาตรฐานด้านการพัฒนาซอฟต์แวร์' }
    ]
  }
}

export function normalizeHeroText(raw: unknown, locale: CoverLocale): HeroText {
  const base = defaultHeroText(locale)
  const src = (raw && typeof raw === 'object' ? raw : {}) as Partial<HeroText>
  const cards = Array.isArray(src.cards) ? src.cards : []
  return {
    title: text(src.title, 120) || base.title,
    tagline: text(src.tagline, 160) || base.tagline,
    subtitle: text(src.subtitle, 500) || base.subtitle,
    ctaProducts: text(src.ctaProducts, 60) || base.ctaProducts,
    ctaContact: text(src.ctaContact, 60) || base.ctaContact,
    cards: base.cards.map((card, i) => ({
      value: text((cards[i] as HeroCard | undefined)?.value, 40) || card.value,
      label: text((cards[i] as HeroCard | undefined)?.label, 80) || card.label
    }))
  }
}

export function normalizeHero(raw: unknown): HeroByLocale {
  const src = (raw && typeof raw === 'object' ? raw : {}) as Partial<Record<CoverLocale, unknown>>
  return { th: normalizeHeroText(src.th, 'th'), en: normalizeHeroText(src.en, 'en'), zh: normalizeHeroText(src.zh, 'zh') }
}

function isoOrEmpty(value: unknown) {
  if (typeof value !== 'string' || !value) return ''
  const time = Date.parse(value)
  return Number.isFinite(time) ? new Date(time).toISOString() : ''
}

export function normalizePopup(raw: unknown): CoverPopup | null {
  const src = (raw && typeof raw === 'object' ? raw : null) as (Partial<CoverPopup> & { image?: unknown }) | null
  if (!src || typeof src.id !== 'string' || !/^[\w-]{4,60}$/.test(src.id)) return null
  const title = (src.title && typeof src.title === 'object' ? src.title : {}) as Partial<Record<CoverLocale, unknown>>
  return {
    id: src.id,
    title: { th: text(title.th, 120), en: text(title.en, 120), zh: text(title.zh, 120) },
    // Existing records may contain a single image. An explicit empty list means all images were removed.
    images: [...new Set((Array.isArray(src.images) ? src.images : [src.image]).map(safeNewsUrl).filter(Boolean))].slice(0, MAX_POPUP_IMAGES),
    startAt: isoOrEmpty(src.startAt),
    endAt: isoOrEmpty(src.endAt),
    published: src.published === true,
    updatedAt: isoOrEmpty(src.updatedAt) || new Date(0).toISOString()
  }
}

export const DEFAULT_HOLIDAY_THEMES: HolidayThemeItem[] = [
  {
    id: 'normal',
    name: 'ธีมปกติ (มาตรฐาน)',
    description: 'สำหรับใช้งานทั่วไปตลอดปี',
    bannerText: '',
    accentColor: '#00C864',
    surfaceGradient: 'linear-gradient(135deg, #022C22 0%, #065F46 100%)',
    backgroundImage: '',
    grayscale: false,
    isCustom: false,
    startAt: '',
    endAt: ''
  },
  {
    id: 'mourning',
    name: 'ธีมไว้อาลัย',
    description: 'โทนขาวดำ สุภาพ และเรียบง่าย',
    bannerText: 'น้อมรำลึกในพระมหากรุณาธิคุณและร่วมแสดงความอาลัย',
    accentColor: '#64748B',
    surfaceGradient: 'linear-gradient(135deg, #111827 0%, #374151 100%)',
    backgroundImage: '',
    grayscale: true,
    isCustom: false,
    startAt: '',
    endAt: ''
  }
]

function sanitizeHexColor(value: unknown, fallback: string) {
  return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value.trim()) ? value.trim() : fallback
}

export function defaultHolidayThemeConfig(): HolidayThemeConfig {
  return {
    activeThemeId: 'normal',
    autoSchedule: false,
    scheduleStartAt: '',
    scheduleEndAt: '',
    themes: DEFAULT_HOLIDAY_THEMES.map(item => ({ ...item })),
    updatedAt: null
  }
}

export function normalizeHolidayThemeConfig(raw: unknown): HolidayThemeConfig {
  const base = defaultHolidayThemeConfig()
  const src = (raw && typeof raw === 'object' ? raw : {}) as Partial<HolidayThemeConfig>
  const rawThemes = Array.isArray(src.themes) ? src.themes : []
  const byId = new Map<string, Partial<HolidayThemeItem>>()
  for (const item of rawThemes) {
    if (item && typeof item === 'object' && typeof (item as Partial<HolidayThemeItem>).id === 'string') {
      const id = (item as Partial<HolidayThemeItem>).id!.trim()
      if (/^[\w-]{2,40}$/.test(id)) byId.set(id, item as Partial<HolidayThemeItem>)
    }
  }

  const mergedPresets: HolidayThemeItem[] = DEFAULT_HOLIDAY_THEMES.map((preset) => {
    const saved = byId.get(preset.id)
    if (!saved) return { ...preset }
    return {
      ...preset,
      name: text(saved.name, 80) || preset.name,
      description: text(saved.description, 160) || preset.description,
      bannerText: typeof saved.bannerText === 'string' ? text(saved.bannerText, 240) : preset.bannerText,
      accentColor: sanitizeHexColor(saved.accentColor, preset.accentColor),
      backgroundImage: safeNewsUrl(saved.backgroundImage),
      grayscale: typeof saved.grayscale === 'boolean' ? saved.grayscale : preset.grayscale,
      startAt: isoOrEmpty(saved.startAt),
      endAt: isoOrEmpty(saved.endAt)
    }
  })

  const customThemes: HolidayThemeItem[] = []
  for (const [id, saved] of byId.entries()) {
    if (DEFAULT_HOLIDAY_THEMES.some(p => p.id === id)) continue
    if (saved.isCustom !== true) continue
    const name = text(saved.name, 80)
    if (!name) continue
    const accentColor = sanitizeHexColor(saved.accentColor, '#00C864')
    customThemes.push({
      id,
      name,
      description: text(saved.description, 160) || 'ธีมที่กำหนดเอง',
      bannerText: text(saved.bannerText, 240),
      accentColor,
      surfaceGradient: typeof saved.surfaceGradient === 'string' && saved.surfaceGradient.startsWith('linear-gradient(')
        ? saved.surfaceGradient
        : `linear-gradient(135deg, #022C22 0%, ${accentColor} 100%)`,
      backgroundImage: safeNewsUrl(saved.backgroundImage),
      grayscale: saved.grayscale === true,
      isCustom: true,
      startAt: isoOrEmpty(saved.startAt),
      endAt: isoOrEmpty(saved.endAt)
    })
    if (customThemes.length >= 12) break
  }

  const themes = [...mergedPresets, ...customThemes]
  const activeId = typeof src.activeThemeId === 'string' && themes.some(t => t.id === src.activeThemeId)
    ? src.activeThemeId
    : base.activeThemeId

  return {
    activeThemeId: activeId,
    autoSchedule: src.autoSchedule === true,
    scheduleStartAt: isoOrEmpty(src.scheduleStartAt),
    scheduleEndAt: isoOrEmpty(src.scheduleEndAt),
    themes,
    updatedAt: isoOrEmpty(src.updatedAt) || null
  }
}

export function resolveActiveHolidayTheme(config: HolidayThemeConfig, now = Date.now()): HolidayThemeItem {
  const normal = config.themes.find(t => t.id === 'normal') || DEFAULT_HOLIDAY_THEMES[0]!
  if (config.autoSchedule) {
    const scheduled = config.themes.find((t) => {
      if (t.id === 'normal' || (!t.startAt && !t.endAt)) return false
      if (t.startAt && Date.parse(t.startAt) > now) return false
      if (t.endAt && Date.parse(t.endAt) < now) return false
      return true
    })
    if (scheduled) return scheduled
  }
  const active = config.themes.find(t => t.id === config.activeThemeId) || normal
  if (config.autoSchedule && active.id !== 'normal' && (config.scheduleStartAt || config.scheduleEndAt)) {
    if (config.scheduleStartAt && Date.parse(config.scheduleStartAt) > now) return normal
    if (config.scheduleEndAt && Date.parse(config.scheduleEndAt) < now) return normal
  }
  return active
}

export function normalizeCover(raw: unknown): SiteCoverData {
  const src = (raw && typeof raw === 'object' ? raw : {}) as Partial<SiteCoverData>
  return {
    logoDraft: normalizeLogo(src.logoDraft),
    logo: src.logo ? normalizeLogo(src.logo) : null,
    draft: normalizeHero(src.draft),
    published: src.published ? normalizeHero(src.published) : null,
    publishedAt: isoOrEmpty(src.publishedAt) || null,
    draftSavedAt: isoOrEmpty(src.draftSavedAt) || null,
    popups: (Array.isArray(src.popups) ? src.popups : []).flatMap(item => normalizePopup(item) ?? []).slice(0, 50),
    holidayTheme: normalizeHolidayThemeConfig(src.holidayTheme)
  }
}

/** Popup ที่เผยแพร่และอยู่ในช่วงวันที่ที่กำหนด (ไม่ใส่วันที่ = ไม่จำกัดด้านนั้น) */
export function isPopupLive(popup: CoverPopup, now = Date.now()) {
  if (!popup.published || !popup.images.length) return false
  if (popup.startAt && Date.parse(popup.startAt) > now) return false
  if (popup.endAt && Date.parse(popup.endAt) < now) return false
  return true
}
