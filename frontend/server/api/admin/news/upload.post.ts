import { createError, defineEventHandler, getHeader, getQuery, readMultipartFormData } from 'h3'
import { requireAdminUser } from '../../../utils/auth'
import { getPrisma } from '../../../utils/prisma'
import { logActivity } from '../../../utils/activityLog'
import {
  deleteStoredMedia,
  detectMediaType,
  DOCUMENT_MIMES,
  IMAGE_MIMES,
  saveUploadedMedia
} from '../../../utils/mediaStorage'
import { MAX_IMAGE_UPLOAD_MIB } from '../../../../shared/compressImage'

const limits = {
  image: { maxMb: MAX_IMAGE_UPLOAD_MIB, mimes: IMAGE_MIMES },
  file: { maxMb: 4, mimes: DOCUMENT_MIMES }
}

export default defineEventHandler(async (event) => {
  const actor = requireAdminUser(event)
  const kind = getQuery(event).kind
  const isImage = kind === 'image' || kind === 'gallery'
  const limit = isImage ? limits.image : kind === 'file' ? limits.file : null
  if (!limit) {
    throw createError({
      statusCode: 400,
      statusMessage: kind === 'video' ? 'วิดีโอให้ใช้ลิงก์ YouTube แทนการอัปโหลดไฟล์' : 'Unknown news media type'
    })
  }

  const max = Math.round(limit.maxMb * 1024 * 1024)
  const length = Number(getHeader(event, 'content-length'))
  if (!Number.isSafeInteger(length) || length <= 0 || length > max + 64 * 1024) {
    throw createError({
      statusCode: 413,
      statusMessage: isImage ? `ขนาดรูปภาพเกิน ${limit.maxMb} MB กรุณาย่อรูปก่อนอัปโหลด` : 'ไฟล์มีขนาดเกินกำหนด (4 MB)'
    })
  }

  const parts = await readMultipartFormData(event)
  const file = parts?.[0]
  if (parts?.length !== 1 || !file?.filename || file.name !== 'files' || !file.data.length || file.data.length > max) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid news media type or size' })
  }

  const buf = Buffer.from(file.data)
  const detected = detectMediaType(buf, limit.mimes)
  if (!detected) {
    throw createError({ statusCode: 415, statusMessage: 'Invalid news media file' })
  }

  const cleanBase = file.filename.replace(/\.[^.]*$/, '').replace(/[^\p{L}\p{N}_-]/gu, '-').slice(0, 80) || 'attachment'
  const displayName = `${cleanBase}.${detected.ext}`
  const { relPath } = await saveUploadedMedia(buf, detected.ext, { folder: 'news', name: cleanBase })

  const prisma = await getPrisma()
  let createdId: number
  try {
    const created = await prisma.cmsMediaFile.create({
      data: {
        url: '',
        name: displayName,
        mime: detected.mime,
        filePath: relPath,
        data: null,
        sizeBytes: buf.length
      }
    })
    createdId = created.id
    await prisma.cmsMediaFile.update({
      where: { id: created.id },
      data: { url: `/api/media/${created.id}` }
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
    summary: isImage
      ? `อัปโหลดรูปภาพข่าว ${displayName} (${Math.round(buf.length / 1024)} KB) ลงดิสก์`
      : `อัปโหลดไฟล์เอกสาร ${displayName}`
  })

  return { id: createdId, url }
})
