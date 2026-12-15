// =========================================================================
// TypeScript Interfaces for Strapi Headless CMS API (TypeScript First)
// =========================================================================

// Contact / Lead Inquiry Payload
export interface ContactInquiry {
  name: string
  email: string
  phone?: string
  projectSummary: string
  blueprintSpec?: string
}

// News Article from Strapi
export interface StrapiNewsItem {
  translations?: unknown
  legacyId?: number
  slug?: string
  seoTitle?: string
  seoDescription?: string
  blocks?: import('~/shared/newsBlocks').NewsBlock[] | null
  id: number
  documentId?: string
  title: string
  category: string
  date: string
  readTime: string
  excerpt: string
  content?: string
  image: string
  // เนื้อหาหน้ารายละเอียดข่าวทั้งหมด (แก้ได้จากหน้าแอดมิน) รูปแบบเดียวกับ NewsDetail ใน composables/useNews.ts
  detail?: Record<string, any> | null
}

// iGenQ Portfolio Case from Strapi
export interface StrapiPortfolioItem {
  id: number
  documentId?: string
  clientName: string
  title: string
  category: string
  location: string
  servicePoints: string
  queueMode: string
  highlight: string
  description: string
  results: string[]
  tags: string[]
  image: string
}

// Product from Strapi
export interface StrapiProductItem {
  translations?: unknown
  id: number
  documentId?: string
  name: string
  slug: string
  category: string
  badge: string
  shortDesc: string
  fullDetails?: string
  features: string[]
  image: string
  detailRoute?: string
  seoTitle?: string
  seoDescription?: string
  // ส่วนต่าง ๆ ของหน้ารายละเอียดสินค้า (ดู shared/productBlocks.ts)
  blocks?: unknown[] | null
}
