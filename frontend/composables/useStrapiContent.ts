import { newsEditorFields } from '~/shared/newsEditorFields'
import type {
  ContactInquiry,
  StrapiNewsItem,
  StrapiPortfolioItem,
  StrapiProductItem
} from '~/types/strapi'
import { mergeContactPage, type ContactPageContent } from '~/shared/contactPage'

export const useStrapiContent = () => {
  const apiBase = import.meta.server ? `http://127.0.0.1:${process.env.NUXT_PORT || 3000}` : ''
  const strapiUrl = apiBase


  const resolveMediaUrl = (mediaObj: any, fallback?: string): string => {
    const url = mediaObj?.url || mediaObj?.data?.attributes?.url
    if (url) {
      return url
    }
    return fallback || '/images/news/igenco-iso29110-ceremony.jpg'
  }

  // Fetch News Articles from Strapi (with graceful fallback if backend is offline)
  const getNewsArticles = async (): Promise<StrapiNewsItem[] | null> => {
    try {
      const all: any[] = []
      for (let page = 1; ; page++) {
        const res = await $fetch<{ data: any[]; meta: { pagination: { pageCount: number } } }>('/api/news-articles', {
          method: 'POST',
          cache: 'no-store',
          timeout: 2500,
          body: { populate: 'coverImage', sort: 'sortOrder:asc,createdAt:desc,documentId:asc', status: 'published', page, pageSize: 100 }
        })
        all.push(...res.data)
        if (page >= res.meta.pagination.pageCount) break
      }
      return all.map(item => ({
        id: item.id,
        documentId: item.documentId,
        title: item.title,
        translations: item.translations,
        category: item.category || '',
        date: item.dateText || '',
        readTime: item.readTime || '',
        excerpt: item.excerpt || '',
        content: item.content || '',
        image: item.coverImage?.url || item.coverImage?.data?.attributes?.url ? resolveMediaUrl(item.coverImage) : item.fallbackImageUrl || '',
        detail: item.detail && typeof item.detail === 'object' ? item.detail : null,
        ...newsEditorFields(item)
      }))
    } catch {
      // Strapi not yet reachable
    }
    return null
  }

  // Fetch iGenQ Portfolio Cases from Strapi
  const getPortfolioCases = async (): Promise<StrapiPortfolioItem[] | null> => {
    try {
      const res = await $fetch<{ data: any[] }>(`${strapiUrl}/api/portfolio-cases`, {
        method: 'POST',
        body: { populate: '*', sort: 'id:asc' },
        timeout: 2500
      })
      if (res && Array.isArray(res.data) && res.data.length > 0) {
        return res.data.map(item => ({
          id: item.id,
          documentId: item.documentId,
          clientName: item.clientName,
          title: item.title,
          category: item.category || 'หน่วยงานราชการ',
          location: item.location || '',
          servicePoints: item.servicePoints || '',
          queueMode: item.queueMode || '',
          highlight: item.highlight || '',
          description: item.description || '',
          results: Array.isArray(item.results) ? item.results : [],
          tags: Array.isArray(item.tags) ? item.tags : [],
          image: resolveMediaUrl(item.image, item.fallbackImageUrl || '/images/products/igenq-poster-1.jpg')
        }))
      }
    } catch {
      // Strapi not yet reachable
    }
    return null
  }

  const mapProduct = (item: any): StrapiProductItem => ({
    id: item.id,
    documentId: item.documentId,
    name: item.name,
    translations: item.translations,
    slug: item.slug,
    category: item.category || 'Enterprise Software',
    badge: item.badge || 'ENTERPRISE GRADE',
    shortDesc: item.shortDesc || '',
    fullDetails: item.fullDetails || '',
    features: Array.isArray(item.features) ? item.features : [],
    image: resolveMediaUrl(item.image, item.fallbackImageUrl || '/images/products/regist-ai-banner.png'),
    detailRoute: item.detailRoute || '',
    seoTitle: item.seoTitle || '',
    seoDescription: item.seoDescription || '',
    blocks: Array.isArray(item.blocks) ? item.blocks : null
  })

  const getProducts = async (): Promise<StrapiProductItem[] | null> => {
    try {
      const products: StrapiProductItem[] = []
      let page = 1
      let pageCount = 1
      do {
        const res = await $fetch<{ data: unknown[]; meta: { pagination: { pageCount: number } } }>(
          '/api/products',
          {
            method: 'POST',
            body: { populate: 'image', sort: 'sortOrder:asc,documentId:asc', status: 'published', page, pageSize: 100 },
            cache: 'no-store',
            timeout: 2500
          }
        )
        products.push(...res.data.map(mapProduct))
        pageCount = res.meta.pagination.pageCount
        page++
      } while (page <= pageCount)
      return products
    } catch {
      return null
    }
  }

  // Submit Contact Form to Strapi Inquiries Collection
  const submitInquiry = async (payload: ContactInquiry): Promise<{ success: boolean; isLive: boolean; message: string }> => {
    try {
      await $fetch(`${strapiUrl}/api/inquiries`, {
        method: 'POST',
        body: {
          data: {
            name: payload.name,
            email: payload.email,
            phone: payload.phone || '',
            projectSummary: payload.projectSummary,
            blueprintSpec: payload.blueprintSpec || ''
          }
        },
        timeout: 3500
      })
      return { success: true, isLive: true, message: 'บันทึกข้อมูลส่งเข้าสู่ระบบหลังบ้าน (Strapi) สำเร็จแล้ว!' }
    } catch {
      return { success: true, isLive: false, message: 'ส่งข้อความสอบถามเรียบร้อยแล้ว (โหมดจำลอง Frontend)' }
    }
  }

  // เนื้อหาหน้าติดต่อเรา (single type) คืนข้อมูลที่รวมกับค่าเริ่มต้นแล้วเสมอ (Strapi ออฟไลน์/ยังไม่มีข้อมูล = ใช้ข้อความเดิม)
  const getContactPage = async (): Promise<ContactPageContent> => {
    try {
      const res = await $fetch<{ data: unknown }>(`${strapiUrl}/api/contact-page`, {
        cache: 'no-store',
        timeout: 2500
      })
      return mergeContactPage(res?.data)
    } catch {
      return mergeContactPage(null)
    }
  }

  return {
    getContactPage,
    getNewsArticles,
    getPortfolioCases,
    getProducts,
    submitInquiry
  }
}
