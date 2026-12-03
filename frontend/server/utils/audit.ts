import type { PrismaClient } from '@prisma/client'
import type { AdminUserPayload } from './auth'

// id of the signed-in admin for created_by_id / updated_by_id / deleted_by_id.
// Returns null when the session's account no longer exists, so the FK never fails.
export const actorId = async (prisma: PrismaClient, actor?: Pick<AdminUserPayload, 'id'> | null): Promise<number | null> => {
  const id = Number(actor?.id)
  if (!Number.isInteger(id) || id <= 0) return null
  const row = await prisma.cmsAdminUser.findUnique({ where: { id }, select: { id: true } })
  return row?.id ?? null
}

// rows that were deleted from the admin page keep deleted_at and are hidden everywhere
export const notDeleted = { deletedAt: null } as const
