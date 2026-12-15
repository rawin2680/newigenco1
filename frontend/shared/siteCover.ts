import { safeNewsUrl } from './newsBlocks'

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

export type CoverPopup = {
  id: string
  title: Record<CoverLocale, string>
  image: string
  startAt: string
  endAt: string
  published: boolean
  updatedAt: string
}

export type SiteCoverData = {
  draft: HeroByLocale
  published: HeroByLocale | null
  publishedAt: string | null
  draftSavedAt: string | null
  popups: CoverPopup[]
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

const text = (value: unknown, max: number) => typeof value === 'string' ? value.trim().slice(0, max) : ''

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
  const src = (raw && typeof raw === 'object' ? raw : null) as Partial<CoverPopup> | null
  if (!src || typeof src.id !== 'string' || !/^[\w-]{4,60}$/.test(src.id)) return null
  const title = (src.title && typeof src.title === 'object' ? src.title : {}) as Partial<Record<CoverLocale, unknown>>
  return {
    id: src.id,
    title: { th: text(title.th, 120), en: text(title.en, 120), zh: text(title.zh, 120) },
    image: safeNewsUrl(src.image),
    startAt: isoOrEmpty(src.startAt),
    endAt: isoOrEmpty(src.endAt),
    published: src.published === true,
    updatedAt: isoOrEmpty(src.updatedAt) || new Date(0).toISOString()
  }
}

export function normalizeCover(raw: unknown): SiteCoverData {
  const src = (raw && typeof raw === 'object' ? raw : {}) as Partial<SiteCoverData>
  return {
    draft: normalizeHero(src.draft),
    published: src.published ? normalizeHero(src.published) : null,
    publishedAt: isoOrEmpty(src.publishedAt) || null,
    draftSavedAt: isoOrEmpty(src.draftSavedAt) || null,
    popups: (Array.isArray(src.popups) ? src.popups : []).flatMap(item => normalizePopup(item) ?? []).slice(0, 50)
  }
}

/** Popup ที่เผยแพร่และอยู่ในช่วงวันที่ที่กำหนด (ไม่ใส่วันที่ = ไม่จำกัดด้านนั้น) */
export function isPopupLive(popup: CoverPopup, now = Date.now()) {
  if (!popup.published || !popup.image) return false
  if (popup.startAt && Date.parse(popup.startAt) > now) return false
  if (popup.endAt && Date.parse(popup.endAt) < now) return false
  return true
}
