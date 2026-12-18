import { defineEventHandler, getMethod, setResponseHeader } from 'h3'
import { clientIp, hit, rateLimitDisabled, tooMany } from '../utils/rateLimit'

// ด่านจำกัดคำขอต่อ IP ทั้งเว็บ (รันก่อนทุกเส้นทาง) ค่าตั้งไว้ใจกว้างพอสำหรับผู้ใช้จริง/ออฟฟิศที่ใช้ IP เดียวกัน
// ปรับได้ด้วยตัวแปรแวดล้อม RATE_LIMIT_API_PER_MIN, RATE_LIMIT_PAGE_PER_MIN, RATE_LIMIT_ADMIN_PER_MIN
const num = (value: string | undefined, fallback: number) => { const n = Number(value); return Number.isFinite(n) && n > 0 ? n : fallback }
const API_PER_MIN = num(process.env.RATE_LIMIT_API_PER_MIN, 600)
const ADMIN_PER_MIN = num(process.env.RATE_LIMIT_ADMIN_PER_MIN, 1200)
const PAGE_PER_MIN = num(process.env.RATE_LIMIT_PAGE_PER_MIN, 300)
const MINUTE = 60_000

const STATIC = /^\/(_nuxt|__nuxt|_ipx|images|fonts|favicon|robots\.txt|sitemap|apple-touch|manifest|\.well-known)/i
const FILE = /\.(?:css|js|mjs|map|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|otf|mp4|webm|txt|xml|json)$/i

export default defineEventHandler((event) => {
  if (rateLimitDisabled()) return
  const path = (event.path || '/').split('?')[0] || '/'
  if (STATIC.test(path) || FILE.test(path)) return
  // ภาพจากฐานข้อมูล/ดิสก์ มีแคชอยู่แล้ว ไม่นับรวม
  if (path.startsWith('/api/media/')) return
  const ip = clientIp(event)
  const method = getMethod(event)

  let scope: string
  let limit: number
  if (path.startsWith('/api/admin/')) { scope = 'admin'; limit = ADMIN_PER_MIN }
  else if (path.startsWith('/api/')) { scope = 'api'; limit = API_PER_MIN }
  else if (method === 'GET' || method === 'HEAD') { scope = 'page'; limit = PAGE_PER_MIN }
  else { scope = 'page-write'; limit = 60 }

  const result = hit(`mw:${scope}:${ip}`, limit, MINUTE)
  setResponseHeader(event, 'X-RateLimit-Limit', limit)
  setResponseHeader(event, 'X-RateLimit-Remaining', result.remaining)
  if (!result.allowed) tooMany(event, result.retryAfterSec)
})
