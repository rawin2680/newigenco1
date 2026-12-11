const thaiMonthMap: Record<string, number> = {
  มกราคม: 0, 'ม.ค.': 0,
  กุมภาพันธ์: 1, 'ก.พ.': 1,
  มีนาคม: 2, 'มี.ค.': 2,
  เมษายน: 3, 'เม.ย.': 3,
  พฤษภาคม: 4, 'พ.ค.': 4,
  มิถุนายน: 5, 'มิ.ย.': 5,
  กรกฎาคม: 6, 'ก.ค.': 6,
  สิงหาคม: 7, 'ส.ค.': 7,
  กันยายน: 8, 'ก.ย.': 8,
  ตุลาคม: 9, 'ต.ค.': 9,
  พฤศจิกายน: 10, 'พ.ย.': 10,
  ธันวาคม: 11, 'ธ.ค.': 11
}

export const parseNewsTimestamp = (item: { publishedDateRaw?: string; date?: string }): number => {
  if (item.publishedDateRaw) {
    const raw = Date.parse(item.publishedDateRaw)
    if (!Number.isNaN(raw)) return raw
  }
  const dateStr = (item.date || '').trim()
  if (!dateStr) return 0
  const iso = Date.parse(dateStr)
  if (!Number.isNaN(iso)) return iso

  const parts = dateStr.split(/\s+/)
  if (parts.length >= 3) {
    const day = parseInt(parts[0], 10)
    const month = thaiMonthMap[parts[1]]
    let year = parseInt(parts[2], 10)
    if (!Number.isNaN(day) && month !== undefined && !Number.isNaN(year)) {
      if (year > 2400) year -= 543
      return Date.UTC(year, month, day)
    }
  }
  return 0
}
