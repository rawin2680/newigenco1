/**
 * Reveal-on-scroll แบบเบาที่สุด — IntersectionObserver ตัวเดียวทั้งหน้า
 *
 * ทำไมไม่ใช้ library: หน้านี้ prerender เป็น static ทั้งหมด
 * การเพิ่ม animation library จะกิน JS budget โดยไม่จำเป็น
 *
 * Edge cases ที่จัดการแล้ว:
 *  - SSR: guard `import.meta.client` ไม่ให้แตะ window ตอน prerender
 *  - prefers-reduced-motion: ข้าม observer ทั้งหมด (CSS ก็ปิดซ้ำอีกชั้น)
 *  - ไม่รองรับ IntersectionObserver: แสดงทุกอย่างทันที (progressive enhancement)
 *  - unmount: disconnect เสมอ ป้องกัน memory leak ตอนเปลี่ยนหน้า
 */
export function useReveal(selector = '.reveal') {
  if (!import.meta.client) return

  let observer: IntersectionObserver | null = null

  const showAll = () => {
    document
      .querySelectorAll<HTMLElement>(selector)
      .forEach(el => el.classList.add('is-visible'))
  }

  onMounted(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced || typeof IntersectionObserver === 'undefined') {
      showAll()
      return
    }

    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('is-visible')
          observer?.unobserve(entry.target) // reveal ครั้งเดียวพอ
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.1 },
    )

    document.querySelectorAll(selector).forEach(el => observer!.observe(el))
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
    observer = null
  })
}
