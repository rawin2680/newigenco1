import { defineEventHandler, setHeader } from 'h3'
import { getPrisma } from '../utils/prisma'
import { getCachedPublic } from '../utils/publicCache'
import { applyContactDirectory, readContactDirectory } from '../../shared/contactPageDirectory'
import { mergeNavbarConfig } from '../../shared/navbarConfig'

export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store, no-cache, must-revalidate')
  return getCachedPublic('navbar:config', async () => {
    const prisma = await getPrisma()
    const row = await prisma.cmsNavbarConfig.findUnique({ where: { id: 1 } })
    if (!row?.data) return { data: null }
    const contactDirectory = readContactDirectory(row.data)
    return {
      data: { items: applyContactDirectory(mergeNavbarConfig(row.data).items, contactDirectory), contactDirectory }
    }
  })
})
