import { getPrisma } from '../utils/prisma'
import { purgeExpiredTrash, purgeOldActivityLogs } from '../utils/db'

const ONE_DAY_MS = 24 * 60 * 60 * 1000

export default defineNitroPlugin(() => {
  // ล้างถังขยะที่หมดอายุ (+ รูปค้างบนดิสก์) และ activity_logs เก่าเกินกำหนดทุก 24 ชั่วโมง
  const timer = setInterval(async () => {
    try {
      const prisma = await getPrisma()
      const now = new Date()
      await purgeExpiredTrash(prisma, now)
      await purgeOldActivityLogs(prisma, now)
    } catch (err) {
      console.warn('[maintenance] daily cleanup failed:', err)
    }
  }, ONE_DAY_MS)

  timer.unref()
})
