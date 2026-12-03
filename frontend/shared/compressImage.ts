// Images are stored in PostgreSQL (cms_media_files.data), so every photo is resized and
// re-encoded in the browser before upload: this keeps the database small and lets admins
// pick ordinary camera or phone photos (often 5-20 MB) without editing them first.

// Hard cap the server accepts for one image. Leaves room for multipart headers under
// Vercel's 4.5 MB payload limit, and is far above what a resized photo needs.
export const MAX_IMAGE_UPLOAD_MIB = 4
export const MAX_IMAGE_UPLOAD_BYTES = MAX_IMAGE_UPLOAD_MIB * 1024 * 1024

// Largest original file an admin may pick (before resizing in the browser).
export const MAX_IMAGE_SOURCE_MIB = 25
export const MAX_IMAGE_SOURCE_BYTES = MAX_IMAGE_SOURCE_MIB * 1024 * 1024

// Web standard: long edge 2560 px is sharp on full-width banners and retina screens.
export const MAX_IMAGE_DIMENSION = 2560
// Size each stored photo aims for; quality steps down until it fits.
export const TARGET_IMAGE_BYTES = Math.round(1.5 * 1024 * 1024)

// Short help line shown under every image picker in the admin.
export const IMAGE_UPLOAD_HINT = `รองรับ JPG, PNG, WebP, GIF และ HEIC ไฟล์ละไม่เกิน ${MAX_IMAGE_SOURCE_MIB} MB ระบบย่อรูปให้อัตโนมัติ ไม่ต้องแต่งรูปก่อน`

export class ImageUploadError extends Error {}

const mb = (bytes: number) => (bytes / (1024 * 1024)).toFixed(1)
const isHeic = (file: File) => /image\/hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name)

function loadImage(file: File): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file)
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image()
    el.onload = () => resolve(el)
    el.onerror = () => reject(new Error('decode'))
    el.src = url
  }).finally(() => setTimeout(() => URL.revokeObjectURL(url), 0))
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise(resolve => canvas.toBlob(resolve, type, quality))
}

/**
 * Resize and re-encode a photo for upload. Throws ImageUploadError with a Thai message
 * the admin page can show as-is. GIF and SVG pass through unchanged (animation/vector).
 */
export async function prepareImageForUpload(file: File): Promise<File> {
  if (file.size > MAX_IMAGE_SOURCE_BYTES) {
    throw new ImageUploadError(`ไฟล์ ${mb(file.size)} MB ใหญ่เกินไป (เลือกได้สูงสุด ${MAX_IMAGE_SOURCE_MIB} MB)`)
  }
  if (typeof window === 'undefined') return file

  if (file.type === 'image/gif' || file.type === 'image/svg+xml') {
    if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
      throw new ImageUploadError(`ไฟล์ GIF ต้องไม่เกิน ${MAX_IMAGE_UPLOAD_MIB} MB (ไฟล์นี้ ${mb(file.size)} MB)`)
    }
    return file
  }
  if (!file.type.startsWith('image/') && !isHeic(file)) {
    throw new ImageUploadError('รองรับเฉพาะไฟล์รูป JPG, PNG, WebP, GIF หรือ HEIC')
  }

  let img: HTMLImageElement
  try {
    img = await loadImage(file)
  } catch {
    throw new ImageUploadError(isHeic(file)
      ? 'เบราว์เซอร์นี้เปิดไฟล์ HEIC จาก iPhone ไม่ได้ กรุณาใช้ Safari หรือแปลงรูปเป็น JPG ก่อน'
      : 'เปิดไฟล์รูปนี้ไม่ได้ กรุณาลองไฟล์ JPG, PNG หรือ WebP')
  }

  let width = img.naturalWidth || img.width
  let height = img.naturalHeight || img.height
  const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(width, height))
  width = Math.max(1, Math.round(width * scale))
  height = Math.max(1, Math.round(height * scale))

  const alreadyFine = scale === 1 && file.size <= TARGET_IMAGE_BYTES &&
    ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
  if (alreadyFine) return file

  // PNG/WebP may be transparent (logos): keep transparency with WebP where the browser
  // can encode it; otherwise use JPEG on a white background.
  const mayHaveAlpha = file.type === 'image/png' || file.type === 'image/webp'
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new ImageUploadError('เบราว์เซอร์นี้ย่อรูปไม่ได้ กรุณาลองเบราว์เซอร์อื่น')

  let best: Blob | null = null
  for (let attempt = 0; attempt < 6; attempt++) {
    canvas.width = width
    canvas.height = height
    ctx.clearRect(0, 0, width, height)
    let type = mayHaveAlpha ? 'image/webp' : 'image/jpeg'
    const quality = Math.max(0.6, 0.88 - attempt * 0.07)
    ctx.drawImage(img, 0, 0, width, height)
    let blob = await toBlob(canvas, type, quality)
    if (blob && blob.type !== type) {
      // Browser cannot encode WebP (older Safari): redraw on white and use JPEG.
      type = 'image/jpeg'
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, width, height)
      ctx.drawImage(img, 0, 0, width, height)
      blob = await toBlob(canvas, type, quality)
    }
    if (blob && (!best || blob.size < best.size)) best = blob
    if (blob && blob.size <= TARGET_IMAGE_BYTES) break
    if (attempt >= 2 && Math.max(width, height) > 1000) {
      width = Math.max(1, Math.round(width * 0.85))
      height = Math.max(1, Math.round(height * 0.85))
    }
  }

  if (!best || best.size > MAX_IMAGE_UPLOAD_BYTES) {
    throw new ImageUploadError('ย่อรูปให้เล็กพอไม่ได้ กรุณาลองรูปอื่น')
  }
  const ext = best.type === 'image/webp' ? 'webp' : 'jpg'
  const name = (file.name.replace(/\.[^.]+$/, '') || 'image') + '.' + ext
  return new File([best], name, { type: best.type })
}

/** @deprecated use prepareImageForUpload; kept so older imports still compile. */
export async function compressImageIfNeeded(file: File): Promise<File> {
  return prepareImageForUpload(file)
}
