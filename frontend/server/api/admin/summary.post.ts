import { defineEventHandler, setHeader } from 'h3'
import { requireAdminUser } from '../../utils/auth'
import { getPrisma } from '../../utils/prisma'

/**
 * POST /api/admin/summary
 * คืนค่าเฉพาะตัวเลขสรุปสำหรับแถบเมนูซ้ายและ Dashboard โดยไม่ดึงรายการข้อมูลทั้งหมด
 */
export default defineEventHandler(async (event) => {
  const user = requireAdminUser(event)
  setHeader(event, 'Cache-Control', 'private, no-store')
  const prisma = await getPrisma()

  const [inquiriesTotal, inquiriesPending, newsTotal, productsTotal, pendingUsers, approvedUsers] = await Promise.all([
    prisma.cmsInquiry.count(),
    prisma.cmsInquiry.count({ where: { OR: [{ status: 'pending' }, { status: 'new' }, { status: null }, { status: '' }] } }),
    prisma.cmsNewsArticle.count({ where: { deletedAt: null } }),
    prisma.cmsProduct.count({ where: { deletedAt: null } }),
    user.role === 'adminsystem' ? prisma.cmsAdminUser.count({ where: { role: 'pending' } }) : Promise.resolve(0),
    user.role === 'adminsystem' ? prisma.cmsAdminUser.count({ where: { role: { not: 'pending' } } }) : Promise.resolve(0)
  ])

  return {
    inquiriesTotal,
    inquiriesPending,
    newsTotal,
    productsTotal,
    pendingUsers,
    approvedUsers
  }
})
