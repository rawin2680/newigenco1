import { defineEventHandler, getQuery } from 'h3'
import { requireAdminSystemUser } from '../../utils/auth'
import { getPrisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  requireAdminSystemUser(event)
  const query = getQuery(event)
  const limit = Math.min(100, Math.max(1, Number(query.limit || 40)))

  const prisma = await getPrisma()
  const logs = await prisma.activityLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: limit
  })

  return {
    results: logs
  }
})
