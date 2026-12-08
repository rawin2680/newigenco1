import { defineEventHandler, setHeader } from 'h3'
import { TRASH_RETENTION_MS } from '../../../shared/trash'
import { requireAdminSystemUser } from '../../utils/auth'
import { getDbPool, purgeExpiredTrash } from '../../utils/db'
import { getPrisma } from '../../utils/prisma'

export default defineEventHandler(async event => {
  requireAdminSystemUser(event)
  setHeader(event, 'Cache-Control', 'no-store')
  const prisma = await getPrisma()
  const now = new Date()
  await purgeExpiredTrash(getDbPool(), now)
  const where = { deletedAt: { gt: new Date(now.getTime() - TRASH_RETENTION_MS) } }
  const [products, news] = await Promise.all([
    prisma.cmsProduct.findMany({ where, select: { documentId: true, name: true, deletedAt: true } }),
    prisma.cmsNewsArticle.findMany({ where, select: { documentId: true, title: true, deletedAt: true } })
  ])
  return {
    items: [
      ...products.map(row => ({ ...row, kind: 'product' as const, title: row.name })),
      ...news.map(row => ({ ...row, kind: 'news' as const }))
    ].flatMap(({ kind, documentId, title, deletedAt }) => deletedAt ? [{
      kind, documentId, title,
      deletedAt: deletedAt.toISOString(),
      expiresAt: new Date(deletedAt.getTime() + TRASH_RETENTION_MS).toISOString()
    }] : []).sort((a, b) => b.deletedAt.localeCompare(a.deletedAt))
  }
})
