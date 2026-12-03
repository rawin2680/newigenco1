import { defineEventHandler } from 'h3'
import { requireAdminUser } from '../../utils/auth'
import { getPrisma } from '../../utils/prisma'
import { TRASH_UIDS } from '../../utils/trash'

// Soft-deleted products, news and contact messages, newest deletion first.
export default defineEventHandler(async (event) => {
  requireAdminUser(event)
  const prisma = await getPrisma()
  const deleted = { deletedAt: { not: null } }
  const order = { deletedAt: 'desc' } as const
  const select = { id: true, documentId: true, deletedAt: true, deletedById: true }

  const [products, news, inquiries] = await Promise.all([
    prisma.cmsProduct.findMany({ where: deleted, orderBy: order, take: 200, select: { ...select, name: true, category: true } }),
    prisma.cmsNewsArticle.findMany({ where: deleted, orderBy: order, take: 200, select: { ...select, title: true } }),
    prisma.cmsInquiry.findMany({ where: deleted, orderBy: order, take: 200, select: { ...select, name: true, email: true } })
  ])

  const ids = [...new Set([...products, ...news, ...inquiries].map(r => r.deletedById).filter((v): v is number => !!v))]
  const users = ids.length
    ? await prisma.cmsAdminUser.findMany({ where: { id: { in: ids } }, select: { id: true, email: true, firstname: true, lastname: true } })
    : []
  const who = (id: number | null) => {
    const u = users.find(x => x.id === id)
    return u ? `${u.firstname || ''} ${u.lastname || ''}`.trim() || u.email : ''
  }

  const row = (kind: keyof typeof TRASH_UIDS, r: { id: number; documentId: string; deletedAt: Date | null; deletedById: number | null }, title: string, detail = '') => ({
    kind,
    uid: TRASH_UIDS[kind],
    id: r.id,
    documentId: r.documentId,
    title,
    detail,
    deletedAt: r.deletedAt,
    deletedBy: who(r.deletedById)
  })

  return {
    results: [
      ...products.map(r => row('product', r, r.name, r.category || '')),
      ...news.map(r => row('news', r, r.title)),
      ...inquiries.map(r => row('inquiry', r, r.name, r.email))
    ].sort((a, b) => +new Date(b.deletedAt || 0) - +new Date(a.deletedAt || 0))
  }
})
