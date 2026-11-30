import { defineEventHandler, getQuery, createError } from 'h3'
import { getStrapiBaseUrl, requireAdminToken, adminHeaders } from '../../utils/strapiAdmin'

const LOG_UID = 'api::activity-log.activity-log'
const ACTIONS = new Set(['create', 'update', 'delete', 'login', 'logout', 'publish'])
const STATUSES = new Set(['success', 'failed'])
const isIsoDate = (value: unknown) => typeof value === 'string' && !Number.isNaN(Date.parse(value))

// อ่านประวัติการใช้งาน (อ่านอย่างเดียว) พร้อมตัวกรอง ผู้ใช้ / ประเภท / การกระทำ / สถานะ / ช่วงวันที่
export default defineEventHandler(async (event) => {
  const token = requireAdminToken(event)
  const q = getQuery(event)
  const strapiUrl = getStrapiBaseUrl()

  const filters: Array<[string, string, string]> = []
  if (typeof q.userEmail === 'string' && q.userEmail) filters.push(['userEmail', '$eqi', q.userEmail.slice(0, 255)])
  if (typeof q.entityType === 'string' && q.entityType) filters.push(['entityType', '$eq', q.entityType.slice(0, 255)])
  if (typeof q.action === 'string' && ACTIONS.has(q.action)) filters.push(['action', '$eq', q.action])
  if (typeof q.status === 'string' && STATUSES.has(q.status)) filters.push(['status', '$eq', q.status])
  if (isIsoDate(q.from)) filters.push(['createdAt', '$gte', new Date(q.from as string).toISOString()])
  if (isIsoDate(q.to)) filters.push(['createdAt', '$lte', new Date(q.to as string).toISOString()])

  const page = Math.max(1, Number(q.page) || 1)
  const pageSize = Math.min(100, Math.max(1, Number(q.pageSize) || 25))
  const query: Record<string, string | number> = { page, pageSize, sort: 'createdAt:desc' }
  filters.forEach(([field, op, value], i) => {
    query[`filters[$and][${i}][${field}][${op}]`] = value
  })

  const headers = adminHeaders(event, token)
  try {
    const [logs, users] = await Promise.all([
      $fetch<any>(`${strapiUrl}/content-manager/collection-types/${LOG_UID}`, { headers, query }),
      // รายชื่อผู้ดูแลสำหรับตัวกรอง (ถ้าโหลดไม่ได้ก็ยังแสดงประวัติได้)
      page === 1
        ? $fetch<any>(`${strapiUrl}/admin/users`, { headers, query: { pageSize: 100 } }).catch(() => null)
        : Promise.resolve(null)
    ])
    const userList = users?.data?.results || users?.results || null
    return {
      results: logs?.results || [],
      pagination: logs?.pagination || { page, pageSize, total: 0, pageCount: 0 },
      users: userList ? userList.map((u: any) => ({ id: u.id, email: u.email, name: [u.firstname, u.lastname].filter(Boolean).join(' ') })) : null
    }
  } catch (err: any) {
    throw createError({
      statusCode: err?.statusCode || err?.response?.status || 500,
      statusMessage: err?.data?.error?.message || 'ไม่สามารถโหลดประวัติการใช้งานได้'
    })
  }
})
