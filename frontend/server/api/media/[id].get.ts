import { createError, defineEventHandler, getRouterParam, setHeader } from 'h3'
import { getPrisma } from '../../utils/prisma'
import { adminAvatarPrefix } from '../../utils/adminProfile'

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
    select: { data: true, mime: true, url: true }
  })

  if (!media || !media.data || media.url.startsWith(adminAvatarPrefix)) {
    throw createError({ statusCode: 404, statusMessage: 'Media not found' })
  }

  const buf = Buffer.from(media.data)
  setHeader(event, 'Content-Type', media.mime || 'application/octet-stream')
  setHeader(event, 'Content-Length', buf.length)
  setHeader(event, 'Cache-Control', 'public, max-age=31536000, immutable')
  return buf
})
