/**
 * Content contract ของทั้งไซต์
 *
 * โครงหน้าและลำดับ section อ้างอิงจาก hectosphere.hectocornlabs.com (ดู igen-docs/WEB-DESIGN-SPEC.md)
 * ทุก copy อยู่ใน `app/data/*.ts` — component ห้าม hardcode ข้อความ
 */

export type Horizon = 'live' | 'v1' | 'v2' | 'v3'

export type IconName =
  | 'shield' | 'server' | 'document' | 'search' | 'graph' | 'chat' | 'flow' | 'plug'
  | 'academy' | 'chart' | 'lock' | 'cpu' | 'stamp' | 'layers' | 'route' | 'check'
  | 'cross' | 'alert' | 'arrow-right' | 'quote' | 'sparkle' | 'users' | 'briefcase'
  | 'settings' | 'scale' | 'monitor' | 'headset' | 'trending' | 'cloud' | 'hybrid'
  | 'mail' | 'phone' | 'pin' | 'rocket' | 'code' | 'box'

export interface NavLink {
  label: string
  to: string
  children?: NavLink[]
  /** render as the products mega-menu (categories from the CMS) */
  mega?: boolean
}

export interface Chip {
  icon: IconName
  label: string
}

/** การ์ดไอคอน+หัวข้อ+คำอธิบาย — ใช้ซ้ำเกือบทุก section */
export interface IconCard {
  icon: IconName
  title: string
  description: string
  horizon?: Horizon
}

export interface Department {
  key: string
  label: string
  icon: IconName
  title: string
  prompt: string
  answer: string
}

export interface ModelTier {
  icon: IconName
  title: string
  description: string
}

export interface Plan {
  name: string
  description: string
  features: string[]
  featured?: boolean
}

export interface CompareRow {
  label: string
  ours: boolean
  theirs: boolean
}

export interface DeployOption {
  icon: IconName
  title: string
  description: string
  tagline: string
  horizon?: Horizon
}

export interface Stat {
  value: string
  label: string
}

export interface SolutionUseCase {
  no: string
  title: string
  description: string
  tags: string[]
}

export interface RoiItem {
  title: string
  description: string
}

export interface PilotMetric {
  label: string
  value: number
}

/** สีเน้นประจำหน้า Solution — ค่าจริงอยู่ที่ `.tone-*` ใน main.css */
export type SolutionTone = 'lime' | 'violet' | 'teal'

export interface SolutionPage {
  slug: string
  tone: SolutionTone
  navLabel: string
  badge: string
  title: string
  titleAccent: string
  subtitle: string
  lead: string
  ctaLabel: string
  stats: Stat[]
  challengesTitle: string
  challengesLead: string
  challenges: IconCard[]
  layerTitle: string
  layerSteps: string[]
  layerStatValue: string
  layerStatLabel: string
  solutionTitle: string
  solutionItems: { title: string, description: string }[]
  useCasesLead: string
  useCases: SolutionUseCase[]
  roiTitle: string
  roiLead: string
  roiItems: RoiItem[]
  pilotTitle: string
  pilotMetrics: PilotMetric[]
  pilotNote: string
  closingTitle: string
  closingBody: string
}

export interface FaqItem {
  q: string
  a: string
}

export interface ContactPageContent {
  seoTitle: string
  seoDescription: string
  eyebrow: string
  title: string
  lead: string
  points: { title: string, description: string }[]
  directLabel: string
  form: {
    name: string
    org: string
    email: string
    phone: string
    product: string
    productNone: string
    optional: string
    message: string
    messagePlaceholder: string
    honeypot: string
    privacyNote: string
    submit: string
    sending: string
  }
  errors: {
    name: string
    org: string
    email: string
    messageShort: string
    messageLong: string
  }
  status: {
    ok: string
    error: string
    errorLink: string
    unavailableLink: string
    unavailable: string
  }
  mailto: {
    subjectPrefix: string
    orgFallback: string
    name: string
    org: string
    email: string
    phone: string
  }
}
