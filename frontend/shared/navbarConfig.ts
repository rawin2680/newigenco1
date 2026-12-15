export interface NavbarMenuNode {
  id: string
  label: string
  labelKey?: string
  href: string
  sectionId?: string
  iconKey?: string
  visible: boolean
  pagePublished?: boolean
  categoryKey?: string
  viewAllLabel?: string
  children?: NavbarMenuNode[]
}

export interface NavbarConfigData {
  items: NavbarMenuNode[]
}

export function defaultNavbarItems(): NavbarMenuNode[] {
  return [
    {
      id: 'nav-home',
      label: 'หน้าแรก',
      labelKey: 'home',
      href: '/#top',
      sectionId: 'top',
      iconKey: 'home',
      visible: true,
      children: []
    },
    {
      id: 'nav-products',
      label: 'ผลิตภัณฑ์และบริการ',
      labelKey: 'products',
      href: '/products',
      sectionId: 'products',
      iconKey: 'products',
      visible: true,
      children: [
        {
          id: 'prod-cat-enterprise',
          label: 'Enterprise Software',
          labelKey: 'catEnterprise',
          href: '/products/category/enterprise-software',
          categoryKey: 'Enterprise Software',
          visible: true,
          children: []
        },
        {
          id: 'prod-cat-service',
          label: 'Service Development',
          labelKey: 'catService',
          href: '/?cat=Service%20Development#products',
          categoryKey: 'Service Development',
          visible: true,
          children: []
        },
        {
          id: 'prod-cat-ecommerce',
          label: 'B2B/B2C E-Commerce',
          labelKey: 'catEcommerce',
          href: '/?cat=E-Commerce#products',
          categoryKey: 'E-Commerce',
          visible: true,
          children: []
        }
      ]
    },
    {
      id: 'nav-news',
      label: 'ข่าวสาร',
      labelKey: 'news',
      href: '/#news',
      sectionId: 'news',
      iconKey: 'news',
      visible: true,
      children: []
    },
    {
      id: 'nav-about',
      label: 'เกี่ยวกับเรา',
      labelKey: 'about',
      href: '/#about',
      sectionId: 'about',
      iconKey: 'about',
      visible: true,
      children: [
        {
          id: 'about-history',
          label: 'ประวัติความเป็นมา',
          labelKey: 'aboutHistory',
          href: '/about/history',
          visible: true,
          children: []
        },
        {
          id: 'about-policy',
          label: 'นโยบายบริษัท',
          labelKey: 'aboutPolicy',
          href: '/about/policy',
          visible: true,
          children: []
        },
        {
          id: 'about-values',
          label: 'ค่านิยมและวัฒนธรรมองค์กร',
          labelKey: 'aboutValues',
          href: '/about/values',
          visible: true,
          children: []
        },
        {
          id: 'about-org',
          label: 'แผนผังการบริหาร',
          labelKey: 'aboutOrg',
          href: '/about/organization',
          visible: true,
          children: []
        },
        {
          id: 'about-careers',
          label: 'สมัครงาน',
          labelKey: 'aboutCareers',
          href: '/about/careers',
          visible: true,
          children: []
        },
        {
          id: 'about-privacy',
          label: 'การคุ้มครองข้อมูลส่วนบุคคล',
          labelKey: 'aboutPrivacy',
          href: '/about/pdpa',
          visible: true,
          children: [
            {
              id: 'about-privacy-policy',
              label: 'นโยบายความเป็นส่วนตัว',
              labelKey: 'privacyPolicy',
              href: '/about/pdpa',
              visible: true,
              children: []
            },
            {
              id: 'about-cookie-policy',
              label: 'นโยบายการใช้คุกกี้',
              labelKey: 'cookiePolicy',
              href: '/cookie-policy',
              visible: true,
              children: []
            }
          ]
        }
      ]
    },
    {
      id: 'nav-contact',
      label: 'ติดต่อเรา',
      labelKey: 'contact',
      href: '/contact',
      sectionId: 'contact',
      iconKey: 'contact',
      visible: true,
      children: [
        {
          id: 'contact-location',
          label: 'ตำแหน่งที่ตั้ง สำนักงานใหญ่',
          labelKey: 'contactLocation',
          href: '/contact/location',
          visible: true,
          children: []
        },
        {
          id: 'contact-sales',
          label: 'ติดต่อสอบถามหรือขอคำปรึกษา',
          labelKey: 'contactSales',
          href: '/contact',
          visible: true,
          children: []
        }
      ]
    }
  ]
}

