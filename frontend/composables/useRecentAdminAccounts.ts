export interface RecentAdminAccount {
  email: string
  name: string
  role: string
  avatarUrl?: string | null
}

const STORAGE_KEY = 'igenco_recent_admin_accounts'
const REMEMBER_EMAIL_KEY = 'igenco_remember_admin_email'
const MAX_RECENT_ACCOUNTS = 4

export function readRecentAdminAccounts(): RecentAdminAccount[] {
  if (!import.meta.client) return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed)
      ? parsed.filter((item): item is RecentAdminAccount => Boolean(item && typeof item.email === 'string'))
      : []
  } catch {
    return []
  }
}

export function rememberAdminAccount(user: {
  email?: string
  firstname?: string | null
  lastname?: string | null
  role?: string | null
  avatarUrl?: string | null
} | null) {
  if (!import.meta.client || !user?.email) return
  const fullName = [user.firstname, user.lastname].filter(Boolean).join(' ').trim() || user.email
  const entry: RecentAdminAccount = {
    email: user.email,
    name: fullName,
    role: user.role || 'admin',
    avatarUrl: user.avatarUrl || null
  }
  const next = [entry, ...readRecentAdminAccounts().filter(a => a.email !== entry.email)].slice(0, MAX_RECENT_ACCOUNTS)
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // ignore storage quota errors
  }
}

export function removeRecentAdminAccount(email: string): RecentAdminAccount[] {
  if (!import.meta.client) return []
  const next = readRecentAdminAccounts().filter(a => a.email !== email)
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // ignore
  }
  return next
}

export function readRememberedAdminEmail(): string {
  if (!import.meta.client) return ''
  try {
    return localStorage.getItem(REMEMBER_EMAIL_KEY) || ''
  } catch {
    return ''
  }
}

export function saveRememberedAdminEmail(email: string, remember: boolean) {
  if (!import.meta.client) return
  try {
    if (remember && email) localStorage.setItem(REMEMBER_EMAIL_KEY, email)
    else localStorage.removeItem(REMEMBER_EMAIL_KEY)
  } catch {
    // ignore
  }
}
