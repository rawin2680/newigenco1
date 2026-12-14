import { avatarUrl, getAdminProfileContext, readProfileBody } from '../../../utils/adminProfile'
import { logActivity } from '../../../utils/activityLog'

const pngSignature = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex')

function isSquarePng(data: Buffer) {
  if (data.length < 57 || !data.subarray(0, 16).equals(pngSignature)) return false
  const width = data.readUInt32BE(16)
  if (!width || width > 512 || width !== data.readUInt32BE(20)) return false
  let hasImageData = false
  for (let offset = 33; offset + 12 <= data.length;) {
    const length = data.readUInt32BE(offset)
    const type = data.toString('ascii', offset + 4, offset + 8)
    offset += length + 12
    if (offset > data.length) return false
    if (type === 'IDAT' && length > 0) hasImageData = true
    if (type === 'IEND') return hasImageData && length === 0 && offset === data.length
  }
  return false
}

export default defineEventHandler(async event => {
  assertMethod(event, ['GET', 'PUT', 'DELETE'])
  const { prisma, user, avatarKey } = await getAdminProfileContext(event)
  const where = { url: avatarKey }
  const method = getMethod(event)
  if (method === 'GET') {
    const media = await prisma.cmsMediaFile.findFirst({ where, select: { data: true } })
    if (!media?.data) throw createError({ statusCode: 404 })
    setHeader(event, 'Content-Type', 'image/png')
    setHeader(event, 'X-Content-Type-Options', 'nosniff')
    return Buffer.from(media.data)
  }

  let data: Buffer | undefined
  if (method === 'PUT') {
    if (getHeader(event, 'content-type') !== 'image/png') throw createError({ statusCode: 415, message: 'กรุณาจัดกรอบรูปก่อนบันทึก' })
    data = await readProfileBody(event, 5 * 1024 * 1024)
    if (!isSquarePng(data)) {
      throw createError({ statusCode: 400, message: 'รูปที่จัดกรอบต้องเป็น PNG สัดส่วน 1:1 ขนาดไม่เกิน 512 × 512 พิกเซล' })
    }
  }
  const avatar = await prisma.$transaction(async tx => {
    const active = await tx.$queryRaw<Array<{ id: number }>>`
      SELECT id FROM cms_admin_users WHERE id = ${user.id} AND role IN ('admin', 'adminsystem') FOR UPDATE
    `
    if (!active.length) throw createError({ statusCode: 403 })
    await tx.cmsMediaFile.deleteMany({ where })
    if (!data) return null
    return await tx.cmsMediaFile.create({
      data: { url: avatarKey, name: 'avatar.png', mime: 'image/png', data: new Uint8Array(data), sizeBytes: data.length },
      select: { id: true }
    })
  })
  await logActivity(event, { actor: user, action: 'USER_UPDATE', entity: 'admin-user', entityId: user.id,
    summary: data ? 'เปลี่ยนรูปโปรไฟล์ของตนเอง' : 'ลบรูปโปรไฟล์ของตนเอง' })
  return { avatarUrl: avatarUrl(avatar?.id) }
})
