import { INQUIRY_LOGO_CONTENT_ID, INQUIRY_LOGO_MAX_BYTES, inquiryLogoMediaId, normalizeInquiryEmailTemplate, type InquiryEmailTemplateResult } from '../../shared/inquiryEmailTemplate'
import { readMediaBuffer } from './mediaStorage'
import { getPrisma } from './prisma'

export async function readInquiryEmailTemplate(): Promise<InquiryEmailTemplateResult> {
  const prisma = await getPrisma()
  const row = await prisma.cmsInquiryEmailTemplate.findUnique({ where: { id: 1 } })
  return { data: normalizeInquiryEmailTemplate(row?.data), version: row?.updatedAt?.toISOString() ?? null }
}

export async function readInquiryLogo(source: string) {
  const id = inquiryLogoMediaId(source)
  if (id === null) return undefined
  const prisma = await getPrisma()
  const asset = await prisma.cmsMediaFile.findUnique({
    where: { id }, select: { mime: true, filePath: true, data: true }
  })
  if (!asset) return undefined

  const bytes = await readMediaBuffer(asset)
  if (!bytes || bytes.length > INQUIRY_LOGO_MAX_BYTES) return undefined

  const png = asset.mime === 'image/png' && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  const jpg = asset.mime === 'image/jpeg' && bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255]))
  if (!png && !jpg) return undefined
  return {
    filename: png ? 'igenco-logo.png' : 'igenco-logo.jpg',
    content: bytes.toString('base64'),
    content_type: asset.mime,
    content_id: INQUIRY_LOGO_CONTENT_ID
  }
}
