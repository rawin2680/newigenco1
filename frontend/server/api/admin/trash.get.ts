import { defineEventHandler, setHeader } from 'h3'
import { TRASH_RETENTION_MS } from '../../../shared/trash'
import { requireAdminUser } from '../../utils/auth'
import { getDbPool, purgeExpiredTrash } from '../../utils/db'
import { getPrisma } from '../../utils/prisma'
import { directoryPages, readContactDirectory, websiteSections, websiteSectionState } from '../../../shared/contactPageDirectory'

export default defineEventHandler(async event => {
  requireAdminUser(event)
  setHeader(event, 'Cache-Control', 'no-store')
  const prisma = await getPrisma()
  const now = new Date()
  await purgeExpiredTrash(getDbPool(), now)
  const where = { deletedAt: { gt: new Date(now.getTime() - TRASH_RETENTION_MS) } }
  const [products, news, navbar] = await Promise.all([
    prisma.cmsProduct.findMany({ where, select: { documentId: true, name: true, deletedAt: true } }),
    prisma.cmsNewsArticle.findMany({ where, select: { documentId: true, title: true, deletedAt: true } }),
    prisma.cmsNavbarConfig.findUnique({ where: { id: 1 }, select: { data: true } })
  ])
  const directory = readContactDirectory(navbar?.data)
  return {
    items: [
      ...products.map(row => ({ ...row, kind: 'product' as const, title: row.name })),
      ...news.map(row => ({ ...row, kind: 'news' as const })),
      ...websiteSections.flatMap(section => {
        const state = websiteSectionState(directory, section)
        const deletedAt = state.deletedAt && new Date(state.deletedAt)
        return deletedAt && deletedAt > where.deletedAt.gt
          ? [{ kind: 'website-section' as const, documentId: section, title: state.label, deletedAt }]
          : []
      }),
      ...(['contact', 'about', 'website'] as const).flatMap(section => directoryPages(navbar?.data, section).flatMap(page => {
        const deletedAt = page.deletedAt ? new Date(page.deletedAt) : null
        return deletedAt && deletedAt > where.deletedAt.gt ? [{
          kind: section === 'about' ? 'about-page' as const : section === 'website' ? 'website-page' as const : 'contact-page' as const, documentId: page.href, title: page.title, deletedAt
        }] : []
      }))
    ].flatMap(({ kind, documentId, title, deletedAt }) => deletedAt ? [{
      kind, documentId, title,
      deletedAt: deletedAt.toISOString(),
      expiresAt: new Date(deletedAt.getTime() + TRASH_RETENTION_MS).toISOString()
    }] : []).sort((a, b) => b.deletedAt.localeCompare(a.deletedAt))
  }
})
