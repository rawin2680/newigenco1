import { defineEventHandler, setHeader } from 'h3'
import { isPopupLive, resolveActiveHolidayTheme, type PublishedPopup } from '../../shared/siteCover'
import { getCachedPublic } from '../utils/publicCache'
import { readCover } from '../utils/siteCover'

// ข้อมูลหน้าปกที่เผยแพร่แล้ว สำหรับหน้าแรก (ฉบับร่างและ Popup ที่ยังไม่เผยแพร่/หมดเวลาจะไม่ถูกส่ง)
export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store')
  const cover = await getCachedPublic('site-cover', readCover)
  return {
    hero: cover.published,
    logo: cover.logo,
    activeTheme: resolveActiveHolidayTheme(cover.holidayTheme),
    popups: cover.popups.filter(popup => isPopupLive(popup)).map(
      ({ id, title, images, endAt, updatedAt }): PublishedPopup => ({
        id,
        title,
        images,
        image: images[0], // Keep the single-image field available to older clients.
        endAt,
        updatedAt
      })
    )
  }
})
