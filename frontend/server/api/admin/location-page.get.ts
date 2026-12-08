import { defineEventHandler, getQuery } from 'h3'
import { requireAdminUser } from '../../utils/auth'
import { getPrisma } from '../../utils/prisma'
import { pageBaseData, parseLocale } from '../../utils/translations'

export default defineEventHandler(async (event) => {
  requireAdminUser(event)
  const prisma = await getPrisma()
  const row = await prisma.cmsLocationPage.findUnique({ where: { id: 1 } })
  // ?locale=en|zh: the translated copy (translated=false means none yet, so the editor starts from the Thai text)
  const locale = parseLocale(getQuery(event).locale)
  if (locale !== 'th') {
    const translated = (row?.data as any)?.locales?.[locale] || null
    return { data: translated || pageBaseData(row?.data), translated: Boolean(translated) }
  }
  return {
    data: pageBaseData(row?.data)
  }
})
