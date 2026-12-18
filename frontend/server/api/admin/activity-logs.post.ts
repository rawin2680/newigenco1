import { Readable } from 'node:stream'
import { Prisma } from '@prisma/client'
import { createError, defineEventHandler, readBody, sendStream, setHeader } from 'h3'
import {
  activityAction, activityActions, activityCategories, activityCategory, activityContentEntities,
  activityCsvCell, activityHistoryStartsAt, activityTimeFormat, passwordChangePrefix
} from '../../../shared/activityLogs'
import { requireAdminUser } from '../../utils/auth'
import { getPrisma } from '../../utils/prisma'
import { getAdminProfileContext } from '../../utils/adminProfile'

const orderBy = [{ createdAt: 'desc' }, { id: 'desc' }] satisfies Prisma.ActivityLogOrderByWithRelationInput[]
const select = { id: true, action: true, entity: true, summary: true, actorEmail: true, createdAt: true } as const
const publicPaths = new Map([
  ['contact-page', '/contact'], ['location-page', '/contact/location'], ['history-page', '/about/history'],
  ['careers-page', '/about/careers'], ['policy-page', '/about/policy'], ['values-page', '/about/values'], ['pdpa-page', '/about/pdpa']
])

function dateBoundary(value: string | undefined, end = false) {
  if (!value) return undefined
  const date = new Date(value + 'T00:00:00+07:00')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(+date) ||
    new Date(+date + 7 * 3_600_000).toISOString().slice(0, 10) !== value) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid activity date' })
  }
  return end ? new Date(+date + 86_400_000) : date
}

/**
 * POST /api/admin/activity-logs
 * ดึงประวัติการใช้งานระบบหลังบ้านหรือส่งออกเป็นไฟล์ CSV (รับตัวกรองผ่าน JSON Payload แทน URL query)
 * Payload: { page?, pageSize?, search?, action?, category?, from?, to?, scope?, format?: 'csv' }
 */
