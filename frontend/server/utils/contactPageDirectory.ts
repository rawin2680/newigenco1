import { Prisma } from '@prisma/client'
import { getPrisma } from './prisma'
import { mergeNavbarConfig } from '../../shared/navbarConfig'
import { readContactDirectory } from '../../shared/contactPageDirectory'

export async function updateContactDirectory<T>(
  update: (config: ReturnType<typeof mergeNavbarConfig> & { contactDirectory: ReturnType<typeof readContactDirectory> }, tx: Prisma.TransactionClient) => Promise<T>
) {
  const prisma = await getPrisma()
  return prisma.$transaction(async tx => {
    await tx.$queryRaw`SELECT id FROM cms_navbar_config WHERE id = 1 FOR UPDATE`
    const row = await tx.cmsNavbarConfig.findUnique({ where: { id: 1 } })
    const config = { ...mergeNavbarConfig(row?.data), contactDirectory: readContactDirectory(row?.data) }
    const result = await update(config, tx)
    const data = config as unknown as Prisma.InputJsonValue
    await tx.cmsNavbarConfig.upsert({ where: { id: 1 }, create: { id: 1, data }, update: { data, updatedAt: new Date() } })
    return result
  })
}

const IMAGE_URL_RE = /^(?:\/api\/media\/\d+|\/uploads\/[^\s"'<>]+|\/images\/[^\s"'<>]+\.(?:png|jpe?g|webp|gif|svg)|https?:\/\/[^\s"'<>]+\.(?:png|jpe?g|webp|gif|svg)(?:\?[^\s"'<>]*)?)$/i

function extractFirstImageUrl(value: unknown, depth = 0): string {
  if (!value || depth > 8) return ''
  if (typeof value === 'string') {
    const trimmed = value.trim()
    return IMAGE_URL_RE.test(trimmed) ? trimmed : ''
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = extractFirstImageUrl(item, depth + 1)
      if (found) return found
    }
    return ''
  }
  if (typeof value === 'object') {
    for (const child of Object.values(value as Record<string, unknown>)) {
      const found = extractFirstImageUrl(child, depth + 1)
      if (found) return found
    }
  }
  return ''
}

/** Extracts the first image URL from each managed page for admin list thumbnails. */
export async function readPageThumbnails(): Promise<Record<string, string>> {
  const prisma = await getPrisma()
  const [navbarRow, history, policy, values, organization, careers, pdpa, location, contact, customPages] = await Promise.all([
    prisma.cmsNavbarConfig.findUnique({ where: { id: 1 }, select: { data: true } }),
    prisma.cmsHistoryPage.findUnique({ where: { id: 1 }, select: { data: true } }),
    prisma.cmsPolicyPage.findUnique({ where: { id: 1 }, select: { data: true } }),
    prisma.cmsValuesPage.findUnique({ where: { id: 1 }, select: { data: true } }),
    prisma.cmsOrganizationPage.findUnique({ where: { id: 1 }, select: { data: true } }),
    prisma.cmsCareersPage.findUnique({ where: { id: 1 }, select: { data: true } }),
    prisma.cmsPdpaPage.findUnique({ where: { id: 1 }, select: { data: true } }),
    prisma.cmsLocationPage.findUnique({ where: { id: 1 }, select: { data: true } }),
    prisma.cmsContactPage.findUnique({ where: { id: 1 }, select: { data: true } }),
    prisma.cmsCustomPage.findMany({ select: { slug: true, data: true } })
  ])

  const entries: Array<[string, unknown]> = [
    ['/about/history', history?.data],
    ['/about/policy', policy?.data],
    ['/about/values', values?.data],
    ['/about/organization', organization?.data],
    ['/about/careers', careers?.data],
    ['/about/pdpa', pdpa?.data],
    ['/contact/location', location?.data],
    ['/contact', contact?.data],
    ...customPages.map(p => [p.slug === 'cookie-policy' ? '/cookie-policy' : `/pages/${p.slug}`, p.data] as [string, unknown])
  ]

  const thumbnails: Record<string, string> = {}
  for (const [href, data] of entries) {
    const url = extractFirstImageUrl(data)
    if (url) thumbnails[href] = url
  }
  const customCovers = readContactDirectory(navbarRow?.data).coverImages ?? {}
  for (const [href, url] of Object.entries(customCovers)) {
    if (url) thumbnails[href] = url
  }
  return thumbnails
}
