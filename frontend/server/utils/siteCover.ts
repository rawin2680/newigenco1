import { COVER_SLUG, normalizeCover, type SiteCoverData } from '../../shared/siteCover'
import { getPrisma } from './prisma'

export async function readCover(): Promise<SiteCoverData> {
  const prisma = await getPrisma()
  const row = await prisma.cmsCustomPage.findUnique({ where: { slug: COVER_SLUG } })
  return normalizeCover(row?.data)
}

export async function writeCover(data: SiteCoverData) {
  const prisma = await getPrisma()
  const json = JSON.parse(JSON.stringify(data))
  await prisma.cmsCustomPage.upsert({
    where: { slug: COVER_SLUG },
    create: { slug: COVER_SLUG, title: 'หน้าปกเว็บ', data: json },
    update: { data: json, updatedAt: new Date() }
  })
}
