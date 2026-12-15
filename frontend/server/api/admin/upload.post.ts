import { basename } from 'node:path'
import { defineEventHandler, readMultipartFormData, createError } from 'h3'
import { requireAdminUser } from '../../utils/auth'
import { getPrisma } from '../../utils/prisma'
import { logActivity } from '../../utils/activityLog'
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

  for (const part of parts) {
    if (part.name === 'files' && part.data) {
      // ตรวจชนิดไฟล์จากเนื้อไฟล์จริง (ไม่เชื่อชื่อ/ชนิดที่ผู้ใช้ส่งมา) รับเฉพาะ JPEG PNG GIF WebP
      const head = part.data.subarray(0, 12)
      const mime = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff ? 'image/jpeg'
        : head.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) ? 'image/png'
          : head.subarray(0, 4).toString('latin1') === 'GIF8' ? 'image/gif'
            : head.subarray(0, 4).toString('latin1') === 'RIFF' && head.subarray(8, 12).toString('latin1') === 'WEBP' ? 'image/webp' : ''
      if (!mime) throw createError({ statusCode: 415, statusMessage: 'รองรับเฉพาะไฟล์รูปภาพ JPG, PNG, GIF หรือ WebP' })
      if (part.data.length > MAX_IMAGE_UPLOAD_BYTES) {
        const mb = (part.data.length / (1024 * 1024)).toFixed(1)
        throw createError({
          statusCode: 413,
          statusMessage: `ไฟล์มีขนาด ${mb} MB เกินกำหนด (สูงสุด ${MAX_IMAGE_UPLOAD_MIB} MB) กรุณาย่อไฟล์ก่อนอัปโหลด`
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
