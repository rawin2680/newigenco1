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
