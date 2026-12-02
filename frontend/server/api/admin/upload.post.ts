import { basename } from 'node:path'
import { defineEventHandler, readMultipartFormData, createError } from 'h3'
import { requireAdminUser } from '../../utils/auth'
import { getPrisma } from '../../utils/prisma'
import { logActivity } from '../../utils/activityLog'

const MAX_IMAGE_BYTES = Math.round(1.5 * 1024 * 1024) // ~1.5 MB
const MAX_GIF_BYTES = 4 * 1024 * 1024 // 4 MB for animated GIF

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

  for (const part of parts) {
    if (part.name === 'files' && part.data) {
      const mime = part.type || 'image/jpeg'
      const limit = mime === 'image/gif' ? MAX_GIF_BYTES : MAX_IMAGE_BYTES
      if (part.data.length > limit) {
        const mb = (part.data.length / (1024 * 1024)).toFixed(1)
        const maxLabel = mime === 'image/gif' ? '4 MB' : '1.5 MB'
        throw createError({
          statusCode: 413,
          statusMessage: `ไฟล์มีขนาด ${mb} MB เกินกำหนด (สูงสุด ${maxLabel}) กรุณาย่อไฟล์ก่อนอัปโหลด`
        })
      }

      const origName = basename(part.filename || 'upload.jpg')
      const created = await prisma.cmsMediaFile.create({
        data: {
          url: '',
          name: origName,
          mime,
          data: Buffer.from(part.data),
          sizeBytes: part.data.length
        }
      })

      const url = `/api/media/${created.id}`
      await prisma.cmsMediaFile.update({
        where: { id: created.id },
        data: { url }
      })

      await logActivity(event, {
        actor,
        action: 'UPLOAD',
        entity: 'media',
        entityId: created.id,
        summary: `อัปโหลดรูปภาพ ${origName} (${Math.round(part.data.length / 1024)} KB) ลงฐานข้อมูล`
      })

      results.push({
        id: created.id,
        url,
        name: origName
      })
    }
  }

  return results
})
