import { createError, getRequestIP, setResponseHeader, type H3Event } from 'h3'

// ตัวจำกัดจำนวนคำขอ (rate limit) แบบเก็บในหน่วยความจำของโปรเซสเดียว ไม่ต้องใช้ Redis
// กันการยิงซ้ำๆ จากสคริปต์/บอท: ล็อกอินเดารหัส, ส่งฟอร์มสแปม, ยิง API รัวๆ
// หมายเหตุ: ป้องกัน DDoS ระดับปริมาณมหาศาลต้องมีด่านหน้า (เช่น Cloudflare ฟรี) เพิ่มอีกชั้น ดู docs/SECURITY-DDOS.md

type Bucket = { count: number; resetAt: number }
const buckets = new Map<string, Bucket>()
const MAX_BUCKETS = 50_000

let cleaner: ReturnType<typeof setInterval> | undefined
function ensureCleaner() {
  if (cleaner) return
  cleaner = setInterval(() => {
    const now = Date.now()
    for (const [key, bucket] of buckets) if (bucket.resetAt <= now) buckets.delete(key)
  }, 60_000)
  cleaner.unref?.()
}

export const rateLimitDisabled = () => process.env.RATE_LIMIT_DISABLED === '1'

// IP ของผู้เรียก: ถ้าเว็บอยู่หลัง nginx/Cloudflare ให้เชื่อ x-forwarded-for (ตั้ง TRUST_PROXY=0 เพื่อปิด)
export function clientIp(event: H3Event) {
  const trust = process.env.TRUST_PROXY !== '0'
  const cf = trust ? event.node.req.headers['cf-connecting-ip'] : undefined
  if (typeof cf === 'string' && cf) return cf.trim()
  return getRequestIP(event, { xForwardedFor: trust }) || 'unknown'
}

// นับ 1 คำขอในหน้าต่างเวลา คืนข้อมูลว่าเกินหรือยัง
export function hit(key: string, limit: number, windowMs: number) {
  ensureCleaner()
  const now = Date.now()
  let bucket = buckets.get(key)
  if (!bucket || bucket.resetAt <= now) {
    if (buckets.size >= MAX_BUCKETS) buckets.clear() // กันหน่วยความจำบวมเวลาถูกยิงด้วย IP ปลอมจำนวนมาก
    bucket = { count: 0, resetAt: now + windowMs }
    buckets.set(key, bucket)
  }
  bucket.count++
  return { allowed: bucket.count <= limit, remaining: Math.max(0, limit - bucket.count), retryAfterSec: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)) }
}

export function peek(key: string) {
  const bucket = buckets.get(key)
  return bucket && bucket.resetAt > Date.now() ? bucket : null
}
export const clearKey = (key: string) => { buckets.delete(key) }

export function tooMany(event: H3Event, retryAfterSec: number, message = 'มีการส่งคำขอถี่เกินไป กรุณารอสักครู่แล้วลองใหม่'): never {
  setResponseHeader(event, 'Retry-After', retryAfterSec)
  throw createError({ statusCode: 429, statusMessage: message })
}

// ใช้ในแต่ละ endpoint: เกินกำหนดแล้วตอบ 429 ทันที
export function enforceRateLimit(event: H3Event, name: string, limit: number, windowMs: number, message?: string) {
  if (rateLimitDisabled()) return
  const result = hit(`${name}:${clientIp(event)}`, limit, windowMs)
  if (!result.allowed) tooMany(event, result.retryAfterSec, message)
}
