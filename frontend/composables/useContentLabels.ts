// Show Thai content values (news categories, Thai dates, read time) in the visitor's language.

const THAI_MONTHS: Record<string, number> = {
  มกราคม: 0, 'ม.ค.': 0, กุมภาพันธ์: 1, 'ก.พ.': 1, มีนาคม: 2, 'มี.ค.': 2, เมษายน: 3, 'เม.ย.': 3,
  พฤษภาคม: 4, 'พ.ค.': 4, มิถุนายน: 5, 'มิ.ย.': 5, กรกฎาคม: 6, 'ก.ค.': 6, สิงหาคม: 7, 'ส.ค.': 7,
  กันยายน: 8, 'ก.ย.': 8, ตุลาคม: 9, 'ต.ค.': 9, พฤศจิกายน: 10, 'พ.ย.': 10, ธันวาคม: 11, 'ธ.ค.': 11
}

/** "15 ม.ค. 2569" or an ISO date -> Date, or null when it can't be read. */
export const parseThaiDate = (text?: string): Date | null => {
  const value = (text || '').trim()
  if (!value) return null
  const parts = value.split(/\s+/)
  if (parts.length >= 3 && THAI_MONTHS[parts[1]] !== undefined) {
    const day = parseInt(parts[0], 10)
    let year = parseInt(parts[2], 10)
    if (!Number.isNaN(day) && !Number.isNaN(year)) {
      if (year > 2400) year -= 543
      return new Date(year, THAI_MONTHS[parts[1]], day)
    }
  }
  if (/^\d{4}-\d{2}-\d{2}/.test(value)) {
    const iso = new Date(value)
    if (!Number.isNaN(iso.getTime())) return iso
  }
  return null
}

const CATEGORY_KEYS: Record<string, string> = {
  ทั้งหมด: 'all',
  กิจกรรมองค์กร: 'companyEvents',
  ข่าวประชาสัมพันธ์: 'pressRelease',
  หน่วยงานราชการ: 'government'
}

export const useContentLabels = () => {
  const { t, locale } = useI18n()

  const categoryLabel = (cat?: string) => {
    if (!cat) return ''
    const key = CATEGORY_KEYS[cat]
    return key ? t(`category.${key}`) : cat
  }

  const dateLabel = (text?: string) => {
    if (!text || locale.value === 'th') return text || ''
    const date = parseThaiDate(text)
    if (!date) return text
    return new Intl.DateTimeFormat(locale.value === 'zh' ? 'zh-CN' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(date)
  }

  // "3 นาที" -> "3 min" / "3 分钟"
  const readTimeLabel = (text?: string) => {
    if (!text || locale.value === 'th') return text || ''
    const m = text.match(/^\s*(\d+)\s*นาที/)
    return m ? t('category.readMinutes', { n: m[1] }) : text
  }

  return { categoryLabel, dateLabel, readTimeLabel }
}
