import { defineEventHandler, setHeader } from 'h3'
import { requireAdminUser } from '../../utils/auth'
import { readPageThumbnails } from '../../utils/contactPageDirectory'
import { getPrisma } from '../../utils/prisma'

/**
 * POST /api/admin/summary
 * คืนค่าตัวเลขสรุปและโครงสร้างเมนูสำหรับแถบซ้ายในคำขอเดียว เพื่อลดจำนวน Request ตอนเปิดหน้า /admin
 */
export default defineEventHandler(async (event) => {
  const user = requireAdminUser(event)
  setHeader(event, 'Cache-Control', 'private, no-store')
  const prisma = await getPrisma()

  const [inquiriesTotal, inquiriesPending, newsTotal, productsTotal, pendingUsers, approvedUsers, navbar, pageThumbnails] = await Promise.all([
    prisma.cmsInquiry.count(),
    prisma.cmsInquiry.count({ where: { OR: [{ status: 'pending' }, { status: 'new' }, { status: null }, { status: '' }] } }),
    prisma.cmsNewsArticle.count({ where: { deletedAt: null } }),
    prisma.cmsProduct.count({ where: { deletedAt: null } }),
    user.role === 'adminsystem' ? prisma.cmsAdminUser.count({ where: { role: 'pending' } }) : Promise.resolve(0),
    user.role === 'adminsystem' ? prisma.cmsAdminUser.count({ where: { role: { not: 'pending' } } }) : Promise.resolve(0),
    prisma.cmsNavbarConfig.findUnique({ where: { id: 1 }, select: { data: true } }),
    readPageThumbnails().catch(() => ({}))
  ])

  return {
    inquiriesTotal,
    inquiriesPending,
    newsTotal,
    productsTotal,
    pendingUsers,
    approvedUsers,
    navbarConfig: navbar?.data ?? null,
    pageThumbnails
  }
})
