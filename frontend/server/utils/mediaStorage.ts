import { createReadStream, existsSync, type ReadStream } from 'node:fs'
import { chmod, mkdir, readFile, rename, stat, unlink, writeFile } from 'node:fs/promises'
import { randomBytes } from 'node:crypto'
import { dirname, isAbsolute, normalize, resolve, sep } from 'node:path'

export interface DetectedMediaType {
  mime: string
  ext: string
}

export const IMAGE_MIMES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp'
] as const

export const DOCUMENT_MIMES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation'
] as const

/** คืนพาธโฟลเดอร์เก็บไฟล์อัปโหลดถาวรจาก env UPLOAD_DIR (ค่าเริ่มต้น ./uploads) */
export function getUploadDir(): string {
  return resolve(process.env.UPLOAD_DIR?.trim() || './uploads')
}

/** ตรวจพาธสัมพัทธ์ไม่ให้หลุดออกนอก UPLOAD_DIR (กัน ../, null byte, absolute path) */
export function resolveSafeUploadPath(relPath: string | null | undefined): string | null {
  if (!relPath || typeof relPath !== 'string') return null
  if (relPath.includes('\0')) return null
  const trimmed = relPath.trim().replace(/\\/g, '/')
  if (!trimmed || trimmed.startsWith('/') || isAbsolute(trimmed)) return null
  const cleaned = normalize(trimmed)
  if (!cleaned || cleaned === '.' || cleaned.startsWith('..') || cleaned.includes(`..${sep}`)) {
    return null
  }
  const baseDir = getUploadDir()
  const fullPath = resolve(baseDir, cleaned)
  if (fullPath !== baseDir && !fullPath.startsWith(baseDir + sep)) {
    return null
  }
  return fullPath
}

/** ตรวจชนิดไฟล์จาก magic bytes จริง (ไม่เชื่อชื่อไฟล์หรือ Content-Type ที่ผู้ใช้ส่งมา) */
export function detectMediaType(
  buf: Buffer,
  allowedMimes?: readonly string[]
): DetectedMediaType | null {
  if (!buf || buf.length < 4) return null

  let detected: DetectedMediaType | null = null
  const head = buf.subarray(0, 12)

  if (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) {
    detected = { mime: 'image/jpeg', ext: 'jpg' }
  } else if (head.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    detected = { mime: 'image/png', ext: 'png' }
  } else if (head.subarray(0, 4).toString('latin1') === 'GIF8') {
    detected = { mime: 'image/gif', ext: 'gif' }
  } else if (head.subarray(0, 4).toString('latin1') === 'RIFF' && head.subarray(8, 12).toString('latin1') === 'WEBP') {
    detected = { mime: 'image/webp', ext: 'webp' }
  } else if (head.subarray(0, 5).toString('latin1') === '%PDF-') {
    detected = { mime: 'application/pdf', ext: 'pdf' }
  } else if (head[0] === 0x50 && head[1] === 0x4b && head[2] === 0x03 && head[3] === 0x04) {
    // Office Open XML (DOCX/XLSX/PPTX) ใช้โครงสร้าง ZIP ที่มีโฟลเดอร์ word/ xl/ ppt/
    const ascii = buf.toString('latin1')
    if (ascii.includes('word/')) {
      detected = { mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', ext: 'docx' }
    } else if (ascii.includes('xl/')) {
      detected = { mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', ext: 'xlsx' }
    } else if (ascii.includes('ppt/')) {
      detected = { mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', ext: 'pptx' }
    }
  }

  if (!detected) return null
  if (allowedMimes && !allowedMimes.includes(detected.mime)) return null
  return detected
}

/** Folder names a new upload may be filed under. Anything else goes to "other". */
export const MEDIA_FOLDERS = ['products', 'news', 'pages', 'about', 'contact', 'hero', 'other'] as const

/** Readable ASCII part of a file name: Thai and unsafe characters are dropped, spaces become "-". */
export function readableSlug(text: string | null | undefined, fallback = 'image'): string {
  const slug = String(text ?? '')
    .replace(/\.[^.]*$/, '')
    .normalize('NFKD')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
    .slice(0, 40)
  return slug || fallback
}

/** Saves a file atomically as <folder>/<readable-name>-<6 hex>.<ext>. A new name is picked if the file exists. */
export async function saveUploadedMedia(
  buf: Buffer,
  ext: string,
  options: { folder?: string; name?: string } = {}
): Promise<{ relPath: string; fullPath: string }> {
  const safeExt = ext.toLowerCase().replace(/[^a-z0-9]/g, '')
  if (!safeExt) throw new Error('Invalid file extension')

  const folder = (MEDIA_FOLDERS as readonly string[]).includes(options.folder ?? '') ? options.folder! : 'other'
  const base = readableSlug(options.name)
  let relPath = ''
  let fullPath: string | null = null
  for (let attempt = 0; attempt < 5; attempt++) {
    relPath = `${folder}/${base}-${randomBytes(3).toString('hex')}.${safeExt}`
    fullPath = resolveSafeUploadPath(relPath)
    if (!fullPath) throw new Error('Unsafe upload path')
    if (!existsSync(fullPath)) break
    fullPath = null
  }
  if (!fullPath) throw new Error('Could not pick a free file name')

  const dir = dirname(fullPath)
  await mkdir(dir, { recursive: true, mode: 0o750 })

  const tmpPath = resolve(dir, `.tmp-${randomBytes(8).toString('hex')}`)
  try {
    await writeFile(tmpPath, buf, { mode: 0o640 })
    await chmod(tmpPath, 0o640).catch(() => {})
    await rename(tmpPath, fullPath)
  } catch (err) {
    await unlink(tmpPath).catch(() => {})
    throw err
  }

  return { relPath, fullPath }
}

/** ลบไฟล์ออกจากดิสก์อย่างปลอดภัย (ไม่ error หากไฟล์ไม่มีอยู่แล้ว) */
export async function deleteStoredMedia(relPath: string | null | undefined): Promise<void> {
  const fullPath = resolveSafeUploadPath(relPath)
  if (!fullPath) return
  try {
    await unlink(fullPath)
  } catch (err: any) {
    if (err?.code !== 'ENOENT') throw err
  }
}

/** เปิด stream อ่านไฟล์จากดิสก์ (คืน null หากไม่มีไฟล์ เพื่อให้ถอยไปอ่านจาก data ใน DB ได้) */
export async function openMediaReadStream(
  relPath: string | null | undefined
): Promise<{ stream: ReadStream; size: number } | null> {
  const fullPath = resolveSafeUploadPath(relPath)
  if (!fullPath) return null
  try {
    const st = await stat(fullPath)
    if (!st.isFile()) return null
    return { stream: createReadStream(fullPath), size: st.size }
  } catch {
    return null
  }
}

/** ฟังก์ชันกลางอ่านเนื้อไฟล์เป็น Buffer รองรับทั้งไฟล์บนดิสก์และ fallback จาก DB data */
export async function readMediaBuffer(media: {
  filePath?: string | null
  data?: Uint8Array | Buffer | null
}): Promise<Buffer | null> {
  const fullPath = resolveSafeUploadPath(media.filePath)
  if (fullPath) {
    try {
      const st = await stat(fullPath)
      if (st.isFile()) {
        return await readFile(fullPath)
      }
    } catch {
      // Fallback to DB data below
    }
  }
  return media.data ? Buffer.from(media.data) : null
}
