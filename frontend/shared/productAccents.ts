// สีประจำสินค้าแต่ละตัว (ใช้ทั้งหน้าเว็บและตัวอย่างในหลังบ้าน) ถ้าไม่มีในรายการจะใช้สีเขียวหลัก
export const productAccents: Record<string, string> = {
  'regist-ai': '#6d28d9',
  'hr-ai': '#15803d',
  igenq: '#2563eb',
  'i-finsoft': '#b91c1c',
  'i-smartsoft': '#854d0e',
  'i-smartflow': '#4b5563',
  'software-ondemand': '#0e7490',
  'outsource-service': '#4338ca',
  'imme-application': '#c2410c',
  'i-realestate': '#0f766e',
  ipos: '#be185d'
}

export const DEFAULT_PRODUCT_ACCENT = '#00a854'

export function productAccent(slugOrLink?: string | null) {
  const slug = (slugOrLink || '').split('/').filter(Boolean).pop() || ''
  return productAccents[slug] || DEFAULT_PRODUCT_ACCENT
}
