// Activity log helpers. Writing a log must never break the request that caused it,
// so every function here swallows its own errors.

export const LOG_UID = 'api::activity-log.activity-log'

// Content types whose create/update/delete/publish are recorded.
export const TRACKED_UIDS = new Set([
  'api::product.product',
  'api::news-article.news-article',
  'api::portfolio-case.portfolio-case',
  'api::inquiry.inquiry',
  'api::capability.capability',
  'api::case.case',
  'api::contact-page.contact-page'
])

// Never copied into `changes`.
const SENSITIVE_KEY = /pass(word)?|token|secret|hash|salt|api[-_]?key|authorization|cookie/i

// System fields that change on every save and add noise to a diff.
const IGNORED_KEYS = new Set(['id', 'documentId', 'createdAt', 'updatedAt', 'publishedAt', 'createdBy', 'updatedBy', 'locale', 'localizations'])

const MAX_STRING = 2000

type LogEntry = {
  action: 'create' | 'update' | 'delete' | 'login' | 'logout' | 'publish'
  entityType?: string
  entityId?: string
  entityTitle?: string
  userId?: string
  userEmail?: string
  changes?: unknown
  ipAddress?: string
  status: 'success' | 'failed'
}

const clean = (value: any, depth = 0): any => {
  if (value === null || value === undefined) return value
  if (typeof value === 'string') return value.length > MAX_STRING ? `${value.slice(0, MAX_STRING)}…` : value
  if (typeof value !== 'object') return value
  if (depth > 6) return '[…]'
  if (Array.isArray(value)) return value.map((item) => clean(item, depth + 1))
  // Media/relations: keep a short reference instead of the whole object.
  if (depth > 0 && (value.url || value.mime) && value.id) return { id: value.id, name: value.name, url: value.url }
  const out: Record<string, any> = {}
  for (const [key, v] of Object.entries(value)) {
    if (SENSITIVE_KEY.test(key)) continue
    out[key] = clean(v, depth + 1)
  }
  return out
}

// Top-level fields of a record, without system and sensitive keys.
export const snapshot = (record: any): Record<string, any> | null => {
  if (!record || typeof record !== 'object') return null
  const out: Record<string, any> = {}
  for (const [key, value] of Object.entries(record)) {
    if (IGNORED_KEYS.has(key) || SENSITIVE_KEY.test(key)) continue
    out[key] = clean(value, 1)
  }
  return out
}

// Only the fields that changed, as { before, after }.
export const diff = (before: any, after: any) => {
  const a = snapshot(before) || {}
  const b = snapshot(after) || {}
  const changedBefore: Record<string, any> = {}
  const changedAfter: Record<string, any> = {}
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (JSON.stringify(a[key] ?? null) !== JSON.stringify(b[key] ?? null)) {
      changedBefore[key] = a[key] ?? null
      changedAfter[key] = b[key] ?? null
    }
  }
  return { before: changedBefore, after: changedAfter }
}

export const titleOf = (record: any): string | undefined => {
  if (!record) return undefined
  const value = record.title || record.name || record.headingMain || record.clientName || record.email || record.slug
  return value ? String(value).slice(0, 255) : undefined
}

// A single type (e.g. the contact page) has one entry, so its display name is a good title.
const singleTypeName = (strapi: any, uid: string): string | undefined => {
  const contentType = strapi.contentType(uid)
  return contentType?.kind === 'singleType' ? contentType.info?.displayName : undefined
}

export const getClientIp = (ctx: any): string | undefined => {
  if (!ctx?.request) return undefined
  const forwarded = String(ctx.request.header?.['x-forwarded-for'] || '').split(',')[0].trim()
  const ip = forwarded || ctx.request.header?.['x-real-ip'] || ctx.request.ip
  return ip ? String(ip).replace(/^::ffff:/, '').slice(0, 64) : undefined
}

export const writeActivityLog = async (strapi: any, entry: LogEntry) => {
  try {
    await strapi.documents(LOG_UID).create({
      data: {
        ...entry,
        entityTitle: entry.entityTitle?.slice(0, 255),
        changes: entry.changes === undefined ? null : clean(entry.changes)
      }
    })
  } catch (err) {
    strapi.log.warn(`[activity-log] could not write log: ${(err as Error)?.message || err}`)
  }
}

