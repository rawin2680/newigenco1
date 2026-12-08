import { defineEventHandler, getQuery, setHeader } from 'h3'
import { getPrisma } from '../utils/prisma'
import { pageDataForLocale, parseLocale } from '../utils/translations'

export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store, no-cache, must-revalidate')
  const prisma = await getPrisma()
  const row = await prisma.cmsLocationPage.findUnique({ where: { id: 1 } })
  return {
    data: pageDataForLocale(row?.data, parseLocale(getQuery(event).locale))
  }
})
