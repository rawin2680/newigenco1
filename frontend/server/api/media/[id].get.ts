import { createError, defineEventHandler, getRouterParam, sendStream, setHeader } from 'h3'
import { getPrisma } from '../../utils/prisma'
import { adminAvatarPrefix } from '../../utils/adminProfile'
import { openMediaReadStream } from '../../utils/mediaStorage'

export default defineEventHandler(async (event) => {
  const rawParam = getRouterParam(event, 'id') || ''
  const match = rawParam.match(/^(\d+)/)
  const id = match ? Number(match[1]) : NaN
  if (!Number.isInteger(id) || id <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid media ID' })
  }

  const prisma = await getPrisma()
  const media = await prisma.cmsMediaFile.findUnique({
    where: { id },
    select: { filePath: true, data: true, mime: true, url: true }
  })

  if (!media || media.url.startsWith(adminAvatarPrefix)) {
    throw createError({ statusCode: 404, statusMessage: 'Media not found' })
  }

  const mime = media.mime || 'application/octet-stream'
  setHeader(event, 'Content-Type', mime)
  setHeader(event, 'Cache-Control', 'public, max-age=31536000, immutable')
  setHeader(event, 'X-Content-Type-Options', 'nosniff')

  const disk = await openMediaReadStream(media.filePath)
  if (disk) {
    setHeader(event, 'Content-Length', disk.size)
    return sendStream(event, disk.stream)
  }

  if (!media.data) {
    throw createError({ statusCode: 404, statusMessage: 'Media not found' })
  }

  const buf = Buffer.from(media.data)
  setHeader(event, 'Content-Length', buf.length)
  return buf
})