// Records create/update/delete/publish of tracked content types done through any API.
// Runs only inside an HTTP request, so seeding during bootstrap is not logged.
export const activityDocumentMiddleware = (strapi: any) => async (context: any, next: () => Promise<any>) => {
  const { uid, action, params = {} } = context
  const ctx = strapi.requestContext?.get?.()

  // Logs are append-only: block edits and deletes that come from a request.
  if (uid === LOG_UID && ctx && ['update', 'delete', 'publish', 'unpublish', 'discardDraft'].includes(action)) {
    const { errors } = require('@strapi/utils')
    throw new errors.ForbiddenError('Activity logs are read-only')
  }

  const tracked = ['create', 'update', 'delete', 'publish'].includes(action)
  if (!ctx || !tracked || !TRACKED_UIDS.has(uid)) return next()

  const hasDraft = !!strapi.contentType(uid)?.options?.draftAndPublish
  // Read the same version before and after an update so the diff compares like with like.
  const load = async (documentId?: string) => {
    if (!documentId) return null
    try {
      return await strapi.documents(uid).findOne({
        documentId,
        locale: params.locale,
        ...(hasDraft ? { status: 'draft' } : {}),
        populate: '*'
      })
    } catch {
      return null
    }
  }

  // `before` gives the diff for update, the deleted data for delete, and the title for publish.
  const before = action !== 'create' ? await load(params.documentId) : null

  const user = ctx.state?.user
  const base = {
    action,
    entityType: uid,
    userId: user?.id !== undefined ? String(user.id) : undefined,
    userEmail: user?.email || (user ? user.username : undefined),
    ipAddress: getClientIp(ctx)
  }

  let result: any
  try {
    result = await next()
  } catch (err) {
    await writeActivityLog(strapi, {
      ...base,
      entityId: params.documentId,
      entityTitle: titleOf(before) || titleOf(params.data),
      changes: action === 'create' || action === 'update' ? { after: snapshot(params.data) } : undefined,
      status: 'failed'
    })
    throw err
  }

  // Update/delete of a document that does not exist changes nothing, so there is nothing to record.
  if ((action === 'update' || action === 'delete') && !before && !result) return result

  try {
    const record = action === 'publish' ? result?.entries?.[0] : result
    let changes: unknown
    if (action === 'create') changes = { before: null, after: snapshot(record) }
    else if (action === 'update') changes = diff(before, (await load(record?.documentId || params.documentId)) || record)
    else if (action === 'delete') changes = { before: snapshot(before), after: null }

    await writeActivityLog(strapi, {
      ...base,
      entityId: record?.documentId || params.documentId || before?.documentId,
      entityTitle: titleOf(record) || titleOf(before) || titleOf(params.data) || singleTypeName(strapi, uid),
      changes,
      status: 'success'
    })
  } catch (err) {
    strapi.log.warn(`[activity-log] skipped: ${(err as Error)?.message || err}`)
  }
  return result
}

// Records admin logins (success and failure). Only the email is kept, never the password.
export const loginLogMiddleware = (strapi: any) => async (ctx: any, next: () => Promise<any>) => {
  if (ctx.method !== 'POST' || ctx.path !== '/admin/login') return next()

  let failed = false
  try {
    await next()
    failed = ctx.status >= 400
  } catch (err) {
    failed = true
    throw err
  } finally {
    try {
      const email = typeof ctx.request.body?.email === 'string' ? ctx.request.body.email.trim().toLowerCase() : undefined
      const user = !failed ? ctx.state?.user : null
      await writeActivityLog(strapi, {
        action: 'login',
        entityType: 'admin::user',
        entityId: user?.id !== undefined ? String(user.id) : undefined,
        entityTitle: email,
        userId: user?.id !== undefined ? String(user.id) : undefined,
        userEmail: user?.email || email,
        ipAddress: getClientIp(ctx),
        status: failed ? 'failed' : 'success'
      })
    } catch {
      // never block a login because of logging
    }
  }
}
