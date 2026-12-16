import { defineEventHandler, setHeader } from 'h3'
import { isPopupLive } from '../../shared/siteCover'
import { readCover } from '../utils/siteCover'

// ข้อมูลหน้าปกที่เผยแพร่แล้ว สำหรับหน้าแรก (ฉบับร่างและ Popup ที่ยังไม่เผยแพร่/หมดเวลาจะไม่ถูกส่ง)
export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store')
  const cover = await readCover()
  return {
    hero: cover.published,
    logo: cover.logo,
    popups: cover.popups.filter(popup => isPopupLive(popup)).map(({ id, title, images, endAt, updatedAt }) => ({ id, title, images, image: images[0], endAt, updatedAt }))
  }
})
