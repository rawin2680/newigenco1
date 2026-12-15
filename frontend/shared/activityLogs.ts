export const activityHistoryStartsAt = '2026-12-10T09:35:07+07:00'

export const activityCategories = [
  { id: 'auth', label: 'การเข้าสู่ระบบ', entities: ['auth'] },
  { id: 'users', label: 'บัญชีผู้ใช้', entities: ['admin-user'] },
  { id: 'news', label: 'ข่าวสาร', entities: ['news'] },
  { id: 'products', label: 'สินค้าและบริการ', entities: ['product'] },
  { id: 'inquiries', label: 'ข้อความติดต่อลูกค้า', entities: ['inquiry', 'inquiry-email-template'] },
  { id: 'website', label: 'เนื้อหาเว็บไซต์', entities: ['portfolio', 'site-cover', 'navbar-config', 'contact-page', 'about-page', 'location-page', 'history-page', 'careers-page', 'policy-page', 'values-page', 'pdpa-page'] },
  { id: 'media', label: 'ไฟล์และรูปภาพ', entities: ['media'] },
  { id: 'other', label: 'อื่น ๆ', entities: [] }
]

export const activityActions = [
  { id: 'auth', label: 'เข้าสู่ระบบ / รหัสผ่าน', actions: ['LOGIN', 'PASSWORD_CHANGE', 'PASSWORD_RESET'] },
  { id: 'create', label: 'เพิ่มข้อมูล', actions: ['CREATE', 'USER_CREATE'] },
  { id: 'update', label: 'แก้ไข', actions: ['UPDATE', 'USER_UPDATE'] },
  { id: 'publish', label: 'เผยแพร่ / ซ่อน', actions: ['PUBLISH', 'UNPUBLISH'] },
  { id: 'delete', label: 'ลบ', actions: ['DELETE', 'USER_DELETE'] },
  { id: 'restore', label: 'กู้คืน', actions: ['RESTORE'] },
  { id: 'upload', label: 'อัปโหลด', actions: ['UPLOAD'] },
  { id: 'email', label: 'ส่งอีเมล', actions: ['SEND_EMAIL'] }
]

const actionLabels: Record<string, string> = {
  LOGIN: 'เข้าสู่ระบบ', PASSWORD_CHANGE: 'เปลี่ยนรหัสผ่าน', PASSWORD_RESET: 'รีเซ็ตรหัสผ่าน',
  CREATE: 'เพิ่มข้อมูล', USER_CREATE: 'เพิ่มบัญชี', UPDATE: 'แก้ไข', USER_UPDATE: 'แก้ไขบัญชี',
  PUBLISH: 'เผยแพร่', UNPUBLISH: 'ซ่อน', DELETE: 'ลบ', USER_DELETE: 'ลบบัญชี',
  RESTORE: 'กู้คืน', UPLOAD: 'อัปโหลด', SEND_EMAIL: 'ส่งอีเมล'
}

export const passwordChangePrefix = 'เปลี่ยนรหัสผ่าน'
export const activityContentEntities = activityCategories
  .filter(({ id }) => ['news', 'products', 'website', 'media'].includes(id))
  .flatMap(({ entities }) => entities)

export function activityCategory(entity: string) {
  return activityCategories.find(({ entities }) => entities.includes(entity)) ?? activityCategories[7]!
}

export function activityAction(action: string, summary: string) {
  const key = action === 'USER_UPDATE' && summary.startsWith(passwordChangePrefix) ? 'PASSWORD_CHANGE' : action
  return { label: actionLabels[key] ?? key, group: activityActions.find(({ actions }) => actions.includes(key))?.id ?? 'other' }
}

export interface ActivityLogRow {
  id: number
  action: string
  entity: string
  summary: string
  actorEmail: string
  createdAt: string
  relatedUrl?: string
}

export interface ActivityLogPage {
  results: ActivityLogRow[]
  total: number
  totals: { all: number; login: number; content: number; users: number }
  options: {
    actions: { id: string; label: string }[]
    categories: { id: string; label: string }[]
  }
}

export const activityTimeFormat = new Intl.DateTimeFormat('th-TH', {
  day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  second: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Bangkok'
})

export function activityCsvCell(value: string) {
  // Prevent spreadsheet applications from executing cells as formulas.
  const safe = /^[\s\uFEFF]*[=+@-]|^[\t\r\n]/u.test(value) ? "'" + value : value
  return '"' + safe.replaceAll('"', '""') + '"'
}
