import { createError, defineEventHandler, getHeader, getQuery, readMultipartFormData } from 'h3'
import { requireAdminUser } from '../../../utils/auth'
import { getPrisma } from '../../../utils/prisma'
import { logActivity } from '../../../utils/activityLog'
import { MAX_IMAGE_UPLOAD_MIB } from '../../../../shared/compressImage'
import { actorId } from '../../../utils/audit'

const limits = {
  image: { maxMb: MAX_IMAGE_UPLOAD_MIB, mime: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'] },
  file: {
    maxMb: 4,
    mime: [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    ]
  }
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
  if (parts?.length !== 1 || !file?.filename || file.name !== 'files' || !file.type || !limit.mime.includes(file.type) || !file.data.length || file.data.length > max) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid news media type or size' })
  }

  const data = file.data
  const signature = data.subarray(0, 16).toString('hex')
  const valid = ({
    'image/jpeg': () => signature.startsWith('ffd8ff'),
    'image/png': () => signature.startsWith('89504e470d0a1a0a'),
    'image/gif': () => signature.startsWith('47494638'),
    'image/webp': () => signature.startsWith('52494646') && signature.slice(16, 24) === '57454250',
    'application/pdf': () => signature.startsWith('255044462d')
  } as Record<string, () => boolean>)[file.type]?.() ?? signature.startsWith('504b0304')
  if (!valid) throw createError({ statusCode: 400, statusMessage: 'Invalid news media file' })

  const extension = ({
    'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif',
    'application/pdf': 'pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx'
  } as Record<string, string>)[file.type]
  const name = file.filename.replace(/\.[^.]*$/, '').replace(/[^\p{L}\p{N}_-]/gu, '-').slice(0, 80) || 'attachment'

  const prisma = await getPrisma()
  const by = await actorId(prisma, actor)

  if (isImage) {
    const created = await prisma.cmsMediaFile.create({
      data: {
        url: '',
        name: `${name}.${extension}`,
        mime: file.type,
        data: Buffer.from(data),
        sizeBytes: data.length,
        createdById: by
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
      summary: `อัปโหลดรูปภาพข่าว ${name}.${extension} (${Math.round(data.length / 1024)} KB) ลงฐานข้อมูล`
    })

    return { id: created.id, url }
  }

  const storedName = `${name}.${extension}`
  const created = await prisma.cmsMediaFile.create({
    data: {
      url: '',
      name: storedName,
      mime: file.type,
      data: Buffer.from(data),
      sizeBytes: data.length,
        createdById: by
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
    summary: `อัปโหลดไฟล์เอกสาร ${storedName}`
  })

  return { id: created.id, url }
})
