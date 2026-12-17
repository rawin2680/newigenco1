import { blankBlock, normalizeParagraphFormat, type NewsBlock, type ParagraphFormat } from './newsBlocks'
import type { NavbarMenuNode } from './navbarConfig'
import { readContentTranslations, type ContentTranslation } from './contentTranslations'
import type { AboutHeroStat } from './aboutHero'

export interface CustomPageData {
  title: string
  subtitle: string
  heroAccent?: string
  heroStats?: AboutHeroStat[]
  coverImage?: string
  titleFormat?: ParagraphFormat
  subtitleFormat?: ParagraphFormat
  blocks: NewsBlock[]
  seoTitle: string
  seoDescription: string
  translations: ContentTranslation[]
}

export interface CustomPageNavLink {
  id: string
  slug: string
  label: string
  href: string
  parentSection: string
}

export function normalizeCustomPageSlug(raw: string): string {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/^\/+pages\/+/, '')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

export function extractCustomPageLinks(nodes: NavbarMenuNode[]): CustomPageNavLink[] {
  const seen = new Set<string>()
  const out: CustomPageNavLink[] = []

  function walk(list: NavbarMenuNode[], rootSection: string) {
    for (const node of list || []) {
      const section = rootSection || node.sectionId || node.id
      const href = String(node.href || '').trim()
      if (href.startsWith('/pages/')) {
        const slug = normalizeCustomPageSlug(href.slice('/pages/'.length).split(/[?#]/)[0] || '')
        if (slug && !seen.has(slug)) {
          seen.add(slug)
          out.push({
            id: node.id,
            slug,
            label: node.label?.trim() || slug,
            href: `/pages/${slug}`,
            parentSection: section
          })
        }
      }
      if (node.children?.length) walk(node.children, section)
    }
  }

  walk(nodes, '')
  return out
}

export function defaultCustomPage(title = 'หน้าใหม่'): CustomPageData {
  return {
    title,
    subtitle: '',
    heroAccent: '',
    heroStats: [
      { value: '', label: '' },
      { value: '', label: '' },
      { value: '', label: '' },
      { value: '', label: '' }
    ],
    coverImage: '',
    blocks: [],
    seoTitle: title,
    seoDescription: '',
    translations: []
  }
}

export function mergeCustomPage(raw: unknown, fallbackTitle = 'หน้าใหม่'): CustomPageData {
  const base = defaultCustomPage(fallbackTitle)
  if (!raw || typeof raw !== 'object') return base
  const obj = raw as Record<string, unknown>
  const title = typeof obj.title === 'string' && obj.title.trim() ? obj.title.trim() : base.title
  const subtitle = typeof obj.subtitle === 'string' ? obj.subtitle : ''
  const rawBlocks = Array.isArray(obj.blocks) ? obj.blocks : []
  const blocks: NewsBlock[] = rawBlocks
    .filter((b): b is Record<string, any> => Boolean(b && typeof b === 'object'))
    .map((b) => {
      const type = (typeof b.type === 'string' ? b.type : 'paragraph') as NewsBlock['type']
      const def = blankBlock(type)
      return {
        ...def,
        id: typeof b.id === 'string' && b.id ? b.id : def.id,
        visible: b.visible !== false,
        data: {
          ...def.data,
          ...(b.data && typeof b.data === 'object' ? b.data : {}),
          media: Array.isArray(b.data?.media) ? b.data.media : def.data.media
        }
      }
    })
  const rawStats = Array.isArray(obj.heroStats) ? obj.heroStats : []
  const heroStats: AboutHeroStat[] = [0, 1, 2, 3].map((idx) => {
    const item = rawStats[idx] as Record<string, unknown> | undefined
    return {
      value: typeof item?.value === 'string' ? item.value : '',
      label: typeof item?.label === 'string' ? item.label : ''
    }
  })

  return {
    title,
    subtitle,
    heroAccent: typeof obj.heroAccent === 'string' ? obj.heroAccent : '',
    heroStats,
    coverImage: typeof obj.coverImage === 'string' ? obj.coverImage.trim() : '',
    titleFormat: normalizeParagraphFormat(obj.titleFormat),
    subtitleFormat: normalizeParagraphFormat(obj.subtitleFormat),
    blocks,
    seoTitle: typeof obj.seoTitle === 'string' && obj.seoTitle.trim() ? obj.seoTitle.trim() : title,
    seoDescription: typeof obj.seoDescription === 'string' ? obj.seoDescription : '',
    translations: readContentTranslations(obj.translations)
  }
}
