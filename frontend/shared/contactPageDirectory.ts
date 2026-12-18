import { extractCustomPageLinks } from './customPage'
import { isPathPublished, mergeNavbarConfig, type NavbarMenuNode } from './navbarConfig'

export const contactPageDefaults = [
  { href: '/contact/location', title: 'ตำแหน่งที่ตั้งสำนักงานใหญ่', description: 'ที่อยู่สำนักงาน แผนที่ และข้อมูลการเดินทาง', tab: 'contact-location' },
  { href: '/contact', title: 'ติดต่อสอบถามหรือขอคำปรึกษา', description: 'ช่องทางติดต่อและแบบฟอร์มขอคำปรึกษา', tab: 'contact' }
] as const

export const aboutPageDefaults = [
  { href: '/about/history', title: 'ประวัติความเป็นมา', description: 'ประวัติการก่อตั้งและพัฒนาการของบริษัท', tab: 'history' },
  { href: '/about/policy', title: 'นโยบายบริษัท', description: 'นโยบายและแนวทางการดำเนินงาน', tab: 'about-policy' },
  { href: '/about/values', title: 'ค่านิยมและวัฒนธรรมองค์กร', description: 'ค่านิยมและวัฒนธรรมการทำงาน', tab: 'about-values' },
  { href: '/about/organization', title: 'แผนผังการบริหาร', description: 'โครงสร้างองค์กรและสายงานการบริหาร', tab: 'about-organization' },
  { href: '/about/careers', title: 'สมัครงาน', description: 'ตำแหน่งงานและข้อมูลการสมัคร', tab: 'about-careers' },
  { href: '/about/pdpa', title: 'การคุ้มครองข้อมูลส่วนบุคคล', description: 'นโยบายด้านข้อมูลส่วนบุคคล', tab: 'about-pdpa' },
  { href: '/cookie-policy', title: 'นโยบายการใช้คุกกี้', description: 'รายละเอียดประเภทคุกกี้และการตั้งค่า', tab: 'about-cookie-policy' }
] as const
export type DirectorySection = 'contact' | 'about' | 'website'
export const websiteSectionLabels = {
  website: 'จัดการหัวข้อเว็บไซต์',
  news: 'ข่าวสาร',
  products: 'ผลิตภัณฑ์และบริการ',
  contact: 'ติดต่อเรา',
  about: 'เกี่ยวกับเรา'
} as const
export type WebsiteSection = keyof typeof websiteSectionLabels
export const websiteSections = Object.keys(websiteSectionLabels) as WebsiteSection[]

export function isWebsiteSection(value: unknown): value is WebsiteSection {
  return typeof value === 'string' && Object.hasOwn(websiteSectionLabels, value)
}

export type ContactPageState = { published: boolean; deletedAt: string | null }
export type ContactDirectory = {
  order: string[]
  state: Record<string, ContactPageState>
  coverImages?: Record<string, string>
  contactHidden?: boolean
  websiteLabel?: string
  sections?: Partial<Record<WebsiteSection, { label?: string; hidden?: boolean; deletedAt?: string | null }>>
  sectionOrder?: WebsiteSection[]
}

export const defaultWebsiteLabel = websiteSectionLabels.website

export function websiteSectionState(directory: ContactDirectory, section: WebsiteSection) {
  const state = directory.sections?.[section]
  const customLabel = state?.label || (section === 'website' ? directory.websiteLabel : undefined)
  return {
    label: customLabel || websiteSectionLabels[section],
    customLabel,
    hidden: Boolean(state?.deletedAt) || (state?.hidden ?? (section === 'contact' && directory.contactHidden === true)),
    deletedAt: state?.deletedAt ?? null
  }
}

function isWebsiteRoot(node: NavbarMenuNode) {
  return node.href.startsWith('/pages/')
}

function navWebsiteSection(node: NavbarMenuNode) {
  const section = isWebsiteRoot(node) ? 'website' : node.sectionId || node.id.replace(/^nav-/, '')
  return isWebsiteSection(section) ? section : undefined
}

export function websiteNavigationOrder(items: NavbarMenuNode[], directory: ContactDirectory): WebsiteSection[] {
  const configured = items.map(navWebsiteSection).filter(isWebsiteSection)
  return [...new Set([...(directory.sectionOrder ?? []), ...configured, ...websiteSections])]
}

export function readContactDirectory(raw: unknown): ContactDirectory {
  const directory = (raw as { contactDirectory?: ContactDirectory } | null)?.contactDirectory
  const rawCovers = directory?.coverImages
  const coverImages: Record<string, string> = {}
  if (rawCovers && typeof rawCovers === 'object') {
    for (const [k, v] of Object.entries(rawCovers)) {
      if (typeof v === 'string' && v.trim()) coverImages[k] = v.trim()
    }
  }
  return {
    order: directory?.order ?? [],
    state: directory?.state ?? {},
    coverImages,
    contactHidden: directory?.contactHidden === true,
    websiteLabel: typeof directory?.websiteLabel === 'string' ? directory.websiteLabel.trim() || undefined : undefined,
    sections: directory?.sections ?? {},
    sectionOrder: Array.isArray(directory?.sectionOrder) ? [...new Set(directory.sectionOrder.filter(isWebsiteSection))] : []
  }
}

