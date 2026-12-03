import { prepareImageForUpload, ImageUploadError } from './compressImage'

/**
 * Upload photos one by one (resized in the browser first). Returns how many failed;
 * onError receives a Thai reason for each failure so the editor can show it.
 */
export async function uploadNewsPhotos(
  files: File[],
  add: (photo: { id: number; url: string }) => void,
  onError?: (reason: string) => void
) {
  let failed = 0
  for (const rawFile of files) {
    try {
      const file = await prepareImageForUpload(rawFile)
      const body = new FormData()
      body.append('files', file)
      const photo = await $fetch<{ id: number; url: string }>('/api/admin/news/upload', {
        method: 'POST', query: { kind: 'gallery' }, body
      })
      add(photo)
    } catch (err: any) {
      failed++
      const reason = err instanceof ImageUploadError ? err.message : err?.data?.statusMessage || 'อัปโหลดไม่สำเร็จ'
      onError?.(`${rawFile.name}: ${reason}`)
    }
  }
  return failed
}
