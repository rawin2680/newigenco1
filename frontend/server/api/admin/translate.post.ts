import { defineEventHandler, readBody, createError } from 'h3'
import { requireAdminUser } from '../../utils/auth'
import { translateTexts } from '../../utils/autoTranslate'

// Admin button "แปลให้อัตโนมัติ": body { language: 'en' | 'zh', texts: string[] } -> { data: { [thai]: translated } }
export default defineEventHandler(async (event) => {
  requireAdminUser(event)
  const body = await readBody<{ language?: string; texts?: unknown }>(event)
  if ((body.language !== 'en' && body.language !== 'zh') || !Array.isArray(body.texts)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid translate request' })
  }
  const texts = body.texts.filter((text): text is string => typeof text === 'string').slice(0, 300)
  return { data: await translateTexts(texts, body.language) }
})
