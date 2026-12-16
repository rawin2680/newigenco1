import type { H3Event } from 'h3'
import type { AdminUserPayload } from './auth'
import { prisma } from './prisma'
import { invalidatePublicCache } from './publicCache'

export interface ActivityLogInput {
  actor?: Partial<AdminUserPayload> | { id?: number; email?: string; role?: string } | null
  action: string
  entity: string
  entityId?: string | number | null
  summary: string
  meta?: Record<string, any> | null
}

export async function logActivity(_event: H3Event | null, input: ActivityLogInput) {
  if (input.entity !== 'auth' && input.entity !== 'admin-user') {
    invalidatePublicCache()
  }
  try {
    await prisma.activityLog.create({
      data: {
        actorId: input.actor?.id ?? null,
        actorEmail: input.actor?.email || 'system',
        actorRole: input.actor?.role || 'system',
        action: input.action,
        entity: input.entity,
        entityId: input.entityId !== undefined && input.entityId !== null ? String(input.entityId) : '',
        summary: input.summary,
        meta: input.meta ?? undefined
      }
    })
  } catch (err) {
    console.warn('[activity_logs] failed to write log:', err)
  }
}
