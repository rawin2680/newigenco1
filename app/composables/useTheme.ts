export type ThemeMode = 'light' | 'dark' | 'system'
export type ResolvedTheme = 'light' | 'dark'

export const THEME_STORAGE_KEY = 'igen-theme'

/** ต้องตรงกับ --surface / --surface-sunken ใน main.css (ใช้กับ <meta name="theme-color">) */
const THEME_COLOR: Record<ResolvedTheme, string> = {
  light: '#f7f8f6',
  dark: '#0b1017',
}

function isThemeMode(v: unknown): v is ThemeMode {
  return v === 'light' || v === 'dark' || v === 'system'
}

/**
 * สลับธีม light / dark / ตามระบบ
 *
 * หลักการ:
 *  - แหล่งความจริงคือ class `light` / `dark` บน <html>
 *  - inline script ใน nuxt.config เป็นคนใส่ class ครั้งแรก **ก่อน paint** (กัน FOUC)
 *    composable นี้รับช่วงต่อหลัง hydrate — อย่าย้าย logic เริ่มต้นมาไว้ที่นี่
 *
 * Edge cases ที่จัดการแล้ว:
 *  - localStorage ใช้ไม่ได้ (Safari private / cookie ถูกบล็อก) → try/catch แล้วทำงานต่อแบบไม่จำค่า
 *  - ค่าใน storage เสีย/ถูกแก้มือ → validate ก่อนใช้ ไม่งั้นตกไป 'system'
 *  - ผู้ใช้เปลี่ยนธีมของ OS ระหว่างเปิดหน้าอยู่ → ฟัง change event เฉพาะตอน mode = 'system'
 *  - หลายแท็บ → ฟัง storage event ให้ทุกแท็บตรงกัน
 *  - SSR/prerender → guard import.meta.client ทุกจุดที่แตะ window
 */
export function useTheme() {
  // ค่าเริ่มต้นฝั่ง server ต้องนิ่ง — ตัว UI ที่ขึ้นกับค่านี้ให้ห่อ <ClientOnly> กัน hydration mismatch
  const mode = useState<ThemeMode>('theme-mode', () => 'system')
  const resolved = useState<ResolvedTheme>('theme-resolved', () => 'dark')

  function systemPrefersDark(): boolean {
    return import.meta.client && window.matchMedia('(prefers-color-scheme: dark)').matches
  }

  function apply(next: ThemeMode, persist = true) {
    mode.value = next
    if (!import.meta.client) return

    const effective: ResolvedTheme
      = next === 'system' ? (systemPrefersDark() ? 'dark' : 'light') : next
    resolved.value = effective

    const root = document.documentElement

    // ⚠️ ลำดับสำคัญ: ต้องปิด transition **ก่อน** สลับ class
    //    ถ้าปิดทีหลัง transition จะเริ่มไปแล้วแล้วโดนตัดกลางคัน → สีกระตุกค้างครึ่งทาง
    root.classList.add('theme-switching')
    root.classList.toggle('dark', effective === 'dark')
    root.classList.toggle('light', effective === 'light')

    // force reflow ให้เบราว์เซอร์ commit สีใหม่แบบไม่มี transition ก่อนเปิดคืน
    void root.offsetHeight
    requestAnimationFrame(() => root.classList.remove('theme-switching'))

    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', THEME_COLOR[effective])

    if (!persist) return
    try {
      // 'system' = ไม่ล็อกค่า → ลบทิ้งเพื่อให้กลับไปตาม OS
      if (next === 'system') localStorage.removeItem(THEME_STORAGE_KEY)
      else localStorage.setItem(THEME_STORAGE_KEY, next)
    }
    catch {
      // storage ใช้ไม่ได้ — ธีมยังเปลี่ยนได้ แค่ไม่จำข้ามหน้า ไม่ต้องแจ้งผู้ใช้
    }
  }

  /** วนลำดับ ตามระบบ → สว่าง → มืด → ตามระบบ */
  function cycle() {
    apply(mode.value === 'system' ? 'light' : mode.value === 'light' ? 'dark' : 'system')
  }

  onMounted(() => {
    let stored: string | null = null
    try {
      stored = localStorage.getItem(THEME_STORAGE_KEY)
    }
    catch { /* ไม่มีสิทธิ์อ่าน — ใช้ค่า system */ }

    apply(isThemeMode(stored) ? stored : 'system', false)

    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onSystemChange = () => {
      if (mode.value === 'system') apply('system', false)
    }
    const onStorage = (e: StorageEvent) => {
      if (e.key !== THEME_STORAGE_KEY) return
      apply(isThemeMode(e.newValue) ? e.newValue : 'system', false)
    }

    mq.addEventListener('change', onSystemChange)
    window.addEventListener('storage', onStorage)

    onBeforeUnmount(() => {
      mq.removeEventListener('change', onSystemChange)
      window.removeEventListener('storage', onStorage)
    })
  })

  return { mode: readonly(mode), resolved: readonly(resolved), setTheme: apply, cycle }
}
