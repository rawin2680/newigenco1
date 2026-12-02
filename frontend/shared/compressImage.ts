// Leave room for multipart headers under Vercel's 4.5 MB payload limit.
export const MAX_IMAGE_UPLOAD_MIB = 4
export const MAX_IMAGE_UPLOAD_BYTES = MAX_IMAGE_UPLOAD_MIB * 1024 * 1024

export async function compressImageIfNeeded(file: File, maxBytes = MAX_IMAGE_UPLOAD_BYTES): Promise<File> {
  if (typeof window === 'undefined' || file.size <= maxBytes) return file
  if (!file.type.startsWith('image/') || file.type === 'image/gif' || file.type === 'image/svg+xml') {
    return file
  }

  try {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result || ''))
      reader.onerror = () => reject(new Error('Failed to read image'))
      reader.readAsDataURL(file)
    })

    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error('Failed to decode image'))
      el.src = dataUrl
    })

    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (!ctx) return file

    let width = img.naturalWidth || img.width
    let height = img.naturalHeight || img.height
    const maxDim = 1920
    if (width > maxDim || height > maxDim) {
      const scale = Math.min(maxDim / width, maxDim / height)
      width = Math.max(1, Math.round(width * scale))
      height = Math.max(1, Math.round(height * scale))
    }

    for (let attempt = 0; attempt < 5; attempt++) {
      canvas.width = width
      canvas.height = height
      ctx.clearRect(0, 0, width, height)
      ctx.drawImage(img, 0, 0, width, height)

      const quality = Math.max(0.45, 0.86 - attempt * 0.1)
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', quality))
      if (blob && (blob.size <= maxBytes || attempt === 4)) {
        const nextName = file.name.replace(/\.[^.]+$/, '') + '.jpg'
        return new File([blob], nextName, { type: 'image/jpeg' })
      }
      width = Math.max(400, Math.round(width * 0.8))
      height = Math.max(400, Math.round(height * 0.8))
    }
  } catch {
    return file
  }

  return file
}
