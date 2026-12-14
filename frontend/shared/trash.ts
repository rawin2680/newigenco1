export const TRASH_RETENTION_DAYS = 30
export const TRASH_RETENTION_MS = TRASH_RETENTION_DAYS * 24 * 60 * 60 * 1000

export type TrashItem = {
  kind: 'product' | 'news' | 'contact-page' | 'about-page' | 'website-page' | 'website-section'
  documentId: string
  title: string
  deletedAt: string
  expiresAt: string
}
