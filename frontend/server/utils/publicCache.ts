interface CacheEntry<T> {
  value: T
  expiresAt: number
}

const store = new Map<string, CacheEntry<unknown>>()
const inFlight = new Map<string, Promise<unknown>>()
const DEFAULT_TTL_MS = 60_000

/**
 * พักผลลัพธ์ของ API สาธารณะไว้ใน RAM ชั่วคราว (ค่าเริ่มต้น 60 วินาที)
 * และรวมคำขอที่ยิงเข้ามาพร้อมกันด้วย key เดียวกัน เพื่อลดโหลดฐานข้อมูลและลดเวลา TTFB
 */
export async function getCachedPublic<T>(
  key: string,
  loader: () => Promise<T>,
  ttlMs = DEFAULT_TTL_MS
): Promise<T> {
  const now = Date.now()
  const hit = store.get(key)
  if (hit && hit.expiresAt > now) {
    return hit.value as T
  }

  const pending = inFlight.get(key)
  if (pending) {
    return pending as Promise<T>
  }

  const promise = loader()
    .then((value) => {
      store.set(key, { value, expiresAt: Date.now() + ttlMs })
      return value
    })
    .finally(() => {
      inFlight.delete(key)
    })

  inFlight.set(key, promise)
  return promise
}

/**
 * ล้างแคชสาธารณะทันทีเมื่อแอดมินมีการแก้ไข เผยแพร่ หรือลบข้อมูล
 */
export function invalidatePublicCache(prefix?: string) {
  if (!prefix) {
    store.clear()
    return
  }
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) store.delete(key)
  }
}
