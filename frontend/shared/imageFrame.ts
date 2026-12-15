// ตำแหน่งรูปในกรอบ เก็บต่อท้ายลิงก์รูป เช่น /api/media/12#pos=40,60,1.5
// (ตำแหน่งแนวนอน %, ตำแหน่งแนวตั้ง %, ซูม และ ,c ถ้าเลือก "เห็นทั้งรูป") ส่วนหลัง # ไม่ถูกส่งไปเซิร์ฟเวอร์
// รูปเก่าที่ไม่มีค่านี้จะแสดงกึ่งกลางเหมือนเดิมทุกประการ
export type ImageFrame = { x: number; y: number; zoom: number; fit: 'cover' | 'contain' }

export const MIN_FRAME_ZOOM = 1
export const MAX_FRAME_ZOOM = 3
const PREFIX = '#pos='

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export function normalizeFrame(frame: Partial<ImageFrame>): ImageFrame {
  const n = (value: unknown, fallback: number) => (typeof value === 'number' && Number.isFinite(value) ? value : fallback)
  return {
    x: clamp(n(frame.x, 50), 0, 100),
    y: clamp(n(frame.y, 50), 0, 100),
    zoom: clamp(n(frame.zoom, 1), MIN_FRAME_ZOOM, MAX_FRAME_ZOOM),
    fit: frame.fit === 'contain' ? 'contain' : 'cover'
  }
}

export const isDefaultFrame = (frame: ImageFrame, defaultFit: 'cover' | 'contain' = 'cover') => frame.x === 50 && frame.y === 50 && frame.zoom === 1 && frame.fit === defaultFit

export function splitImageFrame(url?: string | null): { src: string; frame: ImageFrame | null } {
  const text = url || ''
  const at = text.indexOf(PREFIX)
  if (at < 0) return { src: text, frame: null }
  const [x, y, zoom, mode] = text.slice(at + PREFIX.length).split(',')
  const frame = normalizeFrame({ x: Number(x), y: Number(y), zoom: Number(zoom), fit: mode === 'c' ? 'contain' : 'cover' })
  return { src: text.slice(0, at), frame }
}

// defaultFit: โหมดที่กรอบนั้นใช้อยู่แล้วเมื่อรูปไม่มีค่า (เช่น ปกหน้ารายละเอียดสินค้าเดิมเป็น 'contain')
export function joinImageFrame(src: string, frame: ImageFrame | null, defaultFit: 'cover' | 'contain' = 'cover'): string {
  const base = splitImageFrame(src).src
  if (!frame) return base
  const f = normalizeFrame(frame)
  if (isDefaultFrame(f, defaultFit)) return base
  const r = (value: number) => String(Math.round(value * 100) / 100)
  return `${base}${PREFIX}${r(f.x)},${r(f.y)},${r(f.zoom)}${f.fit === 'contain' ? ',c' : ''}`
}

// ขนาดกล่องที่ซูมแล้ว: ขยายเป็น zoom เท่า แล้วเลื่อนตามตำแหน่ง รูปจึงเต็มกรอบเสมอ ไม่มีช่องว่าง
export function frameBoxStyle(frame: ImageFrame) {
  const extra = frame.zoom - 1
  return {
    width: frame.zoom * 100 + '%',
    height: frame.zoom * 100 + '%',
    left: -extra * frame.x + '%',
    top: -extra * frame.y + '%'
  }
}
