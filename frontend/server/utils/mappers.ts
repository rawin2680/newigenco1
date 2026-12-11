import type { PrismaClient } from '@prisma/client'

export const mapProductRow = (row: any) => ({
  id: row.id,
  documentId: row.documentId ?? row.document_id,
  name: row.name,
  slug: row.slug,
  category: row.category || '',
  shortDesc: row.shortDesc ?? row.short_desc ?? '',
  fullDetails: row.fullDetails ?? row.full_details ?? '',
  badge: row.badge || '',
  sortOrder: Number(row.sortOrder ?? row.sort_order ?? 0),
  image: (row.imageUrl ?? row.image_url) ? { url: row.imageUrl ?? row.image_url } : null,
  features: Array.isArray(row.features) ? row.features : [],
  blocks: row.blocks ?? null,
  translations: row.translations ?? null,
  publishedAt: row.publishedAt ?? row.published_at ?? null,
  createdAt: row.createdAt ?? row.created_at,
  updatedAt: row.updatedAt ?? row.updated_at
})

export const mapNewsRow = (row: any) => ({
  id: row.id,
  documentId: row.documentId ?? row.document_id,
  title: row.title,
  slug: row.slug,
  category: row.category || '',
  dateText: row.dateText ?? row.date_text ?? '',
  readTime: row.readTime ?? row.read_time ?? '',
  excerpt: row.excerpt || '',
  content: row.content || '',
  sortOrder: Number(row.sortOrder ?? row.sort_order ?? 0),
  coverImage: (row.coverImageUrl ?? row.cover_image_url) ? { url: row.coverImageUrl ?? row.cover_image_url } : null,
  fallbackImageUrl: row.fallbackImageUrl ?? row.fallback_image_url ?? '',
  detail: row.detail ?? null,
  translations: row.translations ?? null,
  publishedAt: row.publishedAt ?? row.published_at ?? null,
  createdAt: row.createdAt ?? row.created_at,
  updatedAt: row.updatedAt ?? row.updated_at
})

export const mapPortfolioRow = (row: any) => ({
  id: row.id,
  documentId: row.documentId ?? row.document_id,
  title: row.title,
  clientName: row.clientName ?? row.client_name ?? '',
  category: row.category || '',
  metricHighlight: row.metricHighlight ?? row.metric_highlight ?? '',
  summary: row.summary || '',
  coverImage: (row.coverImageUrl ?? row.cover_image_url) ? { url: row.coverImageUrl ?? row.cover_image_url } : null,
  publishedAt: row.publishedAt ?? row.published_at ?? null,
  createdAt: row.createdAt ?? row.created_at,
  updatedAt: row.updatedAt ?? row.updated_at
})

export const mapInquiryRow = (row: any) => ({
  id: row.id,
  documentId: row.documentId ?? row.document_id,
  name: row.name,
  email: row.email,
  phone: row.phone || '',
  projectSummary: row.projectSummary ?? row.project_summary ?? '',
  status: row.status || 'new',
  createdAt: row.createdAt ?? row.created_at,
  updatedAt: row.updatedAt ?? row.updated_at
})

export const resolveMediaFieldUrl = async (prisma: PrismaClient, input: unknown): Promise<string | undefined> => {
  if (input === undefined) return undefined
  if (input === null || input === '') return ''
  if (typeof input === 'string') return input
  if (typeof input === 'number') {
    const row = await prisma.cmsMediaFile.findUnique({ where: { id: input }, select: { url: true } })
    return row?.url || ''
  }
  if (typeof input === 'object' && input !== null) {
    const obj = input as Record<string, any>
    if (typeof obj.url === 'string') return obj.url
    if (typeof obj.id === 'number') {
      const row = await prisma.cmsMediaFile.findUnique({ where: { id: obj.id }, select: { url: true } })
      return row?.url || ''
    }
  }
  return undefined
}
