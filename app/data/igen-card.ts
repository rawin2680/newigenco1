import { site } from './site'

/**
 * IGEN Platform AI is code-managed (CLAUDE.md rules 2/3/5) and never stored in the CMS.
 * The server merges this card into the product list; it has no category of its own.
 */
export const igenCard: ProductCard = {
  name: 'IGEN Platform AI',
  slug: 'igen-platform-ai',
  tagline: site.tagline,
  summary: site.description,
  categorySlug: '',
  order: 0,
  featured: true,
  externalPath: '/igen-platform-ai',
}

/** Secondary nav shown on every /igen-platform-ai/** page. */
export const igenSubNav: { label: string, to: string }[] = [
  { label: 'ภาพรวม', to: '/igen-platform-ai' },
  { label: 'Features', to: '/igen-platform-ai#features' },
  { label: 'หน่วยงานราชการ', to: '/igen-platform-ai/government' },
  { label: 'รัฐวิสาหกิจ', to: '/igen-platform-ai/state-enterprise' },
  { label: 'องค์กรเอกชน', to: '/igen-platform-ai/enterprise' },
  { label: 'Pricing', to: '/igen-platform-ai/pricing' },
]
export const igenSubNavLabel = 'เมนู IGEN Platform AI'
