/**
 * Contact form endpoint
 *
 * ⚠️ ทำงานเฉพาะเมื่อ deploy โหมด SSR/Node (`nuxt build` + `node .output/server/index.mjs`)
 * โหมด static (`nuxt generate`) จะไม่มี route นี้ → ฝั่ง client fallback เป็น mailto
 *
 * Security notes:
 *  - honeypot: ตอบ 200 หลอก bot ไม่ให้รู้ว่าโดนจับได้
 *  - rate limit: in-memory ต่อ IP — พอสำหรับ single replica
 *    ⚠️ ถ้า scale หลาย pod บน K8S ต้องย้ายไป Redis ไม่งั้น limit หย่อนตามจำนวน replica
 *  - ตัดความยาวทุก field ป้องกัน payload bomb
 *  - ไม่ log เนื้อหาข้อความ (มีข้อมูลส่วนบุคคล — PDPA)
 */

interface ContactPayload {
  name?: unknown
  org?: unknown
  email?: unknown
  phone?: unknown
  message?: unknown
  product?: unknown
  website?: unknown
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const LIMIT_MAX = 5
const LIMIT_WINDOW_MS = 10 * 60 * 1000 // 10 นาที
const hits = new Map<string, { count: number, resetAt: number }>()

function rateLimited(ip: string): boolean {
  const now = Date.now()
  const entry = hits.get(ip)

  if (!entry || now > entry.resetAt) {
    hits.set(ip, { count: 1, resetAt: now + LIMIT_WINDOW_MS })

    // กัน map โตไม่จำกัดในกระบวนการที่รันยาว
    if (hits.size > 5000) {
      for (const [k, v] of hits) if (now > v.resetAt) hits.delete(k)
    }
    return false
  }

  entry.count += 1
  return entry.count > LIMIT_MAX
}

function str(v: unknown, max: number): string {
  return typeof v === 'string' ? v.trim().slice(0, max) : ''
}

export default defineEventHandler(async (event) => {
  const ip
    = getRequestHeader(event, 'x-forwarded-for')?.split(',')[0]?.trim()
      || getRequestHeader(event, 'x-real-ip')
      || event.node.req.socket.remoteAddress
      || 'unknown'

  if (rateLimited(ip)) {
    throw createError({
      statusCode: 429,
      statusMessage: 'ส่งบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่',
    })
  }

  const body = await readBody<ContactPayload>(event)

  // honeypot — ตอบสำเร็จหลอก bot ไม่ให้ปรับตัว
  if (str(body?.website, 200) !== '') {
    return { ok: true }
  }

  const payload = {
    name: str(body?.name, 120),
    org: str(body?.org, 160),
    email: str(body?.email, 160),
    phone: str(body?.phone, 40),
    message: str(body?.message, 4000),
    product: '',
  }

  // ผลิตภัณฑ์ที่สนใจ (ไม่บังคับ): รับเฉพาะ slug ที่มีจริง แล้วส่งชื่อสินค้าไปกับ webhook
  const productSlug = str(body?.product, 80)
  if (productSlug) {
    const list = await $fetch<ProductList>('/api/content/products').catch(() => null)
    const match = list && [list.igen, ...list.products].find(p => p.slug === productSlug)
    if (match) payload.product = match.altName ? `${match.name} (${match.altName})` : match.name
  }

  const invalid: string[] = []
  if (payload.name.length < 2) invalid.push('name')
  if (payload.org.length < 2) invalid.push('org')
  if (!EMAIL_RE.test(payload.email)) invalid.push('email')
  if (payload.message.length < 10) invalid.push('message')

  if (invalid.length) {
    throw createError({
      statusCode: 422,
      statusMessage: 'ข้อมูลไม่ครบถ้วน',
      data: { fields: invalid },
    })
  }

  const config = useRuntimeConfig(event)

  if (config.contactWebhookUrl) {
    try {
      await $fetch(config.contactWebhookUrl, {
        method: 'POST',
        body: { source: 'igen-web/contact', receivedAt: new Date().toISOString(), ...payload },
        timeout: 8000,
      })
    }
    catch {
      // ไม่ log payload (PDPA) — log แค่ว่าปลายทางล้มเหลว
      console.error('[contact] forward to webhook failed')
      throw createError({
        statusCode: 502,
        statusMessage: 'ส่งต่อข้อความไม่สำเร็จ กรุณาติดต่อทางอีเมลแทน',
      })
    }
  }
  else {
    // ยังไม่ตั้ง webhook — บันทึกไว้ให้เห็นใน log ว่ามี lead เข้ามา (ไม่ log เนื้อหา)
    console.info(`[contact] lead received from org="${payload.org}" (webhook ยังไม่ได้ตั้งค่า)`)
  }

  return { ok: true }
})