function orderDirectoryRows<T extends { href: string }>(items: NavbarMenuNode[], directory: ContactDirectory, pages: T[]) {
  const ordered = new Map(pages.map(page => [page.href, page]))
  return [...new Set([...directory.order, ...ordered.keys()])].flatMap(href => {
    const page = ordered.get(href)
    return page ? [{
      ...page,
      published: isPathPublished(items, href) && (directory.state[href]?.published ?? true),
      deletedAt: directory.state[href]?.deletedAt ?? null
    }] : []
  })
}

export function directoryPages(raw: unknown, section: DirectorySection) {
  const { items } = mergeNavbarConfig(raw)
  const directory = readContactDirectory(raw)
  const pages = [
    ...(section === 'contact' ? contactPageDefaults : section === 'about' ? aboutPageDefaults : []).map(page => ({ ...page, slug: '' })),
    ...extractCustomPageLinks(items).filter(page => section === 'website'
      ? items.some(node => node.id === page.id && node.href === page.href)
      : page.parentSection === section).map(page => ({
      href: page.href, title: page.label, description: 'หน้าเว็บกำหนดเอง', tab: 'custom-page' as const, slug: page.slug
    }))
  ]
  return orderDirectoryRows(items, directory, pages)
}

/** รายการย่อยที่สร้างไว้ในหัวข้อหนึ่ง (ลูกของเมนูหลัก /pages/<parentSlug>) */
export function topicChildPages(raw: unknown, parentSlug: string) {
  const { items } = mergeNavbarConfig(raw)
  const directory = readContactDirectory(raw)
  const parent = items.find(node => node.href === '/pages/' + parentSlug)
  const pages = (parent?.children ?? []).filter(node => node.href.startsWith('/pages/')).map(node => ({
    href: node.href, title: node.label, description: 'หน้าในหัวข้อนี้', tab: 'custom-page' as const, slug: node.href.slice('/pages/'.length)
  }))
  return orderDirectoryRows(items, directory, pages)
}

export function applyContactDirectory(items: NavbarMenuNode[], directory: ContactDirectory): NavbarMenuNode[] {
  const position = new Map(directory.order.map((href, index) => [href, index]))
  function visit(nodes: NavbarMenuNode[], section?: DirectorySection): NavbarMenuNode[] {
    return nodes.map(node => {
      const group = section ?? (node.sectionId === 'contact' || node.id === 'nav-contact' ? 'contact'
        : node.sectionId === 'about' || node.id === 'nav-about' ? 'about'
          : isWebsiteRoot(node) ? 'website' : undefined)
      const children = visit(node.children ?? [], group)
      if (group) {
        const ranked = children.filter(child => position.has(child.href))
          .sort((a, b) => position.get(a.href)! - position.get(b.href)!)
        let index = 0
        for (let i = 0; i < children.length; i++) {
          if (position.has(children[i]!.href)) children[i] = ranked[index++]!
        }
      }
      const state = directory.state[node.href]
      if (state?.deletedAt) return { ...node, children, pagePublished: false }
      const isGroup = (group === 'contact' || group === 'about') && !section && children.length > 0
      if (!state || state.published) return { ...node, children }
      const firstVisible = isGroup ? children.find(child => child.visible && child.pagePublished !== false) : undefined
      return firstVisible ? { ...node, href: firstVisible.href, children } : { ...node, children, pagePublished: false }
    })
  }
  const roots = visit(items).map(node => {
    const section = node.sectionId || node.id.replace(/^nav-/, '')
    if (section !== 'contact' && section !== 'about' && section !== 'products' && section !== 'news') return node
    const state = websiteSectionState(directory, section)
    return {
      ...node,
      ...(state.customLabel ? { label: state.customLabel, labelKey: undefined } : {}),
      ...(state.hidden ? { pagePublished: false } : {})
    }
  })
  // แต่ละหัวข้อที่ผู้ดูแลเพิ่มเอง เป็นเมนูใหญ่ของตัวเอง (ไม่รวมเป็นกลุ่มเดียวอีกแล้ว) เรียงตามลำดับที่ตั้งไว้
  const sortedTopics = roots.filter(isWebsiteRoot)
    .sort((a, b) => (position.get(a.href) ?? Infinity) - (position.get(b.href) ?? Infinity))
  let topicIndex = 0
  const grouped = roots.map(node => isWebsiteRoot(node) ? sortedTopics[topicIndex++]! : node)
  const order = websiteNavigationOrder(items, directory)
  const ranked = grouped.flatMap(node => {
    const section = navWebsiteSection(node)
    return section ? [{ node, rank: order.indexOf(section) }] : []
  }).sort((a, b) => a.rank - b.rank)
  let index = 0
  return grouped.map(node => navWebsiteSection(node) ? ranked[index++]!.node : node)
}
