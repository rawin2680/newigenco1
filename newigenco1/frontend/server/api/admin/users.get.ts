import { defineEventHandler } from 'h3'
import { normalizeAdminRole, requireAdminSystemUser } from '../../utils/auth'
import { getPrisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  requireAdminSystemUser(event)
  const prisma = await getPrisma()
  const rows = await prisma.cmsAdminUser.findMany({
    select: { id: true, email: true, firstname: true, lastname: true, role: true, createdAt: true },
    orderBy: { id: 'asc' }
  })

  rows.sort((a, b) => {
    const ap = a.role === 'pending' ? 0 : 1
    const bp = b.role === 'pending' ? 0 : 1
    return ap - bp || a.id - b.id
  })

  return {
    results: rows.map(u => ({
      id: u.id,
      email: u.email,
      firstname: u.firstname,
      lastname: u.lastname,
      role: normalizeAdminRole(u.role),
      createdAt: u.createdAt
    }))
  }
})
