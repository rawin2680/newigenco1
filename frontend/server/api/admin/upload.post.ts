import { basename } from 'node:path'
import { defineEventHandler, readMultipartFormData, createError } from 'h3'
import { requireAdminUser } from '../../utils/auth'
import { getPrisma } from '../../utils/prisma'
import { logActivity } from '../../utils/activityLog'
import { deleteStoredMedia, detectMediaType, IMAGE_MIMES, saveUploadedMedia } from '../../utils/mediaStorage'
import { MAX_IMAGE_UPLOAD_BYTES, MAX_IMAGE_UPLOAD_MIB } from '../../../shared/compressImage'

export default defineEventHandler(async (event) => {
  const actor = requireAdminUser(event)
  const parts = await readMultipartFormData(event)

  if (!parts || parts.length === 0) {
    throw createError({
      statusCode: 400,
      statusMessage: 'ไม่พบไฟล์รูปภาพที่อัปโหลด'
    })
  }

  const prisma = await getPrisma()
  const results: { id: number; url: string; name: string }[] = []

  const folderField = parts.find(item => item.name === 'folder' && !item.filename)
  const folder = folderField ? Buffer.from(folderField.data).toString('utf8').trim() : ''

  for (const part of parts) {
    if (part.name === 'files' && part.data) {
      const buf = Buffer.from(part.data)
      const detected = detectMediaType(buf, IMAGE_MIMES)
      if (!detected) {
        throw createError({ statusCode: 415, statusMessage: 'รองรับเฉพาะไฟล์รูปภาพ JPG, PNG, GIF หรือ WebP' })
      }
      if (buf.length > MAX_IMAGE_UPLOAD_BYTES) {
        const mb = (buf.length / (1024 * 1024)).toFixed(1)
        throw createError({
          statusCode: 413,
          statusMessage: `ไฟล์มีขนาด ${mb} MB เกินกำหนด (สูงสุด ${MAX_IMAGE_UPLOAD_MIB} MB) กรุณาย่อไฟล์ก่อนอัปโหลด`
        })
      }

      const origName = basename(part.filename || `upload.${detected.ext}`)
      const { relPath } = await saveUploadedMedia(buf, detected.ext, { folder, name: origName })

      let createdId: number
      try {
        const created = await prisma.cmsMediaFile.create({
          data: {
            url: '',
            name: origName,
            mime: detected.mime,
            filePath: relPath,
            data: null,
            sizeBytes: buf.length
          }
        })
        createdId = created.id
        const url = `/api/media/${created.id}`
        await prisma.cmsMediaFile.update({
          where: { id: created.id },
          data: { url }
        })
      } catch (err) {
        // ถ้าเขียน DB ไม่สำเร็จ ให้ลบไฟล์บนดิสก์ทิ้งไม่ให้ค้าง
        await deleteStoredMedia(relPath).catch(() => {})
        throw err
      }

      const url = `/api/media/${createdId}`
      await logActivity(event, {
        actor,
        action: 'UPLOAD',
        entity: 'media',
        entityId: createdId,
        summary: `อัปโหลดรูปภาพ ${origName} (${Math.round(buf.length / 1024)} KB) ลงดิสก์`
      })

      results.push({
        id: createdId,
        url,
        name: origName
      })
    }
  }

  return results
})
