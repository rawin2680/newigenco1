// Content types as served to the site (already mapped from Strapi's raw shape).
// Auto-imported in app and server via Nuxt 4 `shared/types/`.

export interface Media { url: string, alt: string, width?: number, height?: number }
export interface Link { label: string, url: string }

export interface Seo {
  metaTitle?: string
  metaDescription?: string
  ogImage?: Media
  canonicalUrl?: string
  noindex: boolean
}

export interface Category { name: string, slug: string, description?: string, order: number }

export interface ClientLogo {
  name: string
  logo?: Media
  sector?: string
  showOnHome: boolean
  productSlugs: string[]
}

export interface ProductCard {
  name: string
  altName?: string
  slug: string
  tagline?: string
  summary?: string
  categorySlug: string
  cover?: Media
  logo?: Media
  order: number
  featured: boolean
  externalPath?: string
}

export interface Product extends ProductCard {
  body: string
  features: { title: string, description?: string }[]
  gallery: Media[]
  clients: ClientLogo[]
  award?: string
  seo: Seo
}

export interface PostCard { title: string, slug: string, publishedDate: string, excerpt?: string, cover?: Media }
export interface Post extends PostCard { body: string, seo: Seo }

export interface CmsPage { title: string, slug: string, body: string, seo: Seo }

export interface SiteSettings {
  companyName: string
  companyNameEn: string
  taxId: string
  address: string
  phones: Link[]
  emails: Link[]
  socials: Link[]
  logo?: Media
  defaultOgImage?: Media
}

export interface HomeContent {
  heroEyebrow: string
  heroTitle: string
  heroTitleAccent: string
  heroSubtitle: string
  primaryCta: Link
  secondaryCta: Link
  services: { title: string, description?: string, icon?: string }[]
  featuredProducts: ProductCard[]
}

/** GET /api/content/products — CMS products plus the code-managed IGEN Platform AI card. */
export interface ProductList { igen: ProductCard, products: ProductCard[] }

/** GET /api/content/posts */
export interface PostList { posts: PostCard[], page: number, pageCount: number, total: number }
