import { onMounted, onBeforeUnmount } from 'vue'

// ช่องสื่อสารระหว่างแท็บ: หน้าแอดมินแจ้งหน้าเว็บหลัก (ในเบราว์เซอร์เดียวกัน) ให้โหลดข้อมูลใหม่ทันที
export const CONTENT_CHANNEL = 'igenco-content'
const MIN_VISIBILITY_GAP_MS = 60_000

export const notifyContentChanged = (kind?: string) => {
  if (!import.meta.client || typeof BroadcastChannel === 'undefined') return
  try {
    const channel = new BroadcastChannel(CONTENT_CHANNEL)
    channel.postMessage({ type: 'content-changed', kind, at: Date.now() })
    channel.close()
  } catch {
    // ไม่รองรับ / ถูกบล็อก
  }
}

/**
 * อัปเดตข้อมูลหน้าเว็บเมื่อ:
 * - หน้าแอดมินส่งข้อความแจ้งเปลี่ยนข้อมูลผ่าน BroadcastChannel (ทำงานทันที)
 * - ผู้ใช้สลับกลับมาที่แท็บหลังจากอยู่แท็บอื่นเกิน 60 วินาที
 * ไม่ยิง polling ซ้ำทุก 5 วินาทีเพื่อลดภาระเครื่องผู้ใช้และฐานข้อมูล
 */
export const useLiveRefresh = (refreshFn: () => Promise<unknown> | unknown, interval = 0) => {
  let timer: ReturnType<typeof setInterval> | undefined
  let channel: BroadcastChannel | undefined
  let running = false
  let lastRunAt = Date.now()

  const run = async (force = false) => {
    if (running) return
    if (!force && document.visibilityState !== 'visible') return
    if (!force && Date.now() - lastRunAt < MIN_VISIBILITY_GAP_MS) return
    running = true
    try {
      await refreshFn()
      lastRunAt = Date.now()
    } catch {
      // เงียบไว้
    } finally {
      running = false
    }
  }

  const stop = () => {
    if (timer) clearInterval(timer)
    timer = undefined
  }
  const start = () => {
    stop()
    if (interval > 0) timer = setInterval(() => run(), interval)
  }
  const onVisibility = () => {
    if (document.visibilityState === 'visible') {
      run()
      start()
    } else {
      stop()
    }
  }

  onMounted(() => {
    document.addEventListener('visibilitychange', onVisibility)
    if (document.visibilityState === 'visible' && interval > 0) start()
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        channel = new BroadcastChannel(CONTENT_CHANNEL)
        channel.onmessage = () => run(true)
      } catch {
        channel = undefined
      }
    }
  })

  onBeforeUnmount(() => {
    stop()
    document.removeEventListener('visibilitychange', onVisibility)
    channel?.close()
    channel = undefined
  })

  return { refreshNow: () => run(true) }
}

// ลายเซ็นข้อมูลอย่างง่าย ใช้ตรวจว่าข้อมูลเปลี่ยนจริงก่อนอัปเดตหน้าจอ (กันจอกระพริบ)
export const contentSignature = (data: unknown) => {
  try {
    return JSON.stringify(data)
  } catch {
    return String(Date.now())
  }
}
