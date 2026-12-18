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

/** Returns only explicitly uploaded card cover images for managed directory pages. */
export async function readPageThumbnails(): Promise<Record<string, string>> {
  const prisma = await getPrisma()
  const navbarRow = await prisma.cmsNavbarConfig.findUnique({ where: { id: 1 }, select: { data: true } })
  return { ...(readContactDirectory(navbarRow?.data).coverImages ?? {}) }
}
