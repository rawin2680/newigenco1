import { defineEventHandler, setHeader } from 'h3'
import { requireAdminUser } from '../../utils/auth'
import { getPrisma } from '../../utils/prisma'

export default defineEventHandler(async event => {
  const actor = requireAdminUser(event)
  setHeader(event, 'Cache-Control', 'no-store')
  const prisma = await getPrisma()
  const readRows = await prisma.cmsInquiryNotificationRead.findMany({
    where: { adminId: actor.id },
    select: { inquiryId: true }
  })
  const readIds = readRows.map(r => r.inquiryId)
  const where = readIds.length ? { id: { notIn: readIds } } : {}
  const [unread, items] = await Promise.all([
    prisma.cmsInquiry.count({ where }),
    prisma.cmsInquiry.findMany({
      where,
      select: { documentId: true, name: true, createdAt: true },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: 15
    })
  ])
  return { unread, items }
})
