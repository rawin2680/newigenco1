import { sanitizeBody } from './html'
import { toMedia } from './cms'

/**
 * Strapi 5 REST JSON → the site types in shared/types/cms.ts.
 * Raw input is untyped CMS JSON; every field is defensive because editors can leave things empty.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Raw = any

const str = (v: unknown): string | undefined => (typeof v === 'string' && v.trim() ? v : undefined)
const num = (v: unknown, d = 0): number => (typeof v === 'number' ? v : d)
const list = (v: unknown): Raw[] => (Array.isArray(v) ? v : [])

export function normalizeSeo(raw: Raw): Seo {
  return {
    metaTitle: str(raw?.metaTitle),
    metaDescription: str(raw?.metaDescription),
    ogImage: toMedia(raw?.ogImage),
    canonicalUrl: str(raw?.canonicalUrl),
    noindex: raw?.noindex === true,
  }
}

export function normalizeLink(raw: Raw): Link {
  return { label: raw?.label ?? '', url: raw?.url ?? '' }
}

export function normalizeCategory(raw: Raw): Category {
  return { name: raw.name, slug: raw.slug, description: str(raw.description), order: num(raw.order) }
}

export function normalizeClient(raw: Raw): ClientLogo {
  return {
    name: raw.name,
    logo: toMedia(raw.logo),
    sector: str(raw.sector),
    showOnHome: raw.showOnHome === true,
    productSlugs: list(raw.products).map(p => p.slug).filter(Boolean),
  }
}

export function normalizeProductCard(raw: Raw): ProductCard {
  return {
    name: raw.name,
    altName: str(raw.altName),
    slug: raw.slug,
    tagline: str(raw.tagline),
    summary: str(raw.summary),
    categorySlug: raw.category?.slug ?? '',
    cover: toMedia(raw.cover),
    logo: toMedia(raw.logo),
    order: num(raw.order),
    featured: raw.featured === true,
  }
}

export function normalizeProduct(raw: Raw): Product {
  return {
    ...normalizeProductCard(raw),
    body: sanitizeBody(raw.body),
    features: list(raw.features).map(f => ({ title: f.title, description: str(f.description) })),
    gallery: list(raw.gallery).map(toMedia).filter((m): m is Media => !!m),
    clients: list(raw.clients).map(normalizeClient),
    award: str(raw.award),
    seo: normalizeSeo(raw.seo),
  }
}

/** Strapi `date` is already `YYYY-MM-DD`; keep only the date part if a datetime slips in. */
const day = (v: unknown): string => (typeof v === 'string' ? v.slice(0, 10) : '')

export function normalizePostCard(raw: Raw): PostCard {
  return {
    title: raw.title,
    slug: raw.slug,
    publishedDate: day(raw.publishedDate),
    excerpt: str(raw.excerpt),
    cover: toMedia(raw.cover),
  }
}

export function normalizePost(raw: Raw): Post {
  return { ...normalizePostCard(raw), body: sanitizeBody(raw.body), seo: normalizeSeo(raw.seo) }
}

export function normalizePage(raw: Raw): CmsPage {
  return { title: raw.title, slug: raw.slug, body: sanitizeBody(raw.body), seo: normalizeSeo(raw.seo) }
}

export function normalizeSettings(raw: Raw): SiteSettings {
  return {
    companyName: raw.companyName ?? '',
    companyNameEn: raw.companyNameEn ?? '',
    taxId: raw.taxId ?? '',
    address: raw.address ?? '',
    phones: list(raw.phones).map(normalizeLink),
    emails: list(raw.emails).map(normalizeLink),
    socials: list(raw.socials).map(normalizeLink),
    logo: toMedia(raw.logo),
    defaultOgImage: toMedia(raw.defaultOgImage),
  }
}

export function normalizeHome(raw: Raw): HomeContent {
  return {
    heroEyebrow: raw.heroEyebrow ?? '',
    heroTitle: raw.heroTitle ?? '',
    heroTitleAccent: raw.heroTitleAccent ?? '',
    heroSubtitle: raw.heroSubtitle ?? '',
    primaryCta: normalizeLink(raw.primaryCta),
    secondaryCta: normalizeLink(raw.secondaryCta),
    services: list(raw.services).map(s => ({ title: s.title, description: str(s.description), icon: str(s.icon) })),
    featuredProducts: list(raw.featuredProducts).map(normalizeProductCard),
  }
}
