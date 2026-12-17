/**
 * ฟิลด์ส่วนหัวสีเขียว (Hero) และกล่องตัวเลขเด่น 4 กล่องที่ใช้ร่วมกันทุกหน้าในกลุ่ม "เกี่ยวกับเรา" และหัวข้อกำหนดเอง
 */
export type AboutHeroStat = {
  value: string
  label: string
}

export type AboutHeroFields = {
  heroTitle: string
  heroAccent: string
  heroLead: string
  heroStats: AboutHeroStat[]
}

export function mergeAboutHero(raw: unknown, defaults: AboutHeroFields): AboutHeroFields {
  if (!raw || typeof raw !== 'object') {
    return {
      ...defaults,
      heroStats: defaults.heroStats.map(s => ({ ...s }))
    }
  }
  const obj = raw as Record<string, unknown>
  const rawStats = Array.isArray(obj.heroStats) ? obj.heroStats : []
  const heroStats = defaults.heroStats.map((def, idx) => {
    const item = rawStats[idx] as Record<string, unknown> | undefined
    return {
      value: typeof item?.value === 'string' && item.value.trim() ? item.value : def.value,
      label: typeof item?.label === 'string' && item.label.trim() ? item.label : def.label
    }
  })

  return {
    heroTitle: typeof obj.heroTitle === 'string' && obj.heroTitle.trim() ? obj.heroTitle : defaults.heroTitle,
    heroAccent: typeof obj.heroAccent === 'string' && obj.heroAccent.trim() ? obj.heroAccent : defaults.heroAccent,
    heroLead: typeof obj.heroLead === 'string' && obj.heroLead.trim() ? obj.heroLead : defaults.heroLead,
    heroStats
  }
}

export function mergeHeroStatsWithIcons<T extends { icon?: any; value: string; label: string; accent?: boolean }>(
  stats: AboutHeroStat[] | undefined,
  defaults: T[]
): T[] {
  return defaults.map((def, idx) => ({
    ...def,
    value: stats?.[idx]?.value?.trim() || def.value,
    label: stats?.[idx]?.label?.trim() || def.label
  }))
}