export default defineEventHandler(async (event) => {
  requireAdminUser(event)
  setHeader(event, 'Cache-Control', 'private, no-store')
  const rawParams = ((await readBody(event).catch(() => null)) || {}) as Record<string, unknown>
  const param = (key: string) => {
    const val = rawParams?.[key]
    if (typeof val === 'string') return val
    if (typeof val === 'number' && Number.isFinite(val)) return String(val)
    return undefined
  }
  const prisma = await getPrisma()
  const actorId = param('scope') === 'mine' ? (await getAdminProfileContext(event)).user.id : undefined
  const actorFilter = actorId === undefined ? {} : { actorId }

  if (!param('page') && param('format') !== 'csv') {
    const limit = Math.min(100, Math.max(1, Number.parseInt(param('limit') ?? '', 10) || 40))
    return { results: await prisma.activityLog.findMany({ where: actorFilter, orderBy, take: limit, select }) }
  }

  const page = Math.max(1, Math.min(1_000_000, Number.parseInt(param('page') ?? '', 10) || 1))
  const requestedSize = Number(param('pageSize'))
  const pageSize = [10, 20, 50].includes(requestedSize) ? requestedSize : 10
  const search = param('search')?.trim().slice(0, 200)
  const category = activityCategories.find(item => item.id === param('category'))
  const action = activityActions.find(item => item.id === param('action'))
  const rawAction = param('action')?.match(/^raw:([^\r\n]{1,120})$/)?.[1]
  const from = dateBoundary(param('from'))
  const to = dateBoundary(param('to'), true)
  if (from && to && from >= to) throw createError({ statusCode: 400, statusMessage: 'Invalid activity date range' })

  const startOfHistory = new Date(activityHistoryStartsAt)
  const filters: Prisma.ActivityLogWhereInput[] = [{ createdAt: { gte: startOfHistory } }]
  if (search) {
    const contains = search.replace(/[\\%_]/g, '\\$&')
    filters.push({ OR: [{ actorEmail: { contains } }, { summary: { contains } }] })
  }
  if (category) {
    filters.push({
      entity: category.id === 'other'
        ? { notIn: activityCategories.flatMap(item => item.entities) }
        : { in: category.entities }
    })
  }
  if (action) {
    const passwordUpdate: Prisma.ActivityLogWhereInput = { action: 'USER_UPDATE', summary: { startsWith: passwordChangePrefix } }
    filters.push(action.id === 'auth' ? { OR: [{ action: { in: action.actions } }, passwordUpdate] }
      : { action: { in: action.actions }, ...(action.id === 'update' ? { NOT: passwordUpdate } : {}) })
  }
  if (rawAction) filters.push({ action: rawAction })
  if (from || to) filters.push({ createdAt: { gte: from, lt: to } })
  const where = { ...actorFilter, AND: filters }

  if (param('format') === 'csv') {
    const ceiling = await prisma.activityLog.aggregate({ where, _max: { id: true } })
    const exportWhere = { ...where, id: { lte: ceiling._max.id ?? 0 } }
    async function* csv() {
      yield '\uFEFF' + ['วันที่และเวลา (ไทย)', 'ผู้ดำเนินการ', 'การกระทำ', 'หมวดหมู่', 'รายละเอียดกิจกรรม'].map(activityCsvCell).join(',') + '\r\n'
      let cursor: number | undefined
      while (true) {
        const batch = await prisma.activityLog.findMany({
          where: exportWhere, orderBy, take: 250, select, ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {})
        })
        for (const log of batch) {
          yield [
            activityTimeFormat.format(log.createdAt), log.actorEmail, activityAction(log.action, log.summary).label,
            activityCategory(log.entity).label, log.summary
          ].map(activityCsvCell).join(',') + '\r\n'
        }
        if (batch.length < 250) return
        cursor = batch[batch.length - 1]?.id
      }
    }
    setHeader(event, 'Content-Type', 'text/csv; charset=utf-8')
    setHeader(event, 'Content-Disposition', 'attachment; filename="igenco-activity-logs.csv"')
    return sendStream(event, Readable.from(csv()))
  }

  const overviewWhere: Prisma.ActivityLogWhereInput = {
    createdAt: { gte: startOfHistory },
    ...(actorId !== undefined ? { actorId } : {})
  }
  const [logs, total, allCount, loginCount, contentCount, usersCount, actionPairs, entityGroups] = await prisma.$transaction([
    prisma.activityLog.findMany({ where, orderBy, skip: (page - 1) * pageSize, take: pageSize, select: { ...select, entityId: true } }),
    prisma.activityLog.count({ where }),
    prisma.activityLog.count({ where: overviewWhere }),
    prisma.activityLog.count({ where: { ...overviewWhere, action: 'LOGIN' } }),
    prisma.activityLog.count({ where: { ...overviewWhere, entity: { in: activityContentEntities } } }),
    prisma.activityLog.count({ where: { ...overviewWhere, entity: 'admin-user' } }),
    prisma.activityLog.findMany({
      where: overviewWhere,
      distinct: ['action', 'summary'],
      select: { action: true, summary: true }
    }),
    prisma.activityLog.findMany({
      where: overviewWhere,
      distinct: ['entity'],
      select: { entity: true }
    })
  ])
  const actionKeys = [...new Set(actionPairs.map(row =>
    row.action === 'USER_UPDATE' && row.summary.startsWith(passwordChangePrefix) ? 'PASSWORD_CHANGE' : row.action
  ))]
  const entityKeys = entityGroups.map(row => row.entity)
  const totals = { all: allCount, login: loginCount, content: contentCount, users: usersCount }
  const ids = (entity: string) => logs.flatMap(log => log.entity === entity && log.entityId ? [log.entityId] : [])
  const newsIds = ids('news')
  const productIds = ids('product')
  const [news, products] = await Promise.all([
    newsIds.length ? prisma.cmsNewsArticle.findMany({
      where: { documentId: { in: newsIds }, deletedAt: null, publishedAt: { not: null } },
      select: { documentId: true, slug: true }
    }) : [],
    productIds.length ? prisma.cmsProduct.findMany({
      where: { documentId: { in: productIds }, deletedAt: null, publishedAt: { not: null }, slug: { not: null } },
      select: { documentId: true, slug: true }
    }) : []
  ])
  const links = new Map([
    ...news.map(row => ['news:' + row.documentId, '/news/' + encodeURIComponent(row.slug || 'doc-' + row.documentId)] as const),
    ...products.flatMap(row => row.slug ? [['product:' + row.documentId, '/products/' + encodeURIComponent(row.slug)] as const] : [])
  ])
  const observedCategories = new Set(entityKeys.map(entity => activityCategory(entity).id))
  const ungroupedActions = actionKeys.flatMap(key => {
    const act = activityAction(key, '')
    return act.group === 'other' && key.length <= 120 ? [{ id: 'raw:' + key, label: act.label }] : []
  })
  const options = {
    actions: [
      ...activityActions.filter(item => item.actions.some(key => actionKeys.includes(key))).map(({ id, label }) => ({ id, label })),
      ...ungroupedActions
    ],
    categories: activityCategories.filter(item => observedCategories.has(item.id)).map(({ id, label }) => ({ id, label }))
  }
  return {
    total,
    totals,
    options,
    results: logs.map(({ entityId, ...log }) => ({
      ...log,
      relatedUrl: links.get(log.entity + ':' + entityId) ?? publicPaths.get(log.entity)
    }))
  }
})