function normalizeNode(raw: any): NavbarMenuNode | null {
  if (!raw || typeof raw !== 'object') return null
  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : globalThis.crypto?.randomUUID?.() || String(Math.random())
  const label = typeof raw.label === 'string' ? raw.label : ''
  let href = typeof raw.href === 'string' ? raw.href : '/'
  if (id === 'prod-cat-enterprise' && href === '/?cat=Enterprise%20Software#products') {
    href = '/products/category/enterprise-software'
  }
  const children = Array.isArray(raw.children)
    ? raw.children.map(normalizeNode).filter((n: NavbarMenuNode | null): n is NavbarMenuNode => n !== null)
    : []
  return {
    id,
    label,
    labelKey: typeof raw.labelKey === 'string' ? raw.labelKey : undefined,
    href,
    sectionId: typeof raw.sectionId === 'string' ? raw.sectionId : undefined,
    iconKey: typeof raw.iconKey === 'string' ? raw.iconKey : undefined,
    visible: raw.visible !== false,
    pagePublished: raw.pagePublished !== false,
    categoryKey: typeof raw.categoryKey === 'string' ? raw.categoryKey : undefined,
    viewAllLabel: typeof raw.viewAllLabel === 'string' && raw.viewAllLabel.trim() ? raw.viewAllLabel.trim().slice(0, 80) : undefined,
    children
  }
}

export function mergeNavbarConfig(raw: unknown): NavbarConfigData {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : null
  const list = Array.isArray(obj?.items)
    ? obj!.items.map(normalizeNode).filter((n): n is NavbarMenuNode => n !== null)
    : []
  return {
    items: list.length > 0 ? list : defaultNavbarItems()
  }
}

function cleanRoutePath(href: string): string {
  const [withoutHash] = href.split('#')
  const [withoutQuery] = (withoutHash || '').split('?')
  return (withoutQuery || '/').replace(/\/+$/, '') || '/'
}

export function isSectionPublished(items: NavbarMenuNode[], section: string): boolean {
  return !items.some(node => node.sectionId === section && node.pagePublished === false)
}

export function isPathPublished(items: NavbarMenuNode[], targetPath: string): boolean {
  const normalized = cleanRoutePath(targetPath)
  if (normalized === '/' || normalized.startsWith('/admin')) return true

  const section = normalized === '/careers' ? 'about' : normalized.split('/')[1]
  if (section && ['products', 'news', 'about', 'contact'].includes(section) && !isSectionPublished(items, section)) return false

  let matched = false
  let allowed = true

  function walk(nodes: NavbarMenuNode[], parentPublished: boolean) {
    for (const node of nodes) {
      const selfPublished = parentPublished && node.pagePublished !== false
      const nodePath = cleanRoutePath(node.href)
      if (nodePath !== '/' && nodePath === normalized) {
        matched = true
        if (!selfPublished) allowed = false
      }
      if (node.children?.length) {
        walk(node.children, selfPublished)
      }
    }
  }

  walk(items, true)
  return matched ? allowed : true
}

export function isPathVisibleInMenu(items: NavbarMenuNode[], targetPath: string): boolean {
  const normalized = cleanRoutePath(targetPath)
  if (normalized === '/' || normalized.startsWith('/admin')) return true

  let matched = false
  let allowed = true

  function walk(nodes: NavbarMenuNode[], parentVisible: boolean) {
    for (const node of nodes) {
      const selfVisible = parentVisible && node.visible !== false && node.pagePublished !== false
      const nodePath = cleanRoutePath(node.href)
      if (nodePath !== '/' && nodePath === normalized) {
        matched = true
        if (!selfVisible) allowed = false
      }
      if (node.children?.length) {
        walk(node.children, selfVisible)
      }
    }
  }

  walk(items, true)
  return matched ? allowed : true
}
