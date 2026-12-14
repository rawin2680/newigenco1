// เชื่อมหน้าตัวอย่างในหลังบ้าน (iframe) กับตัวแก้ไข:
// กดส่วนไหนในตัวอย่าง → ส่ง blockId ให้หลังบ้านเลื่อนไปช่องแก้ไขของส่วนนั้น
// หลังบ้านเลือกส่วนไหน → เลื่อนตัวอย่างไปที่ส่วนนั้นและไฮไลต์
export function usePreviewLink() {
  let current: Element | null = null
  function pick(event: MouseEvent) {
    const el = (event.target as Element | null)?.closest?.('[data-block-id]')
    const id = el?.getAttribute('data-block-id')
    if (!id) return
    event.preventDefault()
    event.stopPropagation()
    window.parent.postMessage({ type: 'igenco-preview-pick', blockId: id }, window.location.origin)
  }
  function focus(event: MessageEvent) {
    if (event.origin !== window.location.origin || event.source !== window.parent || event.data?.type !== 'igenco-preview-focus') return
    const id = String(event.data.blockId || '')
    const el = id ? document.querySelector('[data-block-id="' + id.replace(/"/g, '') + '"]') : null
    current?.classList.remove('pv-focus')
    current = el
    if (el) {
      el.classList.add('pv-focus')
      // เลื่อนเฉพาะในกรอบตัวอย่าง (scrollIntoView จะลากหน้าหลังบ้านตามไปด้วย)
      const top = el.getBoundingClientRect().top + window.scrollY - window.innerHeight / 3
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
    }
  }
  onMounted(() => {
    if (window.parent === window) return
    document.documentElement.classList.add('pv-edit')
    document.addEventListener('click', pick, true)
    window.addEventListener('message', focus)
  })
  onBeforeUnmount(() => {
    document.removeEventListener('click', pick, true)
    window.removeEventListener('message', focus)
  })
}
