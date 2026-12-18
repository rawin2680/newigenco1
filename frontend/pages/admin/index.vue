<script setup lang="ts">
const { confirmAdminAction, pendingConfirmation, settleConfirmation } = provideAdminConfirmation()
import { readContentTranslations, translatedContent, type ContentTranslation } from '~/shared/contentTranslations'
import { joinImageFrame, splitImageFrame } from '~/shared/imageFrame'
import { ref, computed, watch, nextTick, provide, onMounted, onBeforeUnmount, type Ref } from 'vue'
import {
  Activity,
  LayoutDashboard,
  Mail,
  Newspaper,
  Box,
  LogOut,
  Plus,
  Search,
  Eye,
  EyeOff,
  Upload,
  RefreshCw,
  Phone,
  MapPin,
  MessageSquare,
  FileText,
  X,
  Contrast,
  Sparkles,
  Send,
  Image as ImageIcon,
  ArrowUpRight,
  ArrowUp,
  ArrowDown,
  GripVertical,
  Lock,
  Undo2,
  Redo2,
  Users,
  KeyRound,
  Building2,
  Trash2,
  ExternalLink,
  CreditCard,
  Settings2,
  LayoutTemplate
} from 'lucide-vue-next'
import { useTheme } from '~/composables/useTheme'
import AdminSidebar from '~/components/AdminSidebar.vue'
import type { AdminMenuItem } from '~/components/AdminSidebarSubmenu.vue'
import { notifyContentChanged } from '~/composables/useLiveRefresh'
import { isTypingElement, useUndoHistory } from '~/composables/useUndoHistory'
import { newsEditorFields } from '~/shared/newsEditorFields'
import { articleBlocks } from '~/composables/articleBlocks'
import { blankBlock } from '~/shared/newsBlocks'
import { compressImageIfNeeded, MAX_IMAGE_UPLOAD_BYTES, MAX_IMAGE_UPLOAD_MIB } from '~/shared/compressImage'
import { uploadNewsPhotos } from '~/shared/uploadNewsPhotos'
import { blankProductSection, normalizeProductSections, productCardFormatting, productSlugFromName, type ProductSection } from '~/shared/productBlocks'
import type { ParagraphFormat } from '~/shared/newsBlocks'
import { extractCustomPageLinks, normalizeCustomPageSlug } from '~/shared/customPage'
import { directoryPages, topicChildPages, isWebsiteSection, readContactDirectory, websiteNavigationOrder, websiteSectionState, type WebsiteSection } from '~/shared/contactPageDirectory'
import type { TrashItem } from '~/shared/trash'
import { mergeNavbarConfig, type NavbarConfigData } from '~/shared/navbarConfig'
import { productAccent } from '~/shared/productAccents'
import { matchesStaticNews, mergeStrapiNews, resolveNewsImage, useNews } from '~/composables/useNews'

useHead({
  title: 'IGENCO Admin Portal - ระบบจัดการเว็บไซต์องค์กร',
  meta: [{ name: 'robots', content: 'noindex, nofollow' }]
})

const config = useRuntimeConfig()
const strapiUrl = (config.public.strapiUrl as string) || ''
const { toggleTheme, showToast } = useTheme()

// =========================================================================
// 1. AUTHENTICATION STATE
// =========================================================================
const isCheckingAuth = ref(true)
const currentUser = ref<any>(null)
const isLoggedIn = computed(() => Boolean(currentUser.value))
const defaultPasswordDismissed = ref(false)
const copiedDefaultPassword = ref(false)
const defaultPwAckKey = (id?: number) => (id ? `igenco_default_pw_ack_${id}` : '')
const dismissDefaultPasswordModal = () => {
  defaultPasswordDismissed.value = true
  if (import.meta.client && currentUser.value?.id) {
    try { localStorage.setItem(defaultPwAckKey(currentUser.value.id), '1') } catch {}
  }
}
const showDefaultPasswordModal = computed(() => {
  if (!currentUser.value || currentUser.value.role === 'pending' || !currentUser.value.usingDefaultPassword || defaultPasswordDismissed.value) {
    return false
  }
  if (import.meta.client && currentUser.value?.id) {
    try {
      if (localStorage.getItem(defaultPwAckKey(currentUser.value.id)) === '1') return false
    } catch {}
  }
  return true
})
const copyDefaultPassword = async () => {
  try {
    await navigator.clipboard.writeText('igenco1234')
    copiedDefaultPassword.value = true
    setTimeout(() => { copiedDefaultPassword.value = false }, 2000)
  } catch {
    // Ignore clipboard error
  }
}
const goToChangePassword = () => {
  dismissDefaultPasswordModal()
  router.push({ path: adminPath, query: { tab: 'profile', section: 'password' } })
}
const loginForm = ref({ email: '', password: '' })
const showPassword = ref(false)
const loginLoading = ref(false)
const loginError = ref('')

const checkAuth = async () => {
  isCheckingAuth.value = true
  try {
    const res = await $fetch<{ user: any }>('/api/admin/me')
    currentUser.value = res.user
    rememberAdminAccount(res.user)
    if (res.user?.role !== 'pending') {
      void fetchAllCollections()
    }
  } catch {
    currentUser.value = null
    await router.replace({
      path: '/admin/login',
      query: { redirect: router.currentRoute.value.fullPath }
    })
  } finally {
    isCheckingAuth.value = false
  }
}

const refreshPendingStatus = async () => {
  await checkAuth()
  if (currentUser.value?.role === 'pending') {
    showToast('บัญชีของคุณยังอยู่ระหว่างรอการอนุมัติสิทธิ์จาก SystemAdmin')
  } else if (currentUser.value) {
    showToast(`บัญชีของคุณได้รับการอนุมัติเป็น ${currentUser.value.role === 'adminsystem' ? 'SystemAdmin' : 'Admin'} แล้ว`)
  }
}

const handleLogin = async () => {
  loginError.value = ''
  loginLoading.value = true
  try {
    const res = await $fetch<{ user: any }>('/api/admin/login', {
      method: 'POST',
      body: loginForm.value
    })
    currentUser.value = res.user
    if (res.user?.role !== 'pending') {
      showToast(`ยินดีต้อนรับคุณ ${res.user?.firstname || 'Admin'} เข้าสู่ระบบจัดการ IGENCO`)
      await fetchAllCollections()
    }
  } catch (err: any) {
    loginError.value = err?.data?.statusMessage || err?.statusMessage || 'อีเมลหรือรหัสผ่านไม่ถูกต้อง'
  } finally {
    loginLoading.value = false
  }
}

const handleLogout = async () => {
  await $fetch('/api/admin/logout', { method: 'POST' })
  currentUser.value = null
  loginForm.value = { email: '', password: '' }
  showToast('ออกจากระบบเรียบร้อยแล้ว')
  await router.replace('/admin/login')
}

const userRoleLabel = computed(() => {
  const roles = currentUser.value?.roles || []
  if (roles.length > 0) return roles[0].name
  return 'Administrator'
})

provide('admin:account', {
  user: computed(() => currentUser.value),
  logout: handleLogout,
  updateUser: (user: { firstname: string | null; lastname: string | null; avatarUrl?: string | null }) => {
    if (currentUser.value) Object.assign(currentUser.value, user)
  },
  openActivity: () => router.push({ path: adminPath, query: { tab: 'activity', scope: 'mine' } }),
  openProfile: (section?: string) => router.push({ path: adminPath, query: { tab: 'profile', ...(section ? { section } : {}) } }),
})

// =========================================================================
// 2. COLLECTIONS DATA & FETCHING
// =========================================================================
const adminTabs = [
  'dashboard', 'activity', 'profile', 'inquiries', 'news', 'products', 'website-pages', 'topic', 'site-cover', 'contact-pages', 'about-pages', 'contact', 'contact-location',
  'navbar', 'custom-page', 'history', 'about-policy', 'about-values', 'about-organization', 'about-careers',
  'about-pdpa', 'about-cookie-policy', 'email-template', 'trash', 'users'
] as const
type AdminTab = typeof adminTabs[number]

const router = useRouter()
const adminPath = router.currentRoute.value.path
const activeTab = computed<AdminTab>(() => {
  const tab = adminTabs.find(candidate => candidate === router.currentRoute.value.query.tab) ?? 'dashboard'
  if (currentUser.value && (tab === 'users' || tab === 'email-template') && currentUser.value.role !== 'adminsystem') return 'dashboard'
  if (currentUser.value && tab === 'activity' && !canViewActivityLogs.value) return 'dashboard'
  return tab
})
const adminMain = ref<HTMLElement | null>(null)
const overviewTitles: Partial<Record<AdminTab, string>> = {
  dashboard: 'ภาพรวมระบบจัดการเว็บไซต์',
  activity: 'ประวัติการใช้งาน',
  profile: 'จัดการโปรไฟล์และบัญชี',
  inquiries: 'ข้อความติดต่อลูกค้า',
  news: 'จัดการข่าวสารและกิจกรรม',
  products: 'จัดการสินค้าและบริการ',
  'website-pages': 'จัดการหัวข้อเว็บไซต์',
  'contact-pages': 'จัดการหน้าติดต่อเรา',
  'about-pages': 'จัดการหน้าเกี่ยวกับเรา',
  trash: 'ถังขยะ',
  users: 'จัดการบัญชีผู้ดูแลระบบ',
}
const isMyActivity = computed(() => activeTab.value === 'activity' && router.currentRoute.value.query.scope === 'mine')
const overviewTitle = computed(() => isMyActivity.value ? 'กิจกรรมของฉัน' : activeTab.value === 'topic' ? (topicRow.value?.title ?? 'หัวข้อ') : overviewTitles[activeTab.value] ?? '')
const adminListContent = 'mx-auto w-full max-w-7xl px-5 py-6 sm:px-8 lg:px-10'
const adminCatalogRow = 'relative p-3.5 sm:p-4 rounded-2xl spatial-glass border border-current/10 hover:border-[#00C864]/50 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4'
const adminCatalogThumbnail = 'w-20 h-14 sm:w-24 sm:h-16 rounded-xl overflow-hidden bg-black/10 border border-current/10 shrink-0'
const adminCatalogNumber = 'grid size-8 shrink-0 place-items-center rounded-lg bg-emerald-500/10 text-sm font-bold tabular-nums text-emerald-800 dark:text-emerald-300'
const isLoadingData = ref(false)
const isAdminSystem = computed(() => currentUser.value?.role === 'adminsystem')
const canViewActivityLogs = computed(() => isAdminSystem.value || currentUser.value?.role === 'admin')
const isPendingUser = computed(() => currentUser.value?.role === 'pending')

const inquiries = ref<any[]>([])
const recentInquiries = ref<any[]>([])
const newsList = ref<any[]>([])
const productsList = ref<any[]>([])
const currentUsersList = ref<any[]>([])
const activityPage = ref<{ refresh: () => Promise<void> } | null>(null)
const pendingUsersList = computed(() => currentUsersList.value.filter(u => u.role === 'pending'))
const approvedUsersList = computed(() => currentUsersList.value.filter(u => u.role !== 'pending'))

const newUserForm = ref({
  email: '',
  firstname: '',
  lastname: '',
  password: '',
  role: 'admin' as 'admin' | 'adminsystem'
})
const isSavingUser = ref(false)
const createUserModalOpen = ref(false)
const userPasswordDraft = ref<Record<number, string>>({})

const fetchAdminUsers = async () => {
  if (!isAdminSystem.value) return
  try {
    const res: any = await $fetch('/api/admin/users')
    currentUsersList.value = res?.results || []
  } catch {
    currentUsersList.value = []
  }
}

const createAdminUser = async () => {
  if (!newUserForm.value.email || !newUserForm.value.password) {
    showToast('กรุณากรอกอีเมลและรหัสผ่าน')
    return
  }
  isSavingUser.value = true
  try {
    await $fetch('/api/admin/users', {
      method: 'POST',
      body: newUserForm.value
    })
    showToast('สร้างบัญชีผู้ดูแลระบบเรียบร้อยแล้ว')
    newUserForm.value = { email: '', firstname: '', lastname: '', password: '', role: 'admin' }
    createUserModalOpen.value = false
    await fetchAdminUsers()
  } catch (err: any) {
    showToast(err?.data?.statusMessage || 'ไม่สามารถสร้างบัญชีได้')
  } finally {
    isSavingUser.value = false
  }
}

const updateAdminUserRole = async (u: any, role: 'admin' | 'adminsystem' | 'pending') => {
  if (u.role === role) return
  const roleLabel = role === 'adminsystem' ? 'SystemAdmin' : role === 'admin' ? 'Admin' : 'Pending (รออนุมัติ)'
  if (!await confirmAdminAction({
    title: 'ยืนยันการเปลี่ยนสิทธิ์ผู้ใช้',
    message: `เปลี่ยนสิทธิ์ของ “${u.email}” เป็น ${roleLabel} ใช่หรือไม่?`,
    confirmLabel: 'ยืนยันเปลี่ยนสิทธิ์',
    destructive: role === 'pending'
  })) return
  try {
    await $fetch(`/api/admin/users/${u.id}`, {
      method: 'PUT',
      body: { role }
    })
    showToast(`อัปเดตตำแหน่งของ ${u.email} เป็น ${role} แล้ว`)
    await fetchAdminUsers()
  } catch (err: any) {
    showToast(err?.data?.statusMessage || 'ไม่สามารถเปลี่ยนตำแหน่งได้')
  }
}

const updateAdminUserPassword = async (u: any) => {
  const pwd = (userPasswordDraft.value[u.id] || '').trim()
  if (pwd.length < 6) {
    showToast('รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร')
    return
  }
  try {
    await $fetch(`/api/admin/users/${u.id}`, {
      method: 'PUT',
      body: { password: pwd }
    })
    userPasswordDraft.value[u.id] = ''
    showToast(`เปลี่ยนรหัสผ่านของ ${u.email} เรียบร้อยแล้ว`)
  } catch (err: any) {
    showToast(err?.data?.statusMessage || 'ไม่สามารถเปลี่ยนรหัสผ่านได้')
  }
}

const deleteAdminUser = async (u: any) => {
  if (!await confirmAdminAction({
    title: 'ยืนยันการลบบัญชี', message: 'ลบบัญชี “' + u.email + '” ออกจากระบบใช่หรือไม่?',
    confirmLabel: 'ยืนยันการลบ', destructive: true
  })) return
  try {
    await $fetch(`/api/admin/users/${u.id}`, { method: 'DELETE' })
    showToast('ลบบัญชีผู้ดูแลระบบเรียบร้อยแล้ว')
    await fetchAdminUsers()
  } catch (err: any) {
    showToast(err?.data?.statusMessage || 'ไม่สามารถลบบัญชีได้')
  }
}

// ข่าวและสินค้าเรียงตาม sortOrder (จัดลำดับได้จากปุ่มเลื่อนขึ้น/ลง) ส่วนรายการอื่นเรียงจากใหม่ไปเก่า
const ORDERED_SORT = 'sortOrder:asc,id:desc'

interface CollectionQuery {
  page?: number
  pageSize?: number
  sort?: string
  search?: string
  category?: string
  status?: string
}

const handleSessionError = (err: any) => {
  const status = err?.statusCode ?? err?.data?.statusCode ?? err?.response?.status
  if (status === 401 || status === 403) {
    currentUser.value = null
    void router.replace({
      path: '/admin/login',
      query: { redirect: router.currentRoute.value.fullPath, expired: '1' }
    })
    return true
  }
  return false
}

const syncListPageQuery = (tab: AdminTab, pageNum: number) => {
  if (activeTab.value !== tab) return
  const nextPage = pageNum > 1 ? String(pageNum) : undefined
  if (router.currentRoute.value.query.page === nextPage) return
  router.replace({ query: { ...router.currentRoute.value.query, page: nextPage } })
}

const fetchCollectionPage = async (uid: string, query: CollectionQuery = {}) => {
  try {
    const res: any = await $fetch(`/api/admin/collection/${encodeURIComponent(uid)}/query`, {
      method: 'POST',
      body: {
        page: query.page ?? 1,
        pageSize: query.pageSize ?? 100,
        sort: query.sort ?? 'id:desc',
        ...(query.search ? { search: query.search } : {}),
        ...(query.category && query.category !== 'ทั้งหมด' ? { category: query.category } : {}),
        ...(query.status && query.status !== 'all' ? { status: query.status } : {})
      }
    })
    const results = res?.results || res?.data || []
    const total = Number(res?.pagination?.total ?? results.length)
    const unfilteredTotal = Number(res?.unfilteredTotal ?? total)
    const pendingCount = res?.pendingCount !== undefined ? Number(res.pendingCount) : undefined
    return { results, total, unfilteredTotal, pendingCount }
  } catch (err: any) {
    handleSessionError(err)
    throw err
  }
}

const inquiriesTotal = ref(0)
const inquiriesUnfilteredTotal = ref(0)
const inquiriesPendingTotal = ref(0)
const newsTotal = ref(0)
const newsUnfilteredTotal = ref(0)
const productsTotal = ref(0)
const productsUnfilteredTotal = ref(0)
const pendingUsersSummary = ref(0)
const approvedUsersSummary = ref(0)

const navbarConfigState = ref<NavbarConfigData>(mergeNavbarConfig(null))
const contactDirectoryState = ref(readContactDirectory(null))
const pageThumbnails = ref<Record<string, string>>({})
const sectionByTab: Partial<Record<AdminTab, WebsiteSection>> = {
  'website-pages': 'website', news: 'news', products: 'products', 'contact-pages': 'contact', 'about-pages': 'about'
}
const selectedWebsiteSection = computed(() => sectionByTab[activeTab.value])
function sectionState(section: WebsiteSection) {
  const state = websiteSectionState(contactDirectoryState.value, section)
  const root = navbarConfigState.value.items.find(node => node.sectionId === section || node.id === 'nav-' + section)
  return { ...state, hidden: state.hidden || root?.pagePublished === false }
}
const selectedSectionState = computed(() => selectedWebsiteSection.value && sectionState(selectedWebsiteSection.value))
const sectionLabelDraft = ref<string | null>(null)
watch(selectedWebsiteSection, () => { sectionLabelDraft.value = null })
const customPageLinks = computed(() => extractCustomPageLinks(navbarConfigState.value.items))

const activeCustomPageSlug = computed(() => normalizeCustomPageSlug(String(router.currentRoute.value.query.slug || '')))
const activeCustomPageParentTopic = computed(() => {
  if (!activeCustomPageSlug.value) return ''
  const targetPath = `/pages/${activeCustomPageSlug.value}`
  for (const item of navbarConfigState.value.items) {
    if (item.href?.startsWith('/pages/') && item.children?.some(child => child.href?.replace(/\/+$/, '') === targetPath)) {
      return item.href.slice('/pages/'.length).replace(/\/+$/, '')
    }
  }
  return ''
})
const directoryConfig = computed(() => ({ ...navbarConfigState.value, contactDirectory: contactDirectoryState.value }))
const contactDirectoryRows = computed(() => directoryPages(directoryConfig.value, 'contact'))
const aboutDirectoryRows = computed(() => directoryPages(directoryConfig.value, 'about'))
const websiteDirectoryRows = computed(() => directoryPages(directoryConfig.value, 'website'))
const isDirectoryList = computed(() => ['website-pages', 'topic', 'about-pages', 'contact-pages'].includes(activeTab.value))
const topicSlug = computed(() => activeTab.value === 'topic' ? activeCustomPageSlug.value : '')
const topicRow = computed(() => websiteDirectoryRows.value.find(page => page.slug === topicSlug.value && !page.deletedAt))
const topicChildSlugs = computed(() => new Set(websiteDirectoryRows.value.flatMap(page => page.slug ? topicChildPages(directoryConfig.value, page.slug).map(child => child.slug) : [])))
const editorMenuHrefByTab: Partial<Record<AdminTab, string>> = {
  contact: '/contact', 'contact-location': '/contact/location', history: '/about/history', 'about-policy': '/about/policy',
  'about-values': '/about/values', 'about-organization': '/about/organization', 'about-careers': '/about/careers', 'about-pdpa': '/about/pdpa', 'about-cookie-policy': '/cookie-policy'
}
const editorMenuHref = computed(() => activeTab.value === 'custom-page' && activeCustomPageSlug.value
  ? categoryCustomPages[activeCustomPageSlug.value]?.url ?? '/pages/' + activeCustomPageSlug.value : editorMenuHrefByTab[activeTab.value] ?? '')
const topicLabelDraft = ref<string | null>(null)
watch(topicSlug, () => { topicLabelDraft.value = null })
const directorySection = computed(() => activeTab.value === 'website-pages' || activeTab.value === 'topic' ? 'website' : activeTab.value === 'about-pages' ? 'about' : 'contact')
const directoryLabel = computed(() => activeTab.value === 'topic' ? 'ในหัวข้อนี้' : directorySection.value === 'website' ? 'หัวข้อเว็บไซต์' : directorySection.value === 'about' ? 'เกี่ยวกับเรา' : 'ติดต่อเรา')
const contactPages = computed(() => (activeTab.value === 'topic' ? topicChildPages(directoryConfig.value, topicSlug.value) : directorySection.value === 'website' ? websiteDirectoryRows.value : directorySection.value === 'about' ? aboutDirectoryRows.value : contactDirectoryRows.value).filter(page => !page.deletedAt))
const matchesDirectoryEditor = (page: typeof contactDirectoryRows.value[number]) => page.tab === activeTab.value &&
  (page.tab !== 'custom-page' || page.slug === activeCustomPageSlug.value)
const editorDirectoryTab = computed(() => aboutDirectoryRows.value.some(matchesDirectoryEditor) ? 'about-pages'
  : contactDirectoryRows.value.some(matchesDirectoryEditor) ? 'contact-pages'
    : websiteDirectoryRows.value.some(matchesDirectoryEditor) ? 'website-pages' : null)
const contactPageSearch = ref('')
const contactFilter = ref<'all' | 'published' | 'draft'>('all')
const contactPageNumber = ref(1)
const contactPageSize = ref(10)
const contactPending = ref(false)
const contactError = ref('')
const draggedContactHref = ref('')
const newContactDialog = ref<HTMLDialogElement>()
const newContactTitle = ref('')
const filteredContactPages = computed(() => {
  const search = contactPageSearch.value.trim().toLowerCase()
  return contactPages.value.filter(page => (contactFilter.value === 'all' || page.published === (contactFilter.value === 'published')) &&
    [page.title, page.description, page.href].some(value => value.toLowerCase().includes(search)))
})
const contactPageCount = computed(() => Math.max(1, Math.ceil(filteredContactPages.value.length / contactPageSize.value)))
const visibleContactPages = computed(() => filteredContactPages.value.slice((contactPageNumber.value - 1) * contactPageSize.value, contactPageNumber.value * contactPageSize.value))
watch([contactPageSearch, contactFilter, contactPageSize], () => { contactPageNumber.value = 1 })
watch(contactPageCount, count => { contactPageNumber.value = Math.min(contactPageNumber.value, count) })
watch(() => activeTab.value, (tab, previous) => {
  if (tab !== previous) contactError.value = ''
  if (tab !== previous && isDirectoryList.value) {
    contactPageSearch.value = ''
    contactFilter.value = 'all'
    contactPageNumber.value = 1
  }
})

async function changeContactPage(body: Record<string, unknown>) {
  if (contactPending.value) return
  contactPending.value = true
  contactError.value = ''
  try {
    const result = await $fetch<{ slug?: string }>('/api/admin/contact-directory', { method: 'PUT', body: { section: directorySection.value, parent: topicSlug.value || undefined, ...body } })
    await refreshNavbarSidebar()
    notifyContentChanged('api::navbar-config.navbar-config')
    showToast('บันทึกการตั้งค่าหน้าเว็บแล้ว')
    return result
  } catch (error) {
    contactError.value = (error as { data?: { message?: string } }).data?.message || 'บันทึกรายการไม่สำเร็จ กรุณาลองใหม่'
  } finally {
    contactPending.value = false
  }
}

async function renameTopic() {
  const row = topicRow.value
  if (!row || !topicLabelDraft.value?.trim() || contactPending.value) return
  const result = await changeContactPage({ parent: undefined, action: 'rename-page', href: row.href, title: topicLabelDraft.value })
  if (result) topicLabelDraft.value = null
}

async function toggleTopic() {
  const row = topicRow.value
  if (!row || contactPending.value || pendingConfirmation.value) return
  const publish = !row.published
  if (!await confirmAdminAction({
    title: publish ? 'แสดงทั้งหมวด' : 'ซ่อนทั้งหมวด',
    message: publish ? `แสดงเมนู “${row.title}” บนเว็บไซต์ใช่หรือไม่?` : `ซ่อนเมนู “${row.title}” และรายการข้างในจากเว็บไซต์ใช่หรือไม่?`,
    confirmLabel: publish ? 'แสดงทั้งหมวด' : 'ซ่อนทั้งหมวด'
  })) return
  await changeContactPage({ parent: undefined, action: 'visibility', href: row.href, published: publish })
}

async function deleteTopic() {
  const row = topicRow.value
  if (!row || contactPending.value || pendingConfirmation.value) return
  if (!await confirmAdminAction({
    title: 'ย้ายหมวดลงถังขยะ',
    message: `ย้ายหมวด “${row.title}” ลงถังขยะใช่หรือไม่? หมวดและรายการข้างในจะถูกซ่อนจากเว็บ กู้คืนได้จากถังขยะ`,
    confirmLabel: 'ย้ายลงถังขยะ',
    destructive: true
  })) return
  const result = await changeContactPage({ parent: undefined, action: 'delete', href: row.href })
  if (result) await goTab('dashboard')
}

async function toggleWebsiteSection() {
  const section = selectedWebsiteSection.value
  if (!section || contactPending.value || pendingConfirmation.value) return
  const state = sectionState(section)
  const published = state.hidden
  const label = (published ? 'แสดง' : 'ซ่อน') + state.label + 'ทั้งหมวด'
  if (!await confirmAdminAction({
    title: label,
    message: published ? 'เปิดหมวดบนหน้าบ้าน โดยคงสถานะเดิมของแต่ละรายการ' : 'ซ่อนเมนูหลักและปิดทุกหน้าในหมวดสำหรับผู้ชม',
    confirmLabel: label
  })) return
  await changeContactPage({ section, action: 'section-visibility', published })
}

async function renameWebsiteMenu() {
  const section = selectedWebsiteSection.value
  if (!section || !sectionLabelDraft.value?.trim() || contactPending.value) return
  const result = await changeContactPage({ section, action: 'rename-section', title: sectionLabelDraft.value })
  if (result) sectionLabelDraft.value = null
}

async function deleteWebsiteSection() {
  const section = selectedWebsiteSection.value
  if (!section || contactPending.value || pendingConfirmation.value) return
  const { label } = sectionState(section)
  if (!await confirmAdminAction({
    title: 'ย้ายหมวดลงถังขยะ',
    message: `ย้ายหมวด “${label}” ลงถังขยะใช่หรือไม่? ผู้ชมจะเปิดหน้าในหมวดไม่ได้ และกู้คืนหมวดได้ภายใน 30 วัน`,
    confirmLabel: 'ย้ายลงถังขยะ'
  })) return
  const result = await changeContactPage({ section, action: 'delete-section' })
  if (result) await goTab('trash')
}

function sidebarWebsiteSection(id: string) {
  const section = id === 'website-pages' || id.startsWith('topic-') ? 'website' : id
  return isWebsiteSection(section) ? section : undefined
}

async function reorderWebsiteSections(fromId: string, toId: string) {
  const section = sidebarWebsiteSection(fromId)
  const targetSection = sidebarWebsiteSection(toId)
  if (!section || !targetSection || section === targetSection || contactPending.value) return
  const result = await changeContactPage({ section, targetSection, action: 'reorder-section' })
  if (!result && contactError.value) showToast(contactError.value)
}

function openNewDirectoryPage() {
  newContactTitle.value = ''
  contactError.value = ''
  newContactDialog.value?.showModal()
}

async function addWebsiteTopic() {
  // ถ้าทั้งหมวดอยู่ในถังขยะ ปุ่มนี้ต้องยังใช้ได้: กู้หมวดกลับมาก่อน (หมวดจะซ่อนอยู่จนกว่าจะกดแสดง) แล้วค่อยสร้างหัวข้อใหม่
  if (sectionState('website').deletedAt) {
    try {
      await $fetch('/api/admin/trash/restore', { method: 'POST', body: { kind: 'website-section', documentId: 'website' } })
      await refreshNavbarSidebar()
      showToast('กู้หมวดหัวข้อเว็บไซต์กลับมาจากถังขยะแล้ว')
    } catch {
      showToast('กู้หมวดหัวข้อเว็บไซต์จากถังขยะไม่สำเร็จ ลองที่หน้าถังขยะ')
      return
    }
  }
  await goTab('website-pages')
  if (activeTab.value !== 'website-pages') return
  await nextTick()
  openNewDirectoryPage()
}

async function createContactPage() {
  if (contactPending.value || pendingConfirmation.value) return
  // Close the native dialog so the shared confirmation can receive focus.
  newContactDialog.value?.close()
  // ถามเลยว่าจะเผยแพร่ทันทีหรือไม่ เพื่อรวมคำสั่งสร้าง + เผยแพร่เป็น 1 request (ลดโหลด DB และ sidebar)
  const publishNow = await confirmAdminAction({
    title: 'เผยแพร่ขึ้นหน้าเว็บเลยไหม',
    message: `สร้างหน้า “${newContactTitle.value.trim()}” และเผยแพร่ขึ้นเว็บทันทีหรือไม่? (กด "ยกเลิก" = สร้างเป็นฉบับร่างก่อน แล้วกดเผยแพร่ทีหลังได้)`,
    confirmLabel: 'สร้างและเผยแพร่เลย'
  })
  newContactDialog.value?.showModal()
  const existingSlugs = new Set(customPageLinks.value.map(item => item.slug))
  const asciiBase = newContactTitle.value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
  const prefix = activeTab.value === 'website-pages' ? 'topic' : directorySection.value === 'about' ? 'about' : 'page'
  let autoSlug = asciiBase || `${prefix}-${Date.now().toString(36)}`
  if (existingSlugs.has(autoSlug)) {
    autoSlug = `${autoSlug}-${Date.now().toString(36).slice(-4)}`
  }
  const result = await changeContactPage({ action: 'create', title: newContactTitle.value, slug: autoSlug, published: publishNow })
  if (result?.slug) {
    newContactDialog.value?.close()
    // หัวข้อใหม่ → เปิดหน้าจัดการหัวข้อ (สร้างรายการข้างในต่อ), รายการใหม่ → เปิดหน้าแก้เนื้อหา
    await router.push({ path: adminPath, query: activeTab.value === 'website-pages' ? { tab: 'topic', slug: result.slug } : { tab: 'custom-page', slug: result.slug } })
  }
}

async function reorderContactPage(from: string, to: string, side?: 'before' | 'after') {
  if (contactPending.value || pendingConfirmation.value) return
  const order = contactPages.value.map(page => page.href)
  const source = order.indexOf(from)
  const target = order.indexOf(to)
  if (source < 0 || target < 0 || source === target) return
  order.splice(source, 1)
  if (side) {
    const adjusted = order.indexOf(to)
    if (adjusted < 0) return
    order.splice(side === 'before' ? adjusted : adjusted + 1, 0, from)
  } else {
    order.splice(target, 0, from)
  }
  await changeContactPage({ action: 'reorder', order })
}

async function toggleContactPageVisibility(page: typeof contactPages.value[number]) {
  if (contactPending.value) return
  const publish = !page.published
  if (!await confirmAdminAction({
    title: publish ? 'ยืนยันการเผยแพร่' : 'ยืนยันการซ่อนจากหน้าเว็บ',
    message: publish ? `แสดงหน้า “${page.title}” บนเว็บไซต์ใช่หรือไม่?` : `ซ่อนหน้า “${page.title}” จากเว็บไซต์ใช่หรือไม่?`,
    confirmLabel: publish ? 'ยืนยันการเผยแพร่' : 'ยืนยันการซ่อน'
  })) return
  await changeContactPage({ action: 'visibility', href: page.href, published: publish })
}

async function deleteContactPage(page: typeof contactPages.value[number]) {
  if (contactPending.value || !await confirmAdminAction({
    title: 'ย้ายหน้า' + directoryLabel.value + 'ลงถังขยะ',
    message: `ย้าย “${page.title}” ลงถังขยะใช่หรือไม่? หน้านี้จะถูกซ่อนจากเว็บและกู้คืนได้ภายใน 30 วัน`,
    confirmLabel: 'ยืนยันการลบ',
    destructive: true
  })) return
  await changeContactPage({ action: 'delete', href: page.href })
}

const contactFramePickers = ref<Record<string, { open: () => void } | null>>({})
async function uploadContactPageCover(page: typeof contactPages.value[number], event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file || contactPending.value || uploadingImage.value || pendingConfirmation.value) return
  if (!await confirmAdminAction({
    title: 'ยืนยันการเปลี่ยนรูปการ์ด',
    message: `ต้องการใช้รูป “${file.name}” เป็นรูปการ์ดของหน้า “${page.title}” ใช่หรือไม่?`,
    confirmLabel: 'ยืนยันใช้รูปนี้'
  })) return
  const uploaded = await uploadSelectedImage(file)
  if (!uploaded?.url) {
    if (imageUploadError.value) showToast(imageUploadError.value)
    return
  }
  await changeContactPage({ action: 'set-cover', href: page.href, imageUrl: uploaded.url })
  await nextTick()
  contactFramePickers.value[page.href]?.open()
}

async function clearContactPageCover(page: typeof contactPages.value[number]) {
  if (contactPending.value || pendingConfirmation.value) return
  if (!await confirmAdminAction({
    title: 'ยืนยันการลบรูปการ์ด',
    message: `ต้องการลบรูปการ์ดที่ตั้งไว้ของหน้า “${page.title}” ใช่หรือไม่?`,
    confirmLabel: 'ยืนยันการลบ',
    destructive: true
  })) return
  await changeContactPage({ action: 'set-cover', href: page.href, imageUrl: '' })
}
const categoryCustomPages: Record<string, { title: string; url: string }> = {
  'category-enterprise-software': { title: 'Enterprise Software', url: '/products/category/enterprise-software' },
  'category-service-development': { title: 'Service Development', url: '/products/category/service-development' },
  'category-e-commerce': { title: 'B2B/B2C E-Commerce', url: '/products/category/e-commerce' }
}
const activeCustomPageTitle = computed(() =>
  categoryCustomPages[activeCustomPageSlug.value]?.title ||
  customPageLinks.value.find(item => item.slug === activeCustomPageSlug.value)?.label ||
  activeCustomPageSlug.value
)
const activeCustomPagePublicUrl = computed(() =>
  categoryCustomPages[activeCustomPageSlug.value]?.url || `/pages/${activeCustomPageSlug.value}`
)

async function refreshNavbarSidebar() {
  try {
    const res = await $fetch<{ data: unknown; pageThumbnails?: Record<string, string> }>('/api/admin/navbar-config')
    navbarConfigState.value = mergeNavbarConfig(res?.data)
    contactDirectoryState.value = readContactDirectory(res?.data)
    if (res?.pageThumbnails) pageThumbnails.value = res.pageThumbnails
  } catch {
    // ignore sidebar navbar fetch error
  }
}

const loadInquiriesPage = async () => {
  const res = await fetchCollectionPage('api::inquiry.inquiry', {
    page: inquiryPage.value,
    pageSize: inquiryPageSize.value,
    status: inquiryFilter.value,
    search: inquirySearch.value.trim()
  })
  inquiries.value = res.results
  if (inquiryPage.value === 1 && inquiryFilter.value === 'all' && !inquirySearch.value.trim()) {
    recentInquiries.value = res.results.slice(0, 5)
  }
  inquiriesTotal.value = res.total
  inquiriesUnfilteredTotal.value = res.unfilteredTotal
  if (res.pendingCount !== undefined) inquiriesPendingTotal.value = res.pendingCount
}

const loadNewsPage = async () => {
  const res = await fetchCollectionPage('api::news-article.news-article', {
    page: newsPage.value,
    pageSize: newsPageSize.value,
    sort: ORDERED_SORT,
    category: newsCategoryFilter.value,
    status: newsStatusFilter.value,
    search: newsSearch.value.trim()
  })
  newsList.value = res.results
  newsTotal.value = res.total
  newsUnfilteredTotal.value = res.unfilteredTotal
}

const loadProductsPage = async () => {
  const res = await fetchCollectionPage('api::product.product', {
    page: productPage.value,
    pageSize: productPageSize.value || 500,
    sort: ORDERED_SORT,
    category: productCategoryFilter.value,
    status: productStatusFilter.value,
    search: productSearch.value.trim()
  })
  productsList.value = res.results
  productsTotal.value = res.total
  productsUnfilteredTotal.value = res.unfilteredTotal
}

const loadedTabs = reactive(new Set<string>())

const loadAdminSummary = async () => {
  const res = await $fetch<{
    inquiriesTotal: number
    inquiriesPending: number
    newsTotal: number
    productsTotal: number
    pendingUsers: number
    approvedUsers: number
    navbarConfig?: unknown
    pageThumbnails?: Record<string, string>
  }>('/api/admin/summary', { method: 'POST' })
  inquiriesUnfilteredTotal.value = res.inquiriesTotal
  inquiriesPendingTotal.value = res.inquiriesPending
  newsUnfilteredTotal.value = res.newsTotal
  productsUnfilteredTotal.value = res.productsTotal
  pendingUsersSummary.value = res.pendingUsers
  approvedUsersSummary.value = res.approvedUsers
  if (res.navbarConfig !== undefined) {
    navbarConfigState.value = mergeNavbarConfig(res.navbarConfig)
    contactDirectoryState.value = readContactDirectory(res.navbarConfig)
  }
  if (res.pageThumbnails) pageThumbnails.value = res.pageThumbnails
}

const loadTabData = async (tab: AdminTab, force = false) => {
  if (!isLoggedIn.value || currentUser.value?.role === 'pending') return
  if (!force && loadedTabs.has(tab)) return
  if (tab === 'dashboard') {
    const res = await fetchCollectionPage('api::inquiry.inquiry', { page: 1, pageSize: 5 })
    recentInquiries.value = res.results.slice(0, 5)
    loadedTabs.add('dashboard')
  } else if (tab === 'inquiries') {
    await loadInquiriesPage()
    loadedTabs.add('inquiries')
  } else if (tab === 'news') {
    await loadNewsPage()
    loadedTabs.add('news')
  } else if (tab === 'products') {
    await loadProductsPage()
    loadedTabs.add('products')
  } else if (tab === 'users') {
    await fetchAdminUsers()
    loadedTabs.add('users')
  }
}

const fetchAllCollections = async () => {
  isLoadingData.value = true
  loadedTabs.clear()
  try {
    await Promise.all([
      loadAdminSummary(),
      loadTabData(activeTab.value, true)
    ])
  } catch (err: any) {
    if (!handleSessionError(err)) showToast('โหลดข้อมูลบางส่วนไม่สำเร็จ กรุณาลองรีเฟรชอีกครั้ง')
  } finally {
    isLoadingData.value = false
  }
}

watch(activeTab, (tab) => {
  const urlPage = Math.max(1, Number(router.currentRoute.value.query.page) || 1)
  if (tab === 'inquiries' && inquiryPage.value !== urlPage) inquiryPage.value = urlPage
  else if (tab === 'news' && newsPage.value !== urlPage) newsPage.value = urlPage
  else if (tab === 'products' && productPage.value !== urlPage) productPage.value = urlPage
  void loadTabData(tab).catch(() => {})
  void translationStatusState.refresh()
})
const translationStatusState = useTranslationStatus()

const resolveImage = (media: any, fallback?: string) => {
  if (media?.url) {
    return media.url.startsWith('/api/media/') || media.url.startsWith('http') ? media.url : `${strapiUrl}${media.url}`
  }
  return fallback || '/images/news/igenco-iso29110-ceremony.jpg'
}

// =========================================================================
// 3. INQUIRIES INBOX (ข้อความติดต่อจากลูกค้า)
// =========================================================================
const initialQueryPage = (tab: AdminTab) =>
  activeTab.value === tab ? Math.max(1, Number(router.currentRoute.value.query.page) || 1) : 1

const inquiryFilter = ref('all')
const inquirySearch = ref('')
const inquiryPage = ref(initialQueryPage('inquiries'))
const inquiryPageSize = ref(20)
const selectedInquiry = ref<any>(null)
const savingInquiry = ref(false)

const statusLabels: Record<string, { label: string; color: string }> = {
  pending: { label: 'รอติดต่อกลับ', color: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30' },
  in_progress: { label: 'กำลังประสานงาน', color: 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30' },
  contacted: { label: 'ติดต่อแล้ว', color: 'bg-[#00C864]/15 text-[#00A854] dark:text-[#00FF88] border-[#00C864]/30' },
  closed: { label: 'ปิดการขาย', color: 'bg-slate-500/15 text-slate-600 dark:text-slate-400 border-slate-500/30' }
}

const inquiryStatusOf = (item: any): string =>
  Object.hasOwn(statusLabels, item?.status) ? item.status : 'pending'

const filteredInquiries = computed(() => inquiries.value)
const inquiryTotalPages = computed(() => Math.max(1, Math.ceil(inquiriesTotal.value / inquiryPageSize.value)))

let inquiryFilterTimer: ReturnType<typeof setTimeout> | null = null
watch([inquiryFilter, inquirySearch], () => {
  if (inquiryFilterTimer) clearTimeout(inquiryFilterTimer)
  inquiryFilterTimer = setTimeout(() => {
    if (inquiryPage.value !== 1) inquiryPage.value = 1
    else loadInquiriesPage().catch(() => {})
  }, 200)
})
watch([inquiryPage, inquiryPageSize], () => {
  syncListPageQuery('inquiries', inquiryPage.value)
  if (!isLoggedIn.value) return
  loadInquiriesPage().catch(() => {})
})

const pendingCount = computed(() => inquiriesPendingTotal.value)

const inquiryReplyOpen = ref(false)
const inquiryReplyBusy = ref(false)
const trashEditor = ref<{ load: () => Promise<void> } | null>(null)
// ปุ่ม "รีเฟรชข้อมูล": แสดงหน้าจอ overlay "กำลังรีเฟรช" ครอบทั้งหน้าจนโหลดเสร็จ (แสดงอย่างน้อย 0.5 วินาทีให้เห็นว่ากำลังทำงาน)
const refreshingOverlay = ref(false)
async function refreshCurrentTab() {
  if (refreshingOverlay.value) return
  refreshingOverlay.value = true
  const minimum = new Promise(resolve => setTimeout(resolve, 500))
  try {
    await Promise.allSettled([
      activeTab.value === 'activity' ? activityPage.value?.refresh() : activeTab.value === 'trash' ? trashEditor.value?.load() : fetchAllCollections(),
      notificationBell.value?.refresh(),
      minimum
    ])
  } finally {
    refreshingOverlay.value = false
  }
}
const notificationBell = ref<{ markRead: (documentId?: string) => Promise<unknown>; refresh: () => Promise<void> } | null>(null)

const openInquiryModal = (item: any, markNotification = true) => {
  inquiryReplyOpen.value = false
  selectedInquiry.value = {
    ...item,
    status: inquiryStatusOf(item),
    adminNote: item.adminNote || ''
  }
  if (markNotification) void notificationBell.value?.markRead(item.documentId)
}
provide('admin:open-inquiry', (item: Record<string, unknown>) => openInquiryModal(item, false))

function closeInquiryModal() {
  if (!inquiryReplyBusy.value && !savingInquiry.value) selectedInquiry.value = null
}

function recordInquiryReply(lastRepliedAt: string | null) {
  if (!selectedInquiry.value || !lastRepliedAt) return
  const documentId = selectedInquiry.value.documentId
  selectedInquiry.value.lastRepliedAt = lastRepliedAt
  const item = inquiries.value.find(inquiry => inquiry.documentId === documentId)
  if (item) item.lastRepliedAt = lastRepliedAt
}

const saveInquiryUpdate = async () => {
  if (!selectedInquiry.value || savingInquiry.value) return
  savingInquiry.value = true
  try {
    const docId = selectedInquiry.value.documentId || selectedInquiry.value.id
    await $fetch(`/api/admin/collection/${encodeURIComponent('api::inquiry.inquiry')}/${docId}`, {
      method: 'PUT',
      body: {
        status: selectedInquiry.value.status,
        adminNote: selectedInquiry.value.adminNote
      }
    })
    showToast('บันทึกสถานะและโน้ตติดตามงานเรียบร้อยแล้ว')
    selectedInquiry.value = null
    await loadInquiriesPage()
  } catch (err: any) {
    const reason = err?.data?.statusMessage || err?.data?.message || err?.statusMessage
    showToast(reason ? `บันทึกไม่สำเร็จ: ${reason}` : 'เกิดข้อผิดพลาดในการบันทึกข้อมูล')
  } finally {
    savingInquiry.value = false
  }
}

const deletingEntry = ref(false)
const deleteEntry = async (uid: string, item: any, refreshFn: () => Promise<void>) => {
  if (deletingEntry.value) return
  const goesToTrash = ['api::product.product', 'api::news-article.news-article'].includes(uid)
  const name = item.title || item.clientName || item.name
  if (!await confirmAdminAction({
    title: goesToTrash ? 'ย้ายลงถังขยะ' : 'ยืนยันการลบข้อมูล',
    message: goesToTrash ? `ย้าย “${name}” ลงถังขยะหรือไม่? กู้คืนได้ภายใน 30 วัน` : `ต้องการลบ “${name}” หรือไม่?`,
    confirmLabel: goesToTrash ? 'ย้ายลงถังขยะ' : 'ยืนยันการลบ',
    destructive: true
  })) return
  deletingEntry.value = true
  try {
    const docId = item.documentId || item.id
    await $fetch(`/api/admin/collection/${encodeURIComponent(uid)}/${docId}`, {
      method: 'DELETE'
    })
    showToast(goesToTrash ? 'ย้ายรายการไปถังขยะแล้ว' : 'ลบข้อมูลเรียบร้อยแล้ว')
    notifyContentChanged(uid)
    await refreshFn()
  } catch {
    showToast('ไม่สามารถลบข้อมูลได้')
  } finally {
    deletingEntry.value = false
  }
}

const visibilityChange = ref<{ kind: 'news' | 'products'; id: string | number } | null>(null)
const toggleVisibility = async (kind: 'news' | 'products', item: any) => {
  if (visibilityChange.value || reorderingUid.value) return
  const isNews = kind === 'news'
  const uid = isNews ? 'api::news-article.news-article' : 'api::product.product'
  const list = isNews ? newsList : productsList
  const label = isNews ? 'ข่าว' : 'สินค้า'
  const docId = item.documentId || item.id
  const action = item.publishedAt ? 'unpublish' : 'publish'
  const show = action === 'publish'
  if (!await confirmAdminAction({
    title: show ? 'ยืนยันการเผยแพร่' : 'ยืนยันการซ่อนจากหน้าเว็บ',
    message: (show ? 'เผยแพร่' : 'ซ่อน') + label + ' “' + (item.title || item.name) + '” ใช่หรือไม่?',
    confirmLabel: show ? 'ยืนยันการเผยแพร่' : 'ยืนยันการซ่อน'
  })) return
  visibilityChange.value = { kind, id: docId }
  try {
    const { data } = await $fetch<{ data: { publishedAt: string | null } }>(`/api/admin/collection/${encodeURIComponent(uid)}/${docId}/publish`, {
      method: 'POST',
      body: { action }
    })
    const row = list.value.find(entry => (entry.documentId || entry.id) === docId)
    if (row) row.publishedAt = data.publishedAt
    showToast(action === 'publish' ? `เผยแพร่${label}แล้ว` : `ซ่อน${label}จากเว็บแล้ว`)
    notifyContentChanged(uid)
  } catch {
    showToast('ไม่สามารถเปลี่ยนสถานะเผยแพร่ได้')
  } finally {
    visibilityChange.value = null
  }
}

// =========================================================================
// 3.1 REORDER (เลื่อนลำดับข่าว / สินค้า ขึ้น-ลง)
// =========================================================================
const reorderingUid = ref<string | null>(null)
// ส่ง Ref ตัวจริงจาก template (template จะ unwrap ref ระดับบนสุดให้อัตโนมัติ)
const reorderLists = { news: newsList, products: productsList }

const isPublishedEntry = (item: any) =>
  Boolean(item?.publishedAt) || item?.status === 'published' || item?.status === 'modified'

const getTopSortOrder = (list: any[]) =>
  list.length ? Math.min(...list.map(i => Number(i.sortOrder ?? 0))) - 1 : 0

// บันทึกลำดับใหม่ (ใช้ร่วมกันทั้งปุ่มลูกศรและการลากวาง): เรียง sortOrder ตามตำแหน่งจริงของหน้านั้นแล้วบันทึกเฉพาะรายการที่เปลี่ยน
const applyOrder = async (uid: string, listRef: Ref<any[]>, newFullList: any[]) => {
  if (visibilityChange.value) return
  const baseOffset = uid === 'api::product.product'
    ? (productPage.value - 1) * effectiveProductPageSize.value
    : (newsPage.value - 1) * newsPageSize.value
  const changed: any[] = []
  const reindexed = newFullList.map((entry, index) => {
    const targetOrder = baseOffset + index
    if (entry.sortOrder === targetOrder) return entry
    const next = { ...entry, sortOrder: targetOrder }
    changed.push(next)
    return next
  })
  if (!changed.length) return

  listRef.value = reindexed
  reorderingUid.value = uid
  try {
    // ส่งทีละ 5 รายการ เพื่อไม่ให้ยิง Strapi พร้อมกันมากเกินไป
    for (let i = 0; i < changed.length; i += 5) {
      await Promise.all(
        changed.slice(i, i + 5).map(entry =>
          $fetch(`/api/admin/collection/${encodeURIComponent(uid)}/${entry.documentId || entry.id}`, {
            method: 'PUT',
            body: { sortOrder: entry.sortOrder, _publish: isPublishedEntry(entry) }
          })
        )
      )
    }
    showToast('จัดลำดับเรียบร้อยแล้ว')
    notifyContentChanged(uid)
  } catch {
    showToast('จัดลำดับไม่สำเร็จ กรุณาลองใหม่อีกครั้ง')
    if (uid === 'api::product.product') await loadProductsPage().catch(() => {})
    else await loadNewsPage().catch(() => {})
  } finally {
    reorderingUid.value = null
  }
}

const moveItem = async (uid: string, listRef: Ref<any[]>, visibleList: any[], item: any, direction: -1 | 1) => {
  if (reorderingUid.value) return
  const visibleIndex = visibleList.findIndex(i => i.id === item.id)
  const neighbour = visibleList[visibleIndex + direction]
  if (visibleIndex < 0 || !neighbour) return

  const full = listRef.value.slice()
  const a = full.findIndex(i => i.id === item.id)
  const b = full.findIndex(i => i.id === neighbour.id)
  if (a < 0 || b < 0) return
  ;[full[a], full[b]] = [full[b], full[a]]
  await applyOrder(uid, listRef, full)
}

// ---- ลากวาง (กดค้างที่ไอคอนจับ แล้วลากไปวางตำแหน่งใหม่) ----
const draggedItem = ref<any>(null)
const dragOverId = ref<number | null>(null)

const onDragEnd = () => {
  draggedItem.value = null
  dragOverId.value = null
}

const onDrop = async (uid: string, listRef: Ref<any[]>, visibleList: any[], target: any, side: 'before' | 'after') => {
  const dragged = draggedItem.value
  onDragEnd()
  if (!dragged || dragged.id === target.id || reorderingUid.value) return

  const fromVisible = visibleList.findIndex(i => i.id === dragged.id)
  const toVisible = visibleList.findIndex(i => i.id === target.id)
  if (fromVisible < 0 || toVisible < 0) return

  // ย้ายในรายการทั้งหมด: ใช้ตำแหน่งที่แสดงบนป้ายวาง
  const full = listRef.value.filter(i => i.id !== dragged.id)
  const targetIndex = full.findIndex(i => i.id === target.id)
  if (targetIndex < 0) return
  const insertAfter = side === 'after'
  full.splice(targetIndex + Number(insertAfter), 0, dragged)
  await applyOrder(uid, listRef, full)
}

// =========================================================================
// 4. SHARED IMAGE UPLOAD HELPER
// =========================================================================
const uploadingImage = ref(false)
const imageUploadError = ref('')
const uploadSelectedImage = async (rawFile: File): Promise<{ id: number; url: string } | null> => {
  uploadingImage.value = true
  imageUploadError.value = ''
  try {
    const file = await compressImageIfNeeded(rawFile)
    if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
      imageUploadError.value = `รูปมีขนาดเกิน ${MAX_IMAGE_UPLOAD_MIB} MB กรุณาลดขนาดไฟล์แล้วลองใหม่`
      return null
    }
    const formData = new FormData()
    formData.append('files', file)
    const uploaded = await $fetch<{ id: number; url: string }[]>('/api/admin/upload', {
      method: 'POST',
      body: formData
    })
    if (uploaded?.[0]?.id && uploaded[0].url) {
      const preview = new Image()
      preview.src = uploaded[0].url
      try {
        await preview.decode()
      } catch {
        imageUploadError.value = 'เปิดรูปที่อัปโหลดไม่ได้ กรุณาลองเลือกรูป JPG, PNG, WebP หรือ GIF ใหม่'
        return null
      }
      showToast('อัปโหลดรูปภาพลงฐานข้อมูลสำเร็จ')
      return uploaded[0]
    }
    imageUploadError.value = 'ระบบไม่ได้รับข้อมูลรูปภาพ กรุณาลองใหม่'
  } catch (err: any) {
    imageUploadError.value = err?.data?.statusMessage || 'อัปโหลดรูปภาพไม่สำเร็จ กรุณาลองใหม่'
  } finally {
    uploadingImage.value = false
  }
  return null
}

// =========================================================================
// 5. NEWS EDITOR MODAL & LIST FILTERS
// =========================================================================
const newsSearch = ref('')
const newsCategoryFilter = ref('ทั้งหมด')
const newsStatusFilter = ref<'all' | 'published' | 'draft'>('all')
const newsPage = ref(initialQueryPage('news'))
const newsPageSize = ref(10)
const newsCategories = ['ทั้งหมด', 'ข่าวประชาสัมพันธ์', 'Enterprise Software', 'Service Development', 'กิจกรรมองค์กร']

const filteredNewsList = computed(() => newsList.value)

const newsTotalPages = computed(() => Math.max(1, Math.ceil(newsTotal.value / newsPageSize.value)))

const paginatedNewsList = computed(() => newsList.value)

let newsFilterTimer: ReturnType<typeof setTimeout> | null = null
watch([newsSearch, newsCategoryFilter, newsStatusFilter], () => {
  if (newsFilterTimer) clearTimeout(newsFilterTimer)
  newsFilterTimer = setTimeout(() => {
    if (newsPage.value !== 1) newsPage.value = 1
    else if (isLoggedIn.value) loadNewsPage().catch(() => {})
  }, 200)
})
watch([newsPage, newsPageSize], () => {
  syncListPageQuery('news', newsPage.value)
  if (!isLoggedIn.value) return
  loadNewsPage().catch(() => {})
})

const newsModalOpen = ref(false)
const newsLanguage = ref<'th' | 'en' | 'zh'>('th')
const newsTranslations = ref<ContentTranslation[]>([])
const newsTranslationsOriginal = ref('[]')
const newsTranslationsDirty = () => JSON.stringify(newsTranslations.value) !== newsTranslationsOriginal.value
const savingNews = ref(false)
// ---- ฟอร์มเนื้อหาหน้ารายละเอียดข่าว (เก็บใน Strapi ฟิลด์ `detail`) เรียงตามลำดับบล็อกในหน้า /news/[id] ----
const detailInputCls = 'w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-black/50 border border-current/15 text-sm'

const moveInList = (list: any[], index: number, direction: -1 | 1) => {
  const target = index + direction
  if (target < 0 || target >= list.length) return
  ;[list[index], list[target]] = [list[target], list[index]]
}
const detailImageSrc = (url: string) => resolveNewsImage(url, strapiUrl)

const previewNews = ref(false)
const newsStep = ref<'main' | 'detail'>('main')
// หน้าแก้ข่าวแบบสารบัญ: ส่วนที่กำลังแก้ (cover / info / seo หรือ id ของบล็อกเนื้อหา)
const newsSection = ref('cover')
// ตัวอย่างหน้าจริงด้านขวา (จอ lg ขึ้นไป) เปิดไว้เป็นค่าเริ่มต้น กด "ซ่อน" ได้ จำค่าไว้ในเบราว์เซอร์
const newsPreviewDock = ref(true)
const productPreviewDock = ref(true)
onMounted(() => {
  newsPreviewDock.value = localStorage.getItem('admin:news-preview') !== 'hidden'
  productPreviewDock.value = localStorage.getItem('admin:product-preview') !== 'hidden'
})
function openEditorPreview(id: string) {
  const isNews = id === 'news-editor-preview'
  if (window.innerWidth >= 1024) {
    if (isNews) newsPreviewDock.value = true
    else productPreviewDock.value = true
    localStorage.setItem(isNews ? 'admin:news-preview' : 'admin:product-preview', 'shown')
  } else if (isNews) showMobileNewsPreview.value = true
  else showProductPreview.value = true
}
function closeEditorPreview(id: string) {
  const isNews = id === 'news-editor-preview'
  if (window.innerWidth >= 1024) {
    if (isNews) newsPreviewDock.value = false
    else productPreviewDock.value = false
    localStorage.setItem(isNews ? 'admin:news-preview' : 'admin:product-preview', 'hidden')
  } else if (isNews) showMobileNewsPreview.value = false
  else showProductPreview.value = false
}
watch(newsSection, id => {
  newsStep.value = ['cover', 'info', 'seo'].includes(id) ? 'main' : 'detail'
  previewNews.value = false
})
const newsPreviewField = ref<'title' | 'excerpt' | null>(null)
const showMobileNewsPreview = ref(false)
watch([newsStep, newsLanguage], () => { newsPreviewField.value = null })
watch(newsModalOpen, () => {
  newsPreviewField.value = null
  showMobileNewsPreview.value = false
})
const newsCoverError = ref('')
const newsSaveError = ref('')
const newsEditorBody = ref<HTMLElement | null>(null)
const { newsList: originalNews } = useNews()
const newsMediaBusy = ref(false)
const newsBlockEditor = ref<{ select: (id: string) => void } | null>(null)
const productBlockEditor = ref<{ select: (id: string) => void } | null>(null)
const newsForm = ref<any>({
  documentId: null,
  title: '',
  category: 'ข่าวประชาสัมพันธ์',
  dateText: '',
  readTime: '3 นาทีในการอ่าน',
  excerpt: '',
  content: '',
  coverImageId: null as number | null,
  previewUrl: '',
  fallbackImageUrl: ''
})

const pendingNewsCover = ref<File | null>(null)

const openNewsModal = (item?: any) => {
  pendingNewsCover.value = null
  newsLanguage.value = 'th'
  newsTranslations.value = readContentTranslations(item?.translations)
  newsTranslationsOriginal.value = JSON.stringify(newsTranslations.value)
  imageUploadError.value = ''
  previewNews.value = false
  newsStep.value = 'main'
  newsSection.value = 'cover'
  newsCoverError.value = ''
  newsSaveError.value = ''
  newsMediaBusy.value = false
  if (item) {
    const source = { ...item, ...newsEditorFields(item), date: item.dateText }
    const original = originalNews.find(news => matchesStaticNews(news, source))
    newsForm.value = {
      documentId: item.documentId || item.id,
      slug: source.slug || '',
      legacyId: source.legacyId || original?.id,
      seoTitle: source.seoTitle || '',
      seoDescription: source.seoDescription || '',
      blocks: JSON.parse(JSON.stringify(articleBlocks(mergeStrapiNews(source, original, 0, undefined, true)))),
      originalDetail: { ...(item.detail || {}) },
      authorName: item.detail?.author?.name || '',
      title: item.title || '',
      category: item.category || 'ข่าวประชาสัมพันธ์',
      dateText: item.dateText || '',
      readTime: item.readTime || '',
      excerpt: item.excerpt || '',
      content: item.content || '',
      coverGallery: Array.isArray(item.detail?.coverGallery) ? [...item.detail.coverGallery] : [],
      coverImageId: item.coverImage?.id || null,
      previewUrl: item.coverImage?.url ? resolveImage(item.coverImage) : item.fallbackImageUrl || '',
      fallbackImageUrl: item.fallbackImageUrl || ''
    }
  } else {
    const todayThai = new Date().toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' })
    newsForm.value = {
      documentId: null,
      slug: '',
      seoTitle: '',
      seoDescription: '',
      legacyId: undefined,
      blocks: [
        blankBlock('gallery', { media: [] }),
        blankBlock('paragraph', { text: '' })
      ],
      originalDetail: {},
      authorName: '',
      title: '',
      category: 'ข่าวประชาสัมพันธ์',
      dateText: todayThai,
      readTime: '',
      excerpt: '',
      content: '',
      coverGallery: [],
      coverImageId: null,
      previewUrl: '',
      fallbackImageUrl: ''
    }
  }
  newsModalOpen.value = true
  resetNewsHistory()
}

function newsDetailPayload() {
  const form = newsForm.value
  return {
    ...form.originalDetail,
    detailHeading: (form.originalDetail?.detailHeading || '').trim(),
    coverGallery: form.coverGallery,
    newsEditor: {
      legacyId: form.legacyId,
      slug: form.slug.trim().toLowerCase() || null,
      seoTitle: form.seoTitle.trim(),
      seoDescription: form.seoDescription.trim(),
      blocks: form.blocks
    },
    author: { ...form.originalDetail?.author, name: form.authorName.trim() }
  }
}

const newsExcerpt = computed(() => {
  const firstParagraph = Array.isArray(newsForm.value.blocks)
    ? newsForm.value.blocks.find((b: any) => b.type === 'paragraph' && b.data?.text?.trim())?.data?.text?.trim()
    : ''
  return newsForm.value.excerpt.trim()
    || newsForm.value.originalDetail?.subtitle?.trim()
    || (firstParagraph ? firstParagraph.slice(0, 220) : '')
    || newsForm.value.title.trim()
})
// หน้าแปลภาษาแสดงทุกช่องในหน้าเดียว (การ์ดข่าว + เนื้อหาฉบับเต็ม)
const newsTranslationSource = computed(() => ({
  title: newsForm.value.title, excerpt: newsExcerpt.value,
  detail: newsDetailPayload(), content: newsForm.value.content
}))
const newsOutlineTop = computed(() => [
  {
    id: 'cover', icon: 'card' as const, label: 'การ์ดข่าว (รูปปก ชื่อ คำโปรย)',
    warn: !newsForm.value.title?.trim() ? 'ยังไม่ได้ใส่หัวข้อข่าว'
      : !(newsForm.value.previewUrl || newsForm.value.fallbackImageUrl) ? 'ยังไม่มีรูปปก'
        : !newsForm.value.excerpt?.trim() ? 'ยังไม่ได้ใส่เนื้อหาย่อ' : ''
  },
  { id: 'info', icon: 'info' as const, label: 'หมวดหมู่ วันที่ ผู้เขียน', warn: !newsForm.value.dateText?.trim() ? 'ยังไม่ได้ใส่วันที่' : '' }
])
const newsOutlineBottom = [{ id: 'seo', icon: 'seo' as const, label: 'ลิงก์และ Google (SEO)' }]
const newsTranslationPreview = computed(() => translatedContent({
  title: newsForm.value.title, excerpt: newsExcerpt.value, blocks: newsForm.value.blocks,
  detailHeading: newsForm.value.originalDetail.detailHeading || ''
}, newsTranslations.value, newsLanguage.value))

const previewArticle = computed(() => {
  const form = newsForm.value
  const detail = newsDetailPayload()
  const original = originalNews.find(item => item.id === form.legacyId)
  return mergeStrapiNews({
    title: form.title, documentId: form.documentId, slug: form.slug, category: form.category,
    date: form.dateText, readTime: form.readTime, excerpt: form.excerpt, image: form.previewUrl || form.fallbackImageUrl,
    detail, blocks: form.blocks
  }, original, 0, strapiUrl, true)
})

// ตัวอย่างหน้าข่าวตามภาษาที่กำลังแก้ (หัวข้อ/เนื้อหาย่อ/ชื่อบนหน้ารายละเอียด)
const previewArticleLocalized = computed(() => ({
  ...previewArticle.value,
  title: newsTranslationPreview.value.title || previewArticle.value.title,
  summary: newsTranslationPreview.value.excerpt || previewArticle.value.summary,
  detailHeading: newsTranslationPreview.value.detailHeading || previewArticle.value.detailHeading
}))

function changeNewsStep(step: 'main' | 'detail') {
  if (newsMediaBusy.value) return
  if (step === 'main') newsSection.value = 'cover'
  newsStep.value = step
  previewNews.value = false
  newsEditorBody.value?.scrollTo({ top: 0 })
}

async function addNewsCoverPhotos(event: Event) {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files || [])
  input.value = ''
  if (!files.length || newsMediaBusy.value) return
  const gallery = newsForm.value.coverGallery as string[]
  newsCoverError.value = ''
  newsMediaBusy.value = true
  try {
    const failed = await uploadNewsPhotos(files, photo => gallery.push(photo.url))
    if (failed) newsCoverError.value = 'บางรูปยังไม่ได้เพิ่ม ตรวจสอบชนิดและขนาดไฟล์'
  } finally {
    newsMediaBusy.value = false
  }
}

const onNewsImageSelect = (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file || uploadingImage.value) return
  imageUploadError.value = ''
  pendingNewsCover.value = file
}

const productFrameOpen = ref(false)
const newsFrameOpen = ref(false)
const onProductFrameSave = async (url: string) => {
  if (pendingProductImage.value) await confirmPendingImage('product', url)
  else setProductImageFrame(url)
  if (!pendingProductImage.value) productFrameOpen.value = false
}
const onNewsFrameSave = async (url: string) => {
  if (pendingNewsCover.value) await confirmPendingImage('news', url)
  else setNewsImageFrame(url)
  if (!pendingNewsCover.value) newsFrameOpen.value = false
}

const confirmPendingImage = async (kind: 'product' | 'news', draftUrl: string) => {
  const file = kind === 'product' ? pendingProductImage.value : pendingNewsCover.value
  if (!file || uploadingImage.value) return
  const frame = splitImageFrame(draftUrl).frame
  const uploaded = await uploadSelectedImage(file)
  if (!uploaded) return
  const url = joinImageFrame(uploaded.url, frame)
  // จำรูปเดิมไว้ เผื่อใส่รูปผิดจะกดกลับได้ (ก่อนบันทึก)
  const form = kind === 'product' ? productForm.value : newsForm.value
  if (!form.previousImage) {
    form.previousImage = kind === 'product'
      ? { url: form.previewUrl, id: form.imageId, dirty: !!form.imageFrameDirty }
      : { url: form.previewUrl, id: form.coverImageId, dirty: !!form.imageFrameDirty }
  }
  if (kind === 'product') {
    productForm.value.imageId = uploaded.id
    productForm.value.previewUrl = url
    productForm.value.imageFrameDirty = true
    pendingProductImage.value = null
  } else {
    newsForm.value.coverImageId = uploaded.id
    newsForm.value.previewUrl = url
    newsForm.value.imageFrameDirty = true
    pendingNewsCover.value = null
  }
}

const restorePreviousImage = (kind: 'product' | 'news') => {
  const form = kind === 'product' ? productForm.value : newsForm.value
  const previous = form.previousImage
  if (!previous) return
  form.previewUrl = previous.url
  if (kind === 'product') form.imageId = previous.id
  else form.coverImageId = previous.id
  form.imageFrameDirty = previous.dirty
  form.previousImage = null
}

const applyNewsCover = async (file: File) => {
  if (uploadingImage.value) return
  const uploaded = await uploadSelectedImage(file)
  if (uploaded) {
    newsForm.value.coverImageId = uploaded.id
    newsForm.value.previewUrl = uploaded.url
    newsForm.value.imageFrameDirty = false
    pendingNewsCover.value = null
  }
}

const onNewsCoverPreviewError = (event: Event) => {
  const image = event.currentTarget as HTMLImageElement
  if (image.getAttribute('src') !== newsForm.value.previewUrl || !newsForm.value.coverImageId) return
  imageUploadError.value = 'เปิดรูปปกที่อัปโหลดไม่ได้ กรุณาเลือกรูปใหม่'
}

type ContentSaveResult = { data?: { documentId: string }; documentId?: string }

const saveNews = async (publish: boolean) => {
  if (newsMediaBusy.value || savingNews.value || uploadingImage.value) return
  newsSaveError.value = ''
  if (pendingNewsCover.value) {
    changeNewsStep('main')
    newsSaveError.value = 'กรุณาเลือกใช้รูปที่จัดกรอบหรือยกเลิกก่อนบันทึกข่าว'
    return
  }
  if (imageUploadError.value) {
    changeNewsStep('main')
    newsSaveError.value = 'กรุณาเลือกรูปปกใหม่ให้แสดงในตัวอย่างก่อนบันทึกข่าว'
    return
  }
  if (!newsForm.value.title.trim()) {
    changeNewsStep('main')
    newsEditorBody.value?.scrollTo({ top: 0, behavior: 'smooth' })
    newsSaveError.value = 'กรุณากรอกชื่อบนการ์ดข่าว'
    showToast(newsSaveError.value)
    return
  }
  if (!await confirmAdminAction({
    title: publish ? 'ยืนยันการเผยแพร่ข่าว' : 'ยืนยันการบันทึกฉบับร่าง',
    message: publish ? 'เผยแพร่ข่าว “' + newsForm.value.title.trim() + '” ให้ผู้ชมเห็นบนหน้าเว็บใช่หรือไม่?'
      : 'บันทึกข่าว “' + newsForm.value.title.trim() + '” เป็นฉบับร่างใช่หรือไม่? หากข่าวเผยแพร่อยู่ ข่าวจะถูกซ่อนจากหน้าเว็บ',
    confirmLabel: publish ? 'ยืนยันการเผยแพร่' : 'ยืนยันบันทึกฉบับร่าง'
  })) return
  const resolvedExcerpt = newsExcerpt.value
  savingNews.value = true
  try {
    const uid = encodeURIComponent('api::news-article.news-article')
    const payload: Record<string, any> = {
      title: newsForm.value.title.trim(),
      category: newsForm.value.category,
      dateText: newsForm.value.dateText || 'วันนี้',
      readTime: newsForm.value.readTime || null,
      excerpt: resolvedExcerpt,
      translations: newsTranslations.value,
      fallbackImageUrl: newsForm.value.fallbackImageUrl || null,
      _publish: false
    }
    const detail = newsDetailPayload()
    payload.detail = detail
    if (newsForm.value.coverImageId || newsForm.value.imageFrameDirty) {
      payload.coverImage = { url: newsForm.value.previewUrl }
    }

    let saved: ContentSaveResult
    if (newsForm.value.documentId) {
      saved = await $fetch<ContentSaveResult>(`/api/admin/collection/${uid}/${newsForm.value.documentId}`, { method: 'PUT', body: payload })
    } else {
      payload.sortOrder = getTopSortOrder(newsList.value)
      saved = await $fetch<ContentSaveResult>(`/api/admin/collection/${uid}`, { method: 'POST', body: payload })
      newsForm.value.documentId = saved.data?.documentId || saved.documentId

    }
    if (publish) {
      if (!newsForm.value.documentId) throw new Error('Missing news document ID')
      try {
        await $fetch(`/api/admin/collection/${uid}/${newsForm.value.documentId}/publish`, { method: 'POST', body: { action: 'publish' } })
      } catch {
        await loadNewsPage().catch(() => {})
        newsSaveError.value = 'บันทึกร่างแล้ว แต่เผยแพร่ไม่สำเร็จ กรุณาลองอีกครั้ง'
        showToast(newsSaveError.value)
        return
      }
    }
    showToast(publish ? 'บันทึกและเผยแพร่ข่าวขึ้นหน้าเว็บเรียบร้อยแล้ว!' : 'บันทึกฉบับร่างเรียบร้อยแล้ว')
    notifyContentChanged('api::news-article.news-article')
    closeEditor('news')
    await loadNewsPage()
  } catch (cause: any) {
    const status = cause?.statusCode || cause?.data?.statusCode || cause?.response?.status
    const msg = cause?.data?.statusMessage || cause?.message || 'เกิดข้อผิดพลาดในการบันทึกข่าว'
    if (status === 401 || /credentials|unauthorized/i.test(msg)) {
      newsSaveError.value = 'เซสชันผู้ดูแลระบบหมดอายุ กรุณากด "ออกจากระบบ" แล้วเข้าสู่ระบบใหม่อีกครั้ง'
    } else {
      newsSaveError.value = msg
    }
    showToast(newsSaveError.value)
  } finally {
    savingNews.value = false
  }
}

// =========================================================================
// 6. PRODUCT EDITOR MODAL & LIST FILTERS
// =========================================================================
const productSearch = ref('')
const productCategoryFilter = ref('ทั้งหมด')
const productStatusFilter = ref<'all' | 'published' | 'draft'>('all')
const productPage = ref(initialQueryPage('products'))
const productPageSize = ref(20)
const productCategories = ['ทั้งหมด', 'Enterprise Software', 'Service Development', 'E-Commerce']

const filteredProductsList = computed(() => productsList.value)

const effectiveProductPageSize = computed(() => productPageSize.value || Math.max(1, productsTotal.value))
const productTotalPages = computed(() => Math.max(1, Math.ceil(productsTotal.value / effectiveProductPageSize.value)))

const paginatedProductsList = computed(() => productsList.value)

let reorderPointer: { id: number; x: number; y: number; list: 'news' | 'products' | 'contact' } | null = null
const dropSide = ref<'before' | 'after' | null>(null)
const dragOverContactHref = ref('')

const updateDropTarget = () => {
  if (!reorderPointer) return

  const { x, y, list } = reorderPointer
  const row = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-reorder-row]')
  const rawKey = row?.dataset.reorderRow || ''
  if (!row || !rawKey) {
    dragOverId.value = null
    dragOverContactHref.value = ''
    dropSide.value = null
    return
  }

  if (list === 'contact') {
    if (rawKey === draggedContactHref.value) {
      dragOverContactHref.value = ''
      dropSide.value = null
      return
    }
    const bounds = row.getBoundingClientRect()
    const order = contactPages.value.map(p => p.href)
    const fromIdx = order.indexOf(draggedContactHref.value)
    const toIdx = order.indexOf(rawKey)
    dragOverContactHref.value = rawKey
    if (fromIdx >= 0 && toIdx === fromIdx + 1) dropSide.value = 'after'
    else if (fromIdx >= 0 && toIdx === fromIdx - 1) dropSide.value = 'before'
    else dropSide.value = y < bounds.top + bounds.height / 2 ? 'before' : 'after'
    return
  }

  const targetId = Number(rawKey)
  if (!targetId || targetId === draggedItem.value?.id) {
    dragOverId.value = null
    dropSide.value = null
    return
  }

  const bounds = row.getBoundingClientRect()
  const visible = list === 'news' ? paginatedNewsList.value : paginatedProductsList.value
  const fromIdx = visible.findIndex(i => i.id === draggedItem.value?.id)
  const toIdx = visible.findIndex(i => i.id === targetId)
  dragOverId.value = targetId
  if (fromIdx >= 0 && toIdx === fromIdx + 1) dropSide.value = 'after'
  else if (fromIdx >= 0 && toIdx === fromIdx - 1) dropSide.value = 'before'
  else dropSide.value = y < bounds.top + bounds.height / 2 ? 'before' : 'after'
}

const stopPointerDrag = () => {
  if (!reorderPointer) return
  window.removeEventListener('pointermove', movePointer)
  window.removeEventListener('pointerup', finishPointerDrag)
  window.removeEventListener('pointercancel', cancelPointerDrag)
  window.removeEventListener('scroll', updateDropTarget)
  window.removeEventListener('blur', cancelPointerDrag)
  reorderPointer = null
  dropSide.value = null
}

const cancelPointerDrag = () => {
  if (!reorderPointer) return
  stopPointerDrag()
  draggedContactHref.value = ''
  dragOverContactHref.value = ''
  onDragEnd()
}

const startPointerDrag = (event: PointerEvent, item: any, list: 'news' | 'products' | 'contact') => {
  if (!event.isPrimary || event.button !== 0 || reorderPointer) return
  if (list === 'contact' ? contactPending.value : reorderingUid.value) return

  event.preventDefault()
  reorderPointer = { id: event.pointerId, x: event.clientX, y: event.clientY, list }
  if (list === 'contact') {
    draggedContactHref.value = item.href
  } else {
    draggedItem.value = item
  }
  window.addEventListener('pointermove', movePointer)
  window.addEventListener('pointerup', finishPointerDrag)
  window.addEventListener('pointercancel', cancelPointerDrag)
  window.addEventListener('scroll', updateDropTarget, { passive: true })
  window.addEventListener('blur', cancelPointerDrag)
}

const movePointer = (event: PointerEvent) => {
  if (reorderPointer?.id !== event.pointerId) return
  reorderPointer.x = event.clientX
  reorderPointer.y = event.clientY
  updateDropTarget()
}

const finishPointerDrag = (event: PointerEvent) => {
  if (reorderPointer?.id !== event.pointerId) return
  movePointer(event)
  const { list } = reorderPointer
  const side = dropSide.value

  if (list === 'contact') {
    const fromHref = draggedContactHref.value
    const targetHref = dragOverContactHref.value
    stopPointerDrag()
    draggedContactHref.value = ''
    dragOverContactHref.value = ''
    if (fromHref && targetHref && side) return reorderContactPage(fromHref, targetHref, side)
    return
  }

  const visible = list === 'news' ? paginatedNewsList.value : paginatedProductsList.value
  const uid = list === 'news' ? 'api::news-article.news-article' : 'api::product.product'
  const target = visible.find(item => item.id === dragOverId.value)
  stopPointerDrag()
  if (target && side) return onDrop(uid, reorderLists[list], visible, target, side)
  onDragEnd()
}

onBeforeUnmount(cancelPointerDrag)

let productFilterTimer: ReturnType<typeof setTimeout> | null = null
watch([productSearch, productCategoryFilter, productStatusFilter], () => {
  if (productFilterTimer) clearTimeout(productFilterTimer)
  productFilterTimer = setTimeout(() => {
    if (productPage.value !== 1) productPage.value = 1
    else if (isLoggedIn.value) loadProductsPage().catch(() => {})
  }, 200)
})
watch(productPageSize, () => {
  if (!isLoggedIn.value) return
  if (productPage.value !== 1) productPage.value = 1
  else loadProductsPage().catch(() => {})
})
watch(productPage, () => {
  syncListPageQuery('products', productPage.value)
  if (!isLoggedIn.value) return
  loadProductsPage().catch(() => {})
})

const productModalOpen = ref(false)
const productLanguage = ref<'th' | 'en' | 'zh'>('th')
const productTranslations = ref<ContentTranslation[]>([])
const productTranslationsOriginal = ref('[]')
const productTranslationsDirty = () => JSON.stringify(productTranslations.value) !== productTranslationsOriginal.value
const savingProduct = ref(false)
// หน้าต่างแก้ไขสินค้า 2 ส่วน: 1) การ์ดแคตตาล็อก 2) หน้ารายละเอียดสินค้า (เหมือนตัวแก้ข่าว)
const productStep = ref<'main' | 'detail'>('main')
// ส่วนที่กำลังแก้ในสารบัญหรือบล็อกเนื้อหา
const productSection = ref('image')
const showProductPreview = ref(false)
watch(productSection, id => {
  productStep.value = ['image', 'card', 'popup', 'seo'].includes(id) ? 'main' : 'detail'
  previewProductPage.value = false
})
const productMediaBusy = ref(false)
const productSaveError = ref('')
const previewProductPage = ref(false)
const productEditorBody = ref<HTMLElement | null>(null)
const blankProductForm = () => ({
  documentId: null as string | null,
  visibleOnSite: false,
  name: '',
  slug: '',
  category: 'Enterprise Software',
  badge: 'ENTERPRISE GRADE',
  shortDesc: '',
  fullDetails: '',
  featuresText: '',
  detailRoute: '',
  seoTitle: '',
  seoDescription: '',
  blocks: [] as ProductSection[],
  imageId: null as number | null,
  previewUrl: '',
  fallbackImageUrl: '/images/products/software-ondemand.svg'
})
const productForm = ref<any>(blankProductForm())
// ชื่อสินค้าเก็บเป็นข้อความเดียวรูปแบบเดิม "ชื่อ (คำอธิบายใต้ชื่อ)" หน้าจอแยกเป็น 2 ช่องให้กรอกง่าย
const productNameParts = computed(() => {
  const name = String(productForm.value.name ?? '')
  if (name.includes('[[r|')) return null
  const m = name.match(/^([^(（]*?)\s*[(（]([^)）]*)[)）]?\s*$/)
  return m ? { main: m[1] ?? '', sub: m[2] ?? '' } : { main: name, sub: '' }
})
const joinProductName = (main: string, sub: string) => (sub.trim() ? `${main.trim()} (${sub.trim()})` : main)
const productNameMain = computed({
  get: () => productNameParts.value?.main ?? '',
  set: (v: string) => { productForm.value.name = joinProductName(v, productNameParts.value?.sub ?? '') }
})
const productNameSub = computed({
  get: () => productNameParts.value?.sub ?? '',
  set: (v: string) => { productForm.value.name = joinProductName(productNameParts.value?.main ?? '', v) }
})
function productCardFormatField(field: 'title' | 'description', key: 'cardTitleFormat' | 'cardDescriptionFormat') {
  return computed({
    get: () => productCardFormatting(productForm.value.blocks)[field],
    set: (value: ParagraphFormat | undefined) => {
      const sections = productForm.value.blocks as ProductSection[]
      const hero = sections.find(section => section.type === 'hero' && section.visible)
      if (hero) {
        hero.data[key] = value
      } else {
        const section = blankProductSection('hero')
        section.data[key] = value
        sections.unshift(section)
      }
    }
  })
}
const productCardTitleFormat = productCardFormatField('title', 'cardTitleFormat')
const productCardDescriptionFormat = productCardFormatField('description', 'cardDescriptionFormat')
const productDetailCover = computed(() =>
  (productForm.value.blocks as ProductSection[]).find(section => section.type === 'hero' && section.visible)?.data.coverImage || ''
)

const pendingProductDetailCover = ref<File | null>(null)

function selectProductDetailCover(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file || uploadingImage.value || savingProduct.value || loadingProductImage.value) return
  imageUploadError.value = ''
  pendingProductDetailCover.value = file
}

const productDetailFrameOpen = ref(false)
const pendingProductDetailCoverUrl = ref('')
watch(pendingProductDetailCover, file => { pendingProductDetailCoverUrl.value = startPendingPreview(file, pendingProductDetailCoverUrl.value) })
const heroSection = () => {
  const sections = productForm.value.blocks as ProductSection[]
  let hero = sections.find(section => section.type === 'hero' && section.visible)
  if (!hero) {
    hero = blankProductSection('hero')
    sections.unshift(hero)
  }
  return hero
}
async function onProductDetailFrameSave(draftUrl: string) {
  const frame = splitImageFrame(draftUrl).frame
  if (pendingProductDetailCover.value) {
    if (uploadingImage.value || savingProduct.value) return
    const form = productForm.value
    const uploaded = await uploadSelectedImage(pendingProductDetailCover.value)
    if (!uploaded || productForm.value !== form) return
    heroSection().data.coverImage = joinImageFrame(uploaded.url, frame, 'contain')
    pendingProductDetailCover.value = null
  } else {
    heroSection().data.coverImage = draftUrl
  }
  productDetailFrameOpen.value = false
}

async function applyProductDetailCover(file: File) {
  if (uploadingImage.value || savingProduct.value) return
  const form = productForm.value
  const uploaded = await uploadSelectedImage(file)
  if (!uploaded || productForm.value !== form) return

  const sections = form.blocks as ProductSection[]
  let hero = sections.find(section => section.type === 'hero' && section.visible)
  if (!hero) {
    hero = blankProductSection('hero')
    sections.unshift(hero)
  }
  hero.data.coverImage = uploaded.url
  pendingProductDetailCover.value = null
}

function removeProductDetailCover() {
  const hero = (productForm.value.blocks as ProductSection[]).find(section => section.type === 'hero' && section.visible)
  if (hero) delete hero.data.coverImage
  imageUploadError.value = ''
}

const pendingProductImage = ref<File | null>(null)
// รูปที่เพิ่งเลือก ยังไม่อัปโหลด: แสดงในกรอบให้จัดตำแหน่งก่อน แล้วค่อยกด "ใช้รูปนี้"
const pendingProductImageUrl = ref('')
const pendingNewsCoverUrl = ref('')
const startPendingPreview = (file: File | null, previous: string) => {
  if (previous) URL.revokeObjectURL(splitImageFrame(previous).src)
  return file ? joinImageFrame(URL.createObjectURL(file), { x: 50, y: 50, zoom: 1, fit: 'contain' }) : ''
}
watch(pendingProductImage, file => { pendingProductImageUrl.value = startPendingPreview(file, pendingProductImageUrl.value) })
watch(pendingNewsCover, file => { pendingNewsCoverUrl.value = startPendingPreview(file, pendingNewsCoverUrl.value) })
const loadingProductImage = ref(false)

const openProductModal = (item?: any) => {
  pendingProductImage.value = null
  pendingProductDetailCover.value = null
  productLanguage.value = 'th'
  productTranslations.value = readContentTranslations(item?.translations)
  productTranslationsOriginal.value = JSON.stringify(productTranslations.value)
  imageUploadError.value = ''
  productStep.value = 'main'
  productSection.value = 'image'
  showProductPreview.value = false
  productSaveError.value = ''
  productMediaBusy.value = false
  previewProductPage.value = false
  productForm.value = item
    ? {
        documentId: item.documentId || item.id,
        visibleOnSite: Boolean(item.publishedAt),
        name: item.name || '',
        slug: item.slug || '',
        category: item.category || 'Enterprise Software',
        badge: item.badge || 'ENTERPRISE GRADE',
        shortDesc: item.shortDesc || '',
        fullDetails: item.fullDetails || '',
        featuresText: Array.isArray(item.features) ? item.features.join('\n') : '',
        detailRoute: item.detailRoute || '',
        seoTitle: item.seoTitle || '',
        seoDescription: item.seoDescription || '',
        blocks: normalizeProductSections(JSON.parse(JSON.stringify(item.blocks ?? []))),
        imageId: item.image?.id || null,
        previewUrl: resolveImage(item.image, item.fallbackImageUrl),
        fallbackImageUrl: item.fallbackImageUrl || ''
      }
    : blankProductForm()
  productModalOpen.value = true
  resetProductHistory()
}

function changeProductStep(step: 'main' | 'detail') {
  if (productMediaBusy.value) return
  if (step === 'main') productSection.value = 'image'
  productStep.value = step
  previewProductPage.value = false
  productEditorBody.value?.scrollTo({ top: 0 })
}

const closeProductModal = () => requestCloseEditor('product')

// ข้อมูลสำหรับหน้าตัวอย่าง (รูปแบบเดียวกับที่หน้าเว็บได้รับจาก Strapi) ใช้ข้อความตามภาษาที่กำลังแก้
const previewProduct = computed(() => {
  const form = productForm.value
  const text = productTranslationPreview.value
  return {
    id: 0,
    documentId: form.documentId || undefined,
    name: text.name || form.name || 'ชื่อสินค้า',
    slug: form.slug || productSlugFromName(form.name),
    category: form.category,
    badge: form.badge,
    shortDesc: text.shortDesc,
    fullDetails: form.fullDetails,
    features: text.features,
    image: form.previewUrl || form.fallbackImageUrl || '',
    detailRoute: form.detailRoute,
    blocks: text.blocks
  }
})

const productFeatures = computed(() => productForm.value.featuresText.split('\n').map(text => text.trim()).filter(Boolean))
// หน้าแปลภาษาแสดงทุกช่องในหน้าเดียว (การ์ด + หน้ารายละเอียด)
const productTranslationSource = computed(() => ({
  name: productForm.value.name, shortDesc: productForm.value.shortDesc,
  features: productFeatures.value,
  blocks: productForm.value.blocks
}))
const productOutlineTop = computed(() => [
  { id: 'image', icon: 'card' as const, label: 'รูปภาพสินค้า', warn: productForm.value.previewUrl || productForm.value.fallbackImageUrl ? '' : 'ยังไม่มีรูปสินค้า' },
  { id: 'card', icon: 'title' as const, label: 'ชื่อ หมวดหมู่ คำอธิบายย่อ', warn: !productForm.value.name?.trim() ? 'ยังไม่ได้ใส่ชื่อสินค้า' : !productForm.value.shortDesc?.trim() ? 'ยังไม่ได้ใส่คำอธิบายย่อ' : '' },
  { id: 'popup', icon: 'info' as const, label: 'จุดเด่น' }
])
const productOutlineBottom = [{ id: 'seo', icon: 'seo' as const, label: 'ลิงก์และ Google (SEO)' }]
const productTranslationPreview = computed(() => translatedContent({
  name: productForm.value.name, shortDesc: productForm.value.shortDesc,
  blocks: productForm.value.blocks, features: productFeatures.value
}, productTranslations.value, productLanguage.value))

const onProductImageSelect = (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file || uploadingImage.value || loadingProductImage.value) return
  imageUploadError.value = ''
  pendingProductImage.value = file
}

// ค่าตำแหน่งรูปเก็บต่อท้ายลิงก์รูป จึงต้องส่งลิงก์ทั้งหมดตอนบันทึกเมื่อมีการจัดตำแหน่ง
const setProductImageFrame = (url: string) => { productForm.value.previewUrl = url; productForm.value.imageFrameDirty = true }
const setNewsImageFrame = (url: string) => { newsForm.value.previewUrl = url; newsForm.value.imageFrameDirty = true }

const editCurrentProductImage = async (detailCover = false) => {
  const form = productForm.value
  const url = detailCover ? productDetailCover.value : form.previewUrl
  if (!url || uploadingImage.value || loadingProductImage.value) return
  loadingProductImage.value = true
  imageUploadError.value = ''
  try {
    const response = await fetch(url)
    if (!response.ok) throw new Error()
    const blob = await response.blob()
    if (!blob.type.startsWith('image/')) throw new Error()
    if (productModalOpen.value && form === productForm.value) {
      const filename = new URL(url, window.location.origin).pathname.split('/').pop() || 'product-image'
      const target = detailCover ? pendingProductDetailCover : pendingProductImage
      target.value = new File([blob], filename, { type: blob.type })
    }
  } catch {
    if (productModalOpen.value && form === productForm.value) {
      imageUploadError.value = 'เปิดรูปเดิมเพื่อจัดกรอบไม่ได้ กรุณาเลือกไฟล์รูปจากเครื่อง'
    }
  } finally {
    loadingProductImage.value = false
  }
}

const applyProductImage = async (file: File) => {
  if (uploadingImage.value) return
  const uploaded = await uploadSelectedImage(file)
  if (uploaded) {
    productForm.value.imageId = uploaded.id
    productForm.value.previewUrl = uploaded.url
    productForm.value.imageFrameDirty = false
    pendingProductImage.value = null
  }
}

const saveProduct = async (publish: boolean) => {
  if (savingProduct.value || productMediaBusy.value || uploadingImage.value || loadingProductImage.value) return
  productSaveError.value = ''
  if (pendingProductDetailCover.value) {
    productBlockEditor.value?.select('detail-cover')
    productSaveError.value = 'กรุณาใช้รูปหลักที่จัดกรอบหรือยกเลิกก่อนบันทึกสินค้า'
    return
  }
  if (pendingProductImage.value) {
    changeProductStep('main')
    productSaveError.value = 'กรุณาเลือกใช้รูปที่จัดกรอบหรือยกเลิกก่อนบันทึกสินค้า'
    return
  }
  if (!productForm.value.name.trim() || !productForm.value.shortDesc.trim()) {
    changeProductStep('main')
    productSection.value = 'card'
    productSaveError.value = 'กรุณากรอกชื่อสินค้าและคำอธิบายย่อ'
    return
  }
  if (!await confirmAdminAction({
    title: publish ? 'ยืนยันบันทึกและแสดงสินค้า' : 'ยืนยันการบันทึกสินค้า',
    message: publish ? 'บันทึกสินค้า “' + productForm.value.name.trim() + '” และแสดงข้อมูลล่าสุดบนหน้าเว็บใช่หรือไม่?'
      : 'บันทึกสินค้า “' + productForm.value.name.trim() + '” โดยซ่อนรายการจากหน้าเว็บใช่หรือไม่?',
    confirmLabel: publish ? 'ยืนยันบันทึกและแสดง' : 'ยืนยันการบันทึก'
  })) return
  // ถ้าไม่ได้ใส่ slug จะสร้างจากชื่อสินค้า (ถ้าเป็นภาษาไทยล้วนจะสร้างรหัสให้อัตโนมัติ)
  const slug =
    (productForm.value.slug || '').trim().toLowerCase() ||
    productSlugFromName(productForm.value.name) ||
    `product-${Date.now().toString(36)}`
  savingProduct.value = true
  try {
    const uid = encodeURIComponent('api::product.product')
    const features = productFeatures.value

    const payload: Record<string, any> = {
      name: productForm.value.name,
      translations: productTranslations.value,
      slug,
      category: productForm.value.category,
      badge: productForm.value.badge || 'ENTERPRISE GRADE',
      shortDesc: productForm.value.shortDesc,
      fullDetails: productForm.value.fullDetails || productForm.value.shortDesc,
      features,
      detailRoute: (productForm.value.detailRoute || '').trim(),
      seoTitle: (productForm.value.seoTitle || '').trim(),
      seoDescription: (productForm.value.seoDescription || '').trim(),
      blocks: productForm.value.blocks,
      fallbackImageUrl: productForm.value.fallbackImageUrl || '/images/products/software-ondemand.svg',
      _publish: publish
    }
    if (productForm.value.imageId || productForm.value.imageFrameDirty) payload.image = { url: productForm.value.previewUrl }

    if (productForm.value.documentId) {
      await $fetch(`/api/admin/collection/${uid}/${productForm.value.documentId}`, { method: 'PUT', body: payload })
    } else {
      payload.sortOrder = getTopSortOrder(productsList.value)
      await $fetch(`/api/admin/collection/${uid}`, { method: 'POST', body: payload })
    }
    showToast(publish ? 'บันทึกและเผยแพร่สินค้าขึ้นหน้าเว็บเรียบร้อยแล้ว!' : 'บันทึกฉบับร่างเรียบร้อยแล้ว')
    notifyContentChanged('api::product.product')
    closeEditor('product')
    await loadProductsPage()
  } catch (err: any) {
    productSaveError.value = 'บันทึกไม่สำเร็จ: ' + (err?.data?.statusMessage || err?.data?.message || err?.statusMessage || 'เกิดข้อผิดพลาดในการบันทึกสินค้า')
  } finally {
    savingProduct.value = false
  }
}

// =========================================================================
// UNDO / REDO และการยืนยันก่อนปิดหน้าต่างแก้ไข (ข่าว และ สินค้า)
// - ปุ่ม ↶ ย้อนกลับ / ↷ ทำซ้ำ ที่หัวหน้าต่าง ใช้ประวัติของทั้งฟอร์มเสมอ
// - คีย์ลัด Cmd/Ctrl+Z (ย้อนกลับ), Cmd/Ctrl+Shift+Z หรือ Ctrl+Y (ทำซ้ำ)
//   ถ้ากำลังพิมพ์อยู่ในช่องข้อความ ปล่อยให้เบราว์เซอร์ย้อนกลับตัวอักษรในช่องนั้นเอง (เหมือนโปรแกรมทั่วไป)
//   ถ้าไม่ได้อยู่ในช่องข้อความ จะย้อนกลับการกระทำล่าสุดของฟอร์ม (เพิ่ม/ลบ/ย้ายบล็อก เปลี่ยนสี รูป ฯลฯ)
// - Esc / ปุ่ม X / ยกเลิก / คลิกนอกหน้าต่าง: ถ้ามีการแก้ไขที่ยังไม่บันทึก จะถามยืนยันก่อนปิด
// =========================================================================
const {
  canUndo: newsCanUndo, canRedo: newsCanRedo, undo: undoNews, redo: redoNews,
  reset: resetNewsHistory, stop: stopNewsHistory, isDirty: newsIsDirty
} = useUndoHistory(newsForm)
const {
  canUndo: productCanUndo, canRedo: productCanRedo, undo: undoProduct, redo: redoProduct,
  reset: resetProductHistory, stop: stopProductHistory, isDirty: productIsDirty
} = useUndoHistory(productForm)
watch(newsModalOpen, open => { if (!open) stopNewsHistory() })
watch(productModalOpen, open => { if (!open) stopProductHistory() })

const contactEditor = ref<{ isDirty: () => boolean } | null>(null)
const locationEditor = ref<{ isDirty: () => boolean } | null>(null)
const navbarEditor = ref<{ isDirty: () => boolean } | null>(null)
const customPageEditor = ref<{ isDirty: () => boolean } | null>(null)
const historyEditor = ref<{ isDirty: () => boolean } | null>(null)
const siteCoverEditor = ref<{ isDirty: () => boolean } | null>(null)
const policyEditor = ref<{ isDirty: () => boolean } | null>(null)
const valuesEditor = ref<{ isDirty: () => boolean } | null>(null)
const organizationEditor = ref<{ isDirty: () => boolean } | null>(null)
const careersEditor = ref<{ isDirty: () => boolean } | null>(null)
const pdpaEditor = ref<{ isDirty: () => boolean } | null>(null)
const cookiePolicyEditor = ref<{ isDirty: () => boolean } | null>(null)
const emailTemplateEditor = ref<{ isDirty: () => boolean } | null>(null)
async function refreshRestoredCollection(kind: TrashItem['kind']) {
  if (kind !== 'news' && kind !== 'product') {
    await refreshNavbarSidebar()
    notifyContentChanged('api::navbar-config.navbar-config')
    return
  }
  if (kind === 'news') {
    await loadNewsPage()
  } else {
    await loadProductsPage()
  }
}

function goTab(tab: AdminTab) {
  if (tab === activeTab.value && !isMyActivity.value && !router.currentRoute.value.query.sub && !router.currentRoute.value.query.edit) return
  return router.push({ path: adminPath, query: { tab: tab === 'dashboard' ? undefined : tab } })
}

function returnFromSectionEditor() {
  if (editorDirectoryTab.value) {
    const back = window.history.state?.back
    if (typeof back === 'string' && router.resolve(back).query.tab === editorDirectoryTab.value) router.back()
    else void router.replace({ path: adminPath, query: { tab: editorDirectoryTab.value } })
    return
  }
  if (activeTab.value === 'email-template') {
    void router.replace({ path: adminPath, query: { tab: 'inquiries' } })
    return
  }
  const back = window.history.state?.back
  if (typeof back === 'string' && back.split(/[?#]/, 1)[0] === adminPath) {
    router.back()
  }
}

function hasUnsavedAdminChanges() {
  const sectionEditors: Partial<Record<AdminTab, typeof contactEditor>> = {
    'email-template': emailTemplateEditor,
    contact: contactEditor,
    'contact-location': locationEditor,
    navbar: navbarEditor,
    'custom-page': customPageEditor,
    history: historyEditor,
    'about-policy': policyEditor,
    'about-values': valuesEditor,
    'about-organization': organizationEditor,
    'about-careers': careersEditor,
    'about-pdpa': pdpaEditor,
    'about-cookie-policy': cookiePolicyEditor,
    'site-cover': siteCoverEditor
  }
  return Boolean(sectionEditors[activeTab.value]?.value?.isDirty() ||
    (newsModalOpen.value && (newsIsDirty() || newsTranslationsDirty())) ||
    (productModalOpen.value && (productIsDirty() || productTranslationsDirty())))
}

async function navigateToEditor(tab: 'news' | 'products', item?: { documentId?: string; id: string | number }) {
  if (tab !== activeTab.value) {
    await goTab(tab)
    if (tab !== activeTab.value) return
  }
  const route = router.currentRoute.value
  await router.push({
    path: route.path,
    query: { ...route.query, edit: item ? String(item.documentId || item.id) : 'new' },
    state: { adminEditorFromList: true }
  })
}

const adminScroll = new Map<string, { windowTop: number; mainTop: number }>()
watch(() => router.currentRoute.value.fullPath, async (path, previous) => {
  if (!import.meta.client || !adminMain.value) return
  adminScroll.set(previous, { windowTop: window.scrollY, mainTop: adminMain.value.scrollTop })
  await nextTick()
  requestAnimationFrame(() => {
    if (router.currentRoute.value.fullPath !== path) return
    const position = adminScroll.get(path)
    window.scrollTo({ top: position?.windowTop ?? 0, behavior: 'instant' })
    adminMain.value?.scrollTo({ top: position?.mainTop ?? 0, behavior: 'instant' })
  })
})

watch(
  () => [router.currentRoute.value.fullPath, currentUser.value?.role, isCheckingAuth.value, loginLoading.value] as const,
  () => {
    if (!currentUser.value || isPendingUser.value || isCheckingAuth.value || loginLoading.value) return
    const edit = router.currentRoute.value.query.edit
    const tab = activeTab.value
    newsModalOpen.value = false
    productModalOpen.value = false
    if (typeof edit !== 'string' || (tab !== 'news' && tab !== 'products')) return
    const items = tab === 'news' ? newsList.value : productsList.value
    const item = items.find(candidate => String(candidate.documentId || candidate.id) === edit)
    if (edit !== 'new' && !item) return
    if (tab === 'news') openNewsModal(item)
    else openProductModal(item)
  },
  { immediate: true }
)

function confirmDiscardChanges() {
  return confirmAdminAction({
    title: 'ออกจากหน้านี้โดยไม่บันทึก?',
    message: 'การแก้ไขล่าสุดจะหายไปหากออกจากหน้านี้',
    confirmLabel: 'ออกโดยไม่บันทึก',
    destructive: true
  })
}

function warnBeforeUnload(event: BeforeUnloadEvent) {
  if (!hasUnsavedAdminChanges()) return
  event.preventDefault()
  event.returnValue = ''
}

let removeAdminNavigationGuard: (() => void) | undefined
onMounted(() => {
  removeAdminNavigationGuard = router.beforeEach((to, from) => {
    if (from.path !== adminPath || !currentUser.value || isPendingUser.value) return true
    if (to.path === from.path && to.query.tab === from.query.tab && to.query.edit === from.query.edit) return true
    if (pendingConfirmation.value ||
      (newsModalOpen.value && editorBusy('news')) ||
      (productModalOpen.value && editorBusy('product'))) return false
    return !hasUnsavedAdminChanges() || confirmDiscardChanges()
  })
  window.addEventListener('beforeunload', warnBeforeUnload)
})
onBeforeUnmount(() => {
  removeAdminNavigationGuard?.()
  window.removeEventListener('beforeunload', warnBeforeUnload)
})

const sidebarMenuItems = computed<AdminMenuItem[]>(() => {
  // โครงเมนูหลัก (เพิ่ม `children: [...]` ในรายการที่ต้องการให้กางเมนูย่อยหรือเปิด Popover ในภายหลัง)
  const items: AdminMenuItem[] = [
    {
      id: 'dashboard',
      label: 'ภาพรวมระบบ (Dashboard)',
      icon: LayoutDashboard,
      isActive: activeTab.value === 'dashboard',
      onSelect: () => goTab('dashboard')
    },
    ...(canViewActivityLogs.value ? [{
      id: 'activity',
      label: 'ประวัติการใช้งาน',
      icon: Activity,
      isActive: activeTab.value === 'activity',
      onSelect: () => goTab('activity')
    }] : []),
    {
      id: 'inquiries',
      label: 'ข้อความติดต่อลูกค้า',
      icon: Mail,
      badge: pendingCount.value > 0 ? pendingCount.value : undefined,
      badgeTone: 'warning',
      isActive: activeTab.value === 'inquiries',
      onSelect: () => goTab('inquiries')
    },
    ...(() => {
      const toCustomChild = (cp: { slug: string; label: string }) => ({
        id: 'custom-page-' + cp.slug,
        label: cp.label,
        isActive: activeTab.value === 'custom-page' && activeCustomPageSlug.value === cp.slug,
        onSelect: () => router.push({ path: adminPath, query: { tab: 'custom-page', slug: cp.slug } })
      })
      const bySection = (sec: string) => customPageLinks.value.filter(cp => cp.parentSection === sec)
      const newsCustom = bySection('news')
      const productsCustom = bySection('products')
      const otherCustom = customPageLinks.value.filter(cp => !['news', 'products', 'contact', 'about'].includes(cp.parentSection) &&
        !websiteDirectoryRows.value.some(page => page.slug === cp.slug) && !topicChildSlugs.value.has(cp.slug))

      return [
        { id: 'site-cover', label: 'หน้าปกเว็บ', icon: LayoutTemplate, isActive: activeTab.value === 'site-cover', onSelect: () => goTab('site-cover') },
        { id: 'add-website-topic', label: 'เพิ่มหัวข้อ', icon: Plus, onSelect: addWebsiteTopic },
        // แต่ละหัวข้อที่เพิ่มเองเป็นเมนูใหญ่ของตัวเอง มีแถวของตัวเองในแถบซ้าย
        ...websiteDirectoryRows.value.filter(page => !page.deletedAt && page.slug).map(page => ({
          id: 'topic-' + page.slug, label: page.title, icon: FileText,
          isActive: (activeTab.value === 'topic' || activeTab.value === 'custom-page') &&
            (activeCustomPageSlug.value === page.slug || topicChildPages(directoryConfig.value, page.slug).some(child => child.slug === activeCustomPageSlug.value)),
          onSelect: () => router.push({ path: adminPath, query: { tab: 'topic', slug: page.slug } })
        })),
        {
          id: 'news',
          label: sectionState('news').label,
          icon: Newspaper,
          badge: newsUnfilteredTotal.value,
          isActive: activeTab.value === 'news' || (activeTab.value === 'custom-page' && newsCustom.some(c => c.slug === activeCustomPageSlug.value)),
          ...(newsCustom.length > 0
            ? {
                children: [
                  {
                    id: 'news-all',
                    label: 'จัดการข่าวสารทั้งหมด',
                    isActive: activeTab.value === 'news',
                    onSelect: () => goTab('news')
                  },
                  ...newsCustom.map(toCustomChild)
                ]
              }
            : { onSelect: () => goTab('news') })
        },
        {
          id: 'products',
          label: sectionState('products').label,
          icon: Box,
          badge: productsUnfilteredTotal.value,
          isActive: activeTab.value === 'products' || (activeTab.value === 'custom-page' && productsCustom.some(c => c.slug === activeCustomPageSlug.value)),
          ...(productsCustom.length > 0
            ? {
                children: [
                  {
                    id: 'products-all',
                    label: 'จัดการสินค้าและบริการทั้งหมด',
                    isActive: activeTab.value === 'products',
                    onSelect: () => goTab('products')
                  },
                  ...productsCustom.map(toCustomChild)
                ]
              }
            : { onSelect: () => goTab('products') })
        },
        {
          id: 'contact',
          label: sectionState('contact').label,
          icon: Phone,
          badge: contactDirectoryRows.value.filter(page => !page.deletedAt).length,
          isActive: activeTab.value === 'contact-pages' || editorDirectoryTab.value === 'contact-pages',
          onSelect: () => goTab('contact-pages')
        },
        {
          id: 'about',
          label: sectionState('about').label,
          icon: Building2,
          badge: aboutDirectoryRows.value.filter(page => !page.deletedAt).length,
          isActive: activeTab.value === 'about-pages' || editorDirectoryTab.value === 'about-pages',
          onSelect: () => goTab('about-pages')
        },
        ...(otherCustom.length > 0
          ? [{
              id: 'custom-pages',
              label: 'หน้าเว็บเพิ่มเติม',
              icon: Sparkles,
              badge: otherCustom.length,
              isActive: activeTab.value === 'custom-page' && otherCustom.some(c => c.slug === activeCustomPageSlug.value),
              children: otherCustom.map(toCustomChild)
            }]
          : [])
      ]
    })()
  ]

  if (isAdminSystem.value) {
    items.push({
      id: 'email-template',
      label: 'เทมเพลตอีเมล',
      icon: Mail,
      isActive: activeTab.value === 'email-template',
      onSelect: () => goTab('email-template')
    })
  }
  items.push({
    id: 'trash',
    label: 'ถังขยะ',
    icon: Trash2,
    isActive: activeTab.value === 'trash',
    onSelect: () => goTab('trash')
  })
  if (isAdminSystem.value) {
    items.push({
      id: 'users',
      label: 'จัดการผู้ดูแลระบบ',
      icon: Users,
      badge: (loadedTabs.has('users') ? pendingUsersList.value.length : pendingUsersSummary.value) > 0
        ? `รอ ${loadedTabs.has('users') ? pendingUsersList.value.length : pendingUsersSummary.value}`
        : (loadedTabs.has('users') ? approvedUsersList.value.length : approvedUsersSummary.value),
      badgeTone: (loadedTabs.has('users') ? pendingUsersList.value.length : pendingUsersSummary.value) > 0 ? 'warning' : 'default',
      isActive: activeTab.value === 'users',
      onSelect: () => goTab('users')
    })
  }

  // จัดเป็นกลุ่ม มีหัวข้อและเส้นคั่น: ภาพรวม / ลูกค้า / เนื้อหาเว็บไซต์ / ระบบ
  const sectionOf = (id: string) => ['dashboard', 'activity'].includes(id) ? 0
    : ['inquiries', 'email-template'].includes(id) ? 1
    : ['trash', 'users'].includes(id) ? 3 : 2
  const sectionNames = ['ภาพรวม', 'ลูกค้า', 'เนื้อหาเว็บไซต์', 'ระบบ']
  const visibleItems = items.filter(item => {
    const section = sidebarWebsiteSection(item.id)
    if (item.id.startsWith('topic-')) return true
    return !section || !sectionState(section).deletedAt
  })
  const order = websiteNavigationOrder(navbarConfigState.value.items, contactDirectoryState.value)
  const ranked = visibleItems.filter(item => sidebarWebsiteSection(item.id))
  ranked.sort((a, b) => {
    const rank = (id: string) => {
      const section = sidebarWebsiteSection(id)
      const index = section ? order.indexOf(section) : -1
      return index < 0 ? Infinity : index
    }
    return rank(a.id) - rank(b.id)
  })
  let rankIndex = 0
  return visibleItems.map(item => sidebarWebsiteSection(item.id) ? ranked[rankIndex++]! : item)
    .map((item, index) => ({ item, index, group: sectionOf(item.id) }))
    .sort((a, b) => a.group - b.group || a.index - b.index)
    .map(({ item, group }) => ({ ...item, section: sectionNames[group] }))
})
const editorBusy = (editor: 'news' | 'product') => editor === 'news'
  ? newsMediaBusy.value || uploadingImage.value || savingNews.value
  : productMediaBusy.value || uploadingImage.value || savingProduct.value
function closeEditor(editor: 'news' | 'product') {
  if (editor === 'news') newsModalOpen.value = false
  else productModalOpen.value = false
  const route = router.currentRoute.value
  if (!route.query.edit) return
  if (window.history.state?.adminEditorFromList) {
    router.back()
  } else {
    void router.replace({ path: route.path, query: { ...route.query, edit: undefined } })
  }
}

async function requestCloseEditor(editor: 'news' | 'product') {
  if (editorBusy(editor) || pendingConfirmation.value) return
  if (hasUnsavedAdminChanges() && !await confirmDiscardChanges()) return
  closeEditor(editor)
}

function onEditorKeydown(event: KeyboardEvent) {
  const editor = productModalOpen.value ? 'product' : newsModalOpen.value ? 'news' : null
  if (!editor || deletingEntry.value || pendingConfirmation.value) return
  if (event.key === 'Escape') {
    event.preventDefault()
    void requestCloseEditor(editor)
    return
  }
  if (!(event.metaKey || event.ctrlKey) || event.altKey) return
  const key = event.key.toLowerCase()
  const wantsUndo = key === 'z' && !event.shiftKey
  const wantsRedo = (key === 'z' && event.shiftKey) || (key === 'y' && event.ctrlKey && !event.metaKey)
  if (!wantsUndo && !wantsRedo) return
  const focused = document.activeElement
  if (isTypingElement(focused) && !(focused instanceof HTMLInputElement && focused.type === 'color')) return
  event.preventDefault()
  if (editor === 'news') (wantsUndo ? undoNews : redoNews)()
  else (wantsUndo ? undoProduct : redoProduct)()
}
onMounted(() => window.addEventListener('keydown', onEditorKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onEditorKeydown))

onMounted(() => {
  const route = router.currentRoute.value
  const googleError = route.query.googleError
  if (typeof googleError === 'string') {
    loginError.value = googleError
    void router.replace({ path: route.path, query: { ...route.query, googleError: undefined }, hash: route.hash })
  }
  checkAuth()
})
</script>

<template>
  <div class="admin-shell [--admin-mobile-header-height:3.75rem] min-h-screen bg-[#F4F7F5] dark:bg-[#020c08] text-[#022C22] dark:text-[#F4FBF7] transition-colors selection:bg-[#00C864] selection:text-[#022C22] relative">
    <AdminConfirmationDialog v-if="pendingConfirmation" v-bind="pendingConfirmation" @resolve="settleConfirmation" />
    

    <!-- =========================================================
         LOADING SPLASH
    ========================================================== -->
    <div v-if="isCheckingAuth" class="min-h-screen flex flex-col items-center justify-center relative z-10 space-y-4">
      <div class="w-10 h-10 rounded-full border-4 border-[#00C864]/30 border-t-[#00C864] animate-spin" />
      <p class="text-xs font-mono uppercase tracking-widest opacity-70">กำลังตรวจสอบสิทธิ์ผู้ดูแลระบบ...</p>
    </div>

    <!-- =========================================================
         VIEW 1: SPATIAL GLASS LOGIN PORTAL
    ========================================================== -->
    <div v-else-if="!currentUser" class="min-h-screen flex items-center justify-center p-5 relative z-10">
      <div class="max-w-md w-full p-8 sm:p-10 rounded-[2.5rem] spatial-glass border border-[#00C864]/30 shadow-2xl space-y-8 backdrop-blur-2xl">
        <!-- Brand Header -->
        <div class="text-center space-y-3">
          <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#00C864]/15 text-[#00A854] dark:text-[#00FF88] text-xs font-mono font-bold border border-[#00C864]/25">
            <Lock class="w-3.5 h-3.5" />
            <span>IGENCO ADMIN PORTAL // 2026</span>
          </div>
          <h1 class="font-display font-extrabold text-2xl sm:text-3xl tracking-tight">
            เข้าสู่ระบบจัดการเว็บไซต์
          </h1>
          <p class="text-xs opacity-75 leading-relaxed">
            เข้าสู่ระบบด้วยบัญชีผู้ดูแลระบบ หรือ Google Account (เฉพาะอีเมลที่ได้รับสิทธิ์ในระบบ)
          </p>
        </div>

        <!-- Login Form -->
        <form class="space-y-4" @submit.prevent="handleLogin">
          <div v-if="loginError" class="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-semibold text-center">
            {{ loginError }}
          </div>

          <div>
            <label class="block text-xs font-bold uppercase opacity-75 mb-1.5">อีเมลผู้ดูแลระบบ</label>
            <input
              v-model="loginForm.email"
              type="email"
              required
              placeholder="admin@igenco.co.th"
              class="w-full px-4 py-3.5 rounded-xl bg-white/80 dark:bg-black/50 border border-current/15 text-sm focus:outline-none focus:border-[#00C864] dark:focus:border-[#00FF88] transition-all"
            >
          </div>

          <div>
            <label class="block text-xs font-bold uppercase opacity-75 mb-1.5">รหัสผ่าน</label>
            <div class="relative">
              <input
                v-model="loginForm.password"
                :type="showPassword ? 'text' : 'password'"
                required
                placeholder="••••••••"
                class="w-full px-4 py-3.5 pr-11 rounded-xl bg-white/80 dark:bg-black/50 border border-current/15 text-sm focus:outline-none focus:border-[#00C864] dark:focus:border-[#00FF88] transition-all"
              >
              <button
                type="button"
                class="absolute right-3.5 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100 cursor-pointer"
                @click="showPassword = !showPassword"
              >
                <EyeOff v-if="showPassword" class="w-4 h-4" />
                <Eye v-else class="w-4 h-4" />
              </button>
            </div>
            <div class="flex justify-end mt-1.5">
              <NuxtLink
                :to="loginEmail.trim() ? `/admin/forgot-password?email=${encodeURIComponent(loginEmail.trim())}` : '/admin/forgot-password'"
                class="text-xs font-semibold text-[#008449] dark:text-[#00FF88] hover:underline"
              >
                ลืมรหัสผ่าน?
              </NuxtLink>
            </div>
          </div>

          <button
            type="submit"
            :disabled="loginLoading"
            class="w-full py-4 rounded-xl font-bold text-sm uppercase tracking-wider bg-[#00C864] text-[#022C22] dark:bg-[#00FF88] dark:text-[#020806] hover:opacity-90 transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <span>{{ loginLoading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ Admin Portal' }}</span>
            <ArrowUpRight class="w-4 h-4" />
          </button>
        </form>

        <div class="relative flex items-center py-1">
          <div class="flex-grow border-t border-current/10" />
          <span class="px-3 text-[11px] font-semibold uppercase tracking-wider opacity-50">หรือ</span>
          <div class="flex-grow border-t border-current/10" />
        </div>

        <a
          href="/api/admin/google"
          class="w-full py-3.5 px-4 rounded-xl font-bold text-sm bg-white/90 dark:bg-white/10 hover:bg-white dark:hover:bg-white/15 border border-current/15 transition-all shadow-sm flex items-center justify-center gap-3 cursor-pointer"
        >
          <svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
            <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
          </svg>
          <span>เข้าสู่ระบบด้วย Google</span>
        </a>

        <div class="pt-4 border-t border-current/10 flex items-center justify-between text-xs opacity-70">
          <NuxtLink to="/" class="hover:text-[#00C864] flex items-center gap-1">
            <span>← กลับหน้าเว็บหลัก</span>
          </NuxtLink>
          <button type="button" class="flex items-center gap-1 hover:text-[#00C864] cursor-pointer" @click="toggleTheme">
            <Contrast class="w-3.5 h-3.5" />
            <span>สลับโหมดสี</span>
          </button>
        </div>
      </div>
    </div>

    <!-- =========================================================
         VIEW 1.5: PENDING ACCESS APPROVAL SCREEN
    ========================================================== -->
    <div v-else-if="isPendingUser" class="min-h-screen flex items-center justify-center p-4 sm:p-6 relative z-10">
      <div class="w-full max-w-lg spatial-glass rounded-3xl p-8 sm:p-10 shadow-2xl border border-amber-500/30 space-y-6 text-center">
        <div class="space-y-3">
          <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-bold uppercase tracking-wider">
            <BrandIcon name="clock" class="w-3.5 h-3.5" />
            <span>Pending Approval // รอการอนุมัติสิทธิ์</span>
          </div>
          <h1 class="font-display font-extrabold text-2xl sm:text-3xl tracking-tight">
            บัญชีของคุณกำลังรอการอนุมัติ
          </h1>
          <p class="text-xs sm:text-sm opacity-75 leading-relaxed">
            ระบบบันทึกคำขอเข้าใช้งานของคุณเรียบร้อยแล้ว กรุณารอผู้ดูแลระบบหลัก (<span class="font-mono font-bold">SystemAdmin</span>) อนุมัติและกำหนดตำแหน่ง (<span class="font-mono font-bold">Admin</span> หรือ <span class="font-mono font-bold">SystemAdmin</span>) ก่อนเข้าใช้งาน
          </p>
        </div>

        <div class="p-4 rounded-2xl bg-black/[0.04] dark:bg-white/[0.04] border border-current/10 text-left space-y-1">
          <div class="text-[11px] uppercase font-bold opacity-55">บัญชีที่เข้าสู่ระบบ</div>
          <div class="font-bold text-sm">{{ currentUser?.firstname }} {{ currentUser?.lastname }}</div>
          <div class="text-xs font-mono opacity-80">{{ currentUser?.email }}</div>
        </div>

        <div
          v-if="currentUser?.usingDefaultPassword"
          class="p-4 rounded-2xl bg-[#00C864]/10 border border-[#00C864]/30 text-left space-y-1.5 text-xs"
        >
          <div class="font-bold text-[#008449] dark:text-[#00FF88]">ข้อมูลรหัสผ่านเริ่มต้น (Default Password)</div>
          <p class="opacity-85 leading-relaxed">
            คุณสามารถใช้อีเมลนี้เข้าสู่ระบบด้วยรหัสผ่านเริ่มต้น
            <span class="font-mono font-extrabold px-1.5 py-0.5 rounded bg-black/10 dark:bg-white/10">igenco1234</span>
            หรือเข้าสู่ระบบด้วย Google ได้ และสามารถเปลี่ยนรหัสผ่านส่วนตัวได้ในเมนูโปรไฟล์หลังได้รับอนุมัติครับ
          </p>
        </div>

        <div class="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            class="flex-1 py-3.5 px-4 rounded-xl font-bold text-sm bg-[#00C864] text-[#022C22] dark:bg-[#00FF88] dark:text-[#020806] hover:opacity-90 transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
            @click="refreshPendingStatus"
          >
            <RefreshCw class="w-4 h-4" />
            <span>ตรวจสอบสถานะอีกครั้ง</span>
          </button>
          <button
            type="button"
            class="py-3.5 px-5 rounded-xl font-bold text-sm bg-black/5 dark:bg-white/10 hover:bg-red-500/15 hover:text-red-500 border border-current/10 transition-all flex items-center justify-center gap-2 cursor-pointer"
            @click="handleLogout"
          >
            <LogOut class="w-4 h-4" />
            <span>ออกจากระบบ</span>
          </button>
        </div>

        <div class="pt-4 border-t border-current/10 flex items-center justify-between text-xs opacity-70">
          <NuxtLink to="/" class="hover:text-[#00C864] flex items-center gap-1">
            <span>← กลับหน้าเว็บหลัก</span>
          </NuxtLink>
          <button type="button" class="flex items-center gap-1 hover:text-[#00C864] cursor-pointer" @click="toggleTheme">
            <Contrast class="w-3.5 h-3.5" />
            <span>สลับโหมดสี</span>
          </button>
        </div>
      </div>
    </div>

    <!-- =========================================================
         VIEW 2: MODERN ENTERPRISE ADMIN DASHBOARD
    ========================================================== -->
    <div v-else class="relative z-10 flex h-dvh min-h-0 flex-col overflow-hidden lg:flex-row">
      
      <!-- Reusable Expandable & Persistent-Popover Sidebar -->
      <AdminSidebar
        :items="sidebarMenuItems"
        :reorderable-ids="sidebarMenuItems.filter(item => sidebarWebsiteSection(item.id)).map(item => item.id)"
        :reorder-busy="contactPending"
        :current-user="currentUser"
        :user-role-label="userRoleLabel"
        @toggle-theme="toggleTheme"
        @logout="handleLogout"
        @reorder="reorderWebsiteSections"
      />

      <!-- Main Workspace Area -->
      <main
        ref="adminMain"
        class="min-h-0 w-full min-w-0 flex-1"
        :class="((activeTab === 'news' && newsModalOpen) || (activeTab === 'products' && productModalOpen))
          ? 'flex flex-col overflow-hidden'
          : 'overflow-y-auto'"
      >
        
        <AdminEditorHeader
          v-if="overviewTitle && !newsModalOpen && !productModalOpen"
          section="ระบบจัดการเว็บไซต์"
          :title="overviewTitle"
          :description="isMyActivity ? 'แสดงกิจกรรมของบัญชีที่กำลังเข้าสู่ระบบ' : activeTab === 'activity' ? 'ติดตามการเปลี่ยนแปลงและกิจกรรมของผู้ดูแลระบบ' : undefined"
          hide-back
        >
          <template #icon>
            <LayoutDashboard v-if="activeTab === 'dashboard'" class="size-5" />
            <Activity v-else-if="activeTab === 'activity'" class="size-5" />
            <Mail v-else-if="activeTab === 'inquiries'" class="size-5" />
            <Newspaper v-else-if="activeTab === 'news'" class="size-5" />
            <Box v-else-if="activeTab === 'products'" class="size-5" />
            <Phone v-else-if="activeTab === 'contact-pages'" class="size-5" />
            <Building2 v-else-if="activeTab === 'about-pages'" class="size-5" />
            <Trash2 v-else-if="activeTab === 'trash'" class="size-5" />
            <Users v-else class="size-5" />
          </template>
          <template #notifications>
            <AdminNotificationBell
              ref="notificationBell"
              class="!static sm:!relative"
              @open-inquiry="openInquiryModal($event, false)"
            />
          </template>
          <template #actions>
            <NuxtLink v-if="isMyActivity" :to="{ path: adminPath, query: { tab: 'activity' } }" class="rounded-xl border border-current/15 px-3 py-2.5 text-xs font-bold hover:bg-current/5">ประวัติทั้งหมด</NuxtLink>
            <button
              type="button"
              class="px-4 py-2.5 rounded-xl spatial-glass border border-current/15 hover:border-[#00C864] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              :disabled="refreshingOverlay"
              @click="refreshCurrentTab"
            >
              <RefreshCw :class="['w-3.5 h-3.5 text-[#00C864]', isLoadingData || refreshingOverlay ? 'animate-spin' : '']" />
              <span>รีเฟรชข้อมูล</span>
            </button>

            <button
              v-if="activeTab === 'news' && !newsModalOpen"
              type="button"
              class="px-4 py-2.5 rounded-xl bg-[#00C864] text-[#022C22] dark:bg-[#00FF88] dark:text-[#020806] text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer"
              @click="navigateToEditor('news')"
            >
              <Plus class="w-4 h-4" />
              <span>เพิ่มข่าวใหม่</span>
            </button>
            <a
              v-if="isDirectoryList || (activeTab === 'products' && !productModalOpen)"
              :href="activeTab === 'about-pages' ? '/#about' : activeTab === 'contact-pages' ? '/contact' : activeTab === 'topic' ? '/pages/' + topicSlug : activeTab === 'website-pages' ? '/' : '/products'"
              target="_blank"
              rel="noopener"
              class="inline-flex items-center gap-1.5 rounded-xl border border-current/15 px-3 py-2 text-xs font-bold hover:bg-current/5"
            >
              <ArrowUpRight class="w-3.5 h-3.5" />
              <span>ดูหน้าเว็บ</span>
            </a>
            <button
              v-if="activeTab === 'products' && !productModalOpen"
              type="button"
              class="px-4 py-2.5 rounded-xl bg-[#00C864] text-[#022C22] dark:bg-[#00FF88] dark:text-[#020806] text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer"
              @click="navigateToEditor('products')"
            >
              <Plus class="w-4 h-4" />
              <span>เพิ่มสินค้าใหม่</span>
            </button>
            <button v-if="isDirectoryList" type="button" :disabled="contactPending" class="flex items-center gap-1.5 rounded-xl bg-[#00C864] px-4 py-2.5 text-xs font-bold text-[#022C22] shadow-md disabled:opacity-50" @click="openNewDirectoryPage">
              <Plus class="size-4" />{{ activeTab === 'topic' ? 'เพิ่มรายการใหม่' : 'เพิ่มหน้าใหม่' }}
            </button>
            <button
              v-if="activeTab === 'users' && isAdminSystem"
              type="button"
              class="px-4 py-2.5 rounded-xl bg-[#00C864] text-[#022C22] dark:bg-[#00FF88] dark:text-[#020806] text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer"
              @click="createUserModalOpen = true"
            >
              <Plus class="w-4 h-4" />
              <span>สร้างบัญชีผู้ดูแลระบบใหม่</span>
            </button>
          </template>
        </AdminEditorHeader>

        <!-- คำแนะนำวิธีใช้ของเมนูแบบรายการ (เมนูที่เป็นหน้าแก้เนื้อหามีคำแนะนำในตัวแก้เอง) -->
        <div v-if="!newsModalOpen && !productModalOpen && ['dashboard', 'activity', 'inquiries', 'news', 'products', 'trash', 'users', 'contact-pages', 'about-pages'].includes(activeTab)" :class="adminListContent" class="!pb-0">
          <AdminHowTo :tab="activeTab" />
        </div>

        <!-- =====================================================
             TAB 1: DASHBOARD OVERVIEW
        ====================================================== -->
        <div v-if="activeTab === 'profile'" :class="adminListContent">
          <AdminProfilePage />
        </div>
        <div v-if="selectedSectionState && !newsModalOpen && !productModalOpen" :class="[adminListContent, '!pb-0']">
          <form class="flex flex-wrap items-end gap-3 rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-xs dark:border-white/10 dark:bg-slate-900/75" @submit.prevent="renameWebsiteMenu">
            <label class="grid min-w-0 grow gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300">
              ชื่อเมนูหลักบนเว็บไซต์
              <input :value="sectionLabelDraft ?? selectedSectionState.label" required maxlength="80"
                class="min-w-0 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-900 outline-none transition focus:border-[#00A854] dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                @input="sectionLabelDraft = ($event.target as HTMLInputElement).value">
            </label>
            <button type="submit" :disabled="contactPending || !sectionLabelDraft?.trim() || sectionLabelDraft.trim() === selectedSectionState.label"
              class="rounded-xl bg-[#00C864] px-4 py-2.5 text-xs font-bold text-[#022C22] shadow-xs transition hover:bg-[#00b359] disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none dark:disabled:bg-slate-800 dark:disabled:text-slate-500 cursor-pointer disabled:cursor-not-allowed">บันทึกชื่อเมนู</button>
            <button type="button" :disabled="contactPending"
              class="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              @click="toggleWebsiteSection">
              <BrandIcon :name="selectedSectionState.hidden ? 'eye-off' : 'eye'" class="size-4" aria-hidden="true" />
              {{ selectedSectionState.hidden ? 'แสดงทั้งหมวด' : 'ซ่อนทั้งหมวด' }}
            </button>
            <button type="button" :disabled="contactPending || Boolean(selectedSectionState.deletedAt)"
              class="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50/70 px-3.5 py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-100/80 disabled:opacity-50 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300 cursor-pointer"
              @click="deleteWebsiteSection">
              <BrandIcon name="trash" class="size-4" aria-hidden="true" />ลบหมวด
            </button>
            <p v-if="selectedSectionState.hidden" role="status" class="w-full text-xs opacity-80">หมวดนี้ถูกซ่อนไว้บนหน้าบ้าน สถานะรายรายการยังอยู่ตามเดิม</p>
            <p v-if="contactError" role="alert" class="w-full text-sm text-red-700 dark:text-red-300">{{ contactError }}</p>
          </form>
        </div>

        <div v-if="activeTab === 'topic' && topicRow" :class="[adminListContent, '!pb-0']">
          <form class="flex flex-wrap items-end gap-3 rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-xs dark:border-white/10 dark:bg-slate-900/75" @submit.prevent="renameTopic">
            <label class="grid min-w-0 grow gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300">
              ชื่อเมนูหลักบนเว็บไซต์
              <input :value="topicLabelDraft ?? topicRow.title" required maxlength="80"
                class="min-w-0 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-900 outline-none transition focus:border-[#00A854] dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                @input="topicLabelDraft = ($event.target as HTMLInputElement).value">
            </label>
            <button type="submit" :disabled="contactPending || !topicLabelDraft?.trim() || topicLabelDraft.trim() === topicRow.title"
              class="rounded-xl bg-[#00C864] px-4 py-2.5 text-xs font-bold text-[#022C22] shadow-xs transition hover:bg-[#00b359] disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none dark:disabled:bg-slate-800 dark:disabled:text-slate-500 cursor-pointer disabled:cursor-not-allowed">บันทึกชื่อเมนู</button>
            <button type="button" :disabled="contactPending"
              class="inline-flex items-center gap-2 rounded-lg border border-current/20 px-3 py-2 text-sm font-bold hover:bg-current/5 disabled:opacity-50"
              @click="toggleTopic">
              <BrandIcon :name="topicRow.published ? 'eye' : 'eye-off'" class="size-4" aria-hidden="true" />
              {{ topicRow.published ? 'ซ่อนทั้งหมวด' : 'แสดงทั้งหมวด' }}
            </button>
            <button type="button" :disabled="contactPending"
              class="inline-flex items-center gap-2 rounded-lg border border-red-600/30 px-3 py-2 text-sm font-bold text-red-700 hover:bg-red-500/10 disabled:opacity-50 dark:text-red-300"
              @click="deleteTopic">
              <BrandIcon name="trash" class="size-4" aria-hidden="true" />ลบหมวด
            </button>
            <p v-if="!topicRow.published" role="status" class="w-full text-xs opacity-80">หมวดนี้เป็นฉบับร่าง/ถูกซ่อน ยังไม่ขึ้นบนหน้าเว็บ กด “แสดงทั้งหมวด” เมื่อพร้อม</p>
            <p v-if="contactError" role="alert" class="w-full text-sm text-red-700 dark:text-red-300">{{ contactError }}</p>
          </form>
        </div>

        <div v-if="activeTab === 'dashboard'" :class="[adminListContent, 'space-y-6']">
          <TranslationCheckPanel />
          <SocialLinksCard />
          <!-- Row 1: 4 Apple/Stripe Summary Metric Cards -->
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <button
              type="button"
              class="group rounded-2xl border border-slate-200/90 bg-white p-5 text-left shadow-2xs transition hover:-translate-y-0.5 hover:border-[#00C864]/50 hover:shadow-md dark:border-white/10 dark:bg-[#061811] cursor-pointer"
              @click="goTab('inquiries')"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold text-slate-500 dark:text-slate-400">ข้อความรอติดต่อกลับ</span>
                <span class="flex size-8 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                  <BrandIcon name="mail" class="size-4" />
                </span>
              </div>
              <div class="mt-3 flex items-baseline gap-2">
                <span class="font-display text-3xl font-black tracking-tight text-slate-900 dark:text-white">{{ pendingCount }}</span>
                <span class="text-xs font-medium text-slate-400">/ {{ inquiriesUnfilteredTotal }} ทั้งหมด</span>
              </div>
              <div class="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-300">
                <span class="size-1.5 rounded-full bg-amber-500" />
                {{ pendingCount > 0 ? 'รอดำเนินการ' : 'จัดการครบแล้ว' }}
              </div>
            </button>

            <button
              type="button"
              class="group rounded-2xl border border-slate-200/90 bg-white p-5 text-left shadow-2xs transition hover:-translate-y-0.5 hover:border-[#00C864]/50 hover:shadow-md dark:border-white/10 dark:bg-[#061811] cursor-pointer"
              @click="goTab('news')"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold text-slate-500 dark:text-slate-400">ข่าวสารและกิจกรรม</span>
                <span class="flex size-8 items-center justify-center rounded-xl bg-emerald-500/10 text-[#00A854] dark:text-[#00FF88]">
                  <BrandIcon name="news" class="size-4" />
                </span>
              </div>
              <div class="mt-3 flex items-baseline gap-2">
                <span class="font-display text-3xl font-black tracking-tight text-slate-900 dark:text-white">{{ newsUnfilteredTotal }}</span>
                <span class="text-xs font-medium text-slate-400">บทความ</span>
              </div>
              <div class="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                <span class="size-1.5 rounded-full bg-[#00C864]" />เผยแพร่หน้าเว็บ
              </div>
            </button>

            <button
              type="button"
              class="group rounded-2xl border border-slate-200/90 bg-white p-5 text-left shadow-2xs transition hover:-translate-y-0.5 hover:border-[#00C864]/50 hover:shadow-md dark:border-white/10 dark:bg-[#061811] cursor-pointer"
              @click="goTab('products')"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold text-slate-500 dark:text-slate-400">สินค้าและบริการ</span>
                <span class="flex size-8 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
                  <BrandIcon name="product" class="size-4" />
                </span>
              </div>
              <div class="mt-3 flex items-baseline gap-2">
                <span class="font-display text-3xl font-black tracking-tight text-slate-900 dark:text-white">{{ productsUnfilteredTotal }}</span>
                <span class="text-xs font-medium text-slate-400">ระบบ</span>
              </div>
              <div class="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                <span class="size-1.5 rounded-full bg-[#00C864]" />แคตตาล็อกออนไลน์
              </div>
            </button>

            <button
              type="button"
              class="group rounded-2xl border border-slate-200/90 bg-white p-5 text-left shadow-2xs transition hover:-translate-y-0.5 hover:border-[#00C864]/50 hover:shadow-md dark:border-white/10 dark:bg-[#061811] cursor-pointer"
              @click="goTab('about-pages')"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold text-slate-500 dark:text-slate-400">หน้าเกี่ยวกับเรา</span>
                <span class="flex size-8 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
                  <Building2 class="size-4" />
                </span>
              </div>
              <div class="mt-3 flex items-baseline gap-2">
                <span class="font-display text-3xl font-black tracking-tight text-slate-900 dark:text-white">{{ aboutDirectoryRows.filter(p => !p.deletedAt).length }}</span>
                <span class="text-xs font-medium text-slate-400">หน้า</span>
              </div>
              <div class="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                <span class="size-1.5 rounded-full bg-[#00C864]" />แสดงผล {{ aboutDirectoryRows.filter(p => !p.deletedAt && p.published).length }} หน้า
              </div>
            </button>
          </div>

          <!-- Row 2: Recent Inquiries (65%) + Website Section Status (35%) -->
          <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <!-- Left: Recent Customer Inquiries -->
            <section class="lg:col-span-7 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-white/10 dark:bg-[#061811] sm:p-6 flex flex-col">
              <div class="flex items-center justify-between gap-3 border-b border-slate-100 pb-3.5 dark:border-white/10">
                <div>
                  <h2 class="text-base font-black text-slate-900 dark:text-white">ข้อความติดต่อลูกค้าล่าสุด</h2>
                  <p class="text-xs text-slate-500 dark:text-slate-400">คลิกที่รายการเพื่อเปิดอ่านและตอบกลับอีเมลได้ทันที</p>
                </div>
                <button
                  type="button"
                  class="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-[#00A854] hover:text-[#00A854] dark:border-white/15 dark:text-slate-200 cursor-pointer shrink-0"
                  @click="goTab('inquiries')"
                >
                  ดูทั้งหมด →
                </button>
              </div>

              <div v-if="recentInquiries.length === 0" class="flex flex-1 items-center justify-center py-12 text-xs text-slate-400">
                ยังไม่มีข้อความติดต่อเข้ามา
              </div>
              <div v-else class="divide-y divide-slate-100 dark:divide-white/10">
                <div
                  v-for="inq in recentInquiries"
                  :key="inq.id"
                  class="group flex flex-wrap items-center justify-between gap-3 py-3.5 transition hover:bg-slate-50/70 dark:hover:bg-white/[0.02] rounded-xl px-2 -mx-2 cursor-pointer"
                  @click="openInquiryModal(inq)"
                >
                  <div class="flex min-w-0 flex-1 items-center gap-3">
                    <div class="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-xs font-black text-[#00A854]">
                      {{ (inq.name || '?').slice(0, 1).toUpperCase() }}
                    </div>
                    <div class="min-w-0 flex-1">
                      <div class="flex items-center gap-2">
                        <span class="truncate text-sm font-bold text-slate-900 dark:text-white">{{ inq.name }}</span>
                        <span :class="['px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0', statusLabels[inquiryStatusOf(inq)].color]">
                          {{ statusLabels[inquiryStatusOf(inq)].label }}
                        </span>
                      </div>
                      <p class="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">{{ inq.projectSummary }}</p>
                    </div>
                  </div>
                  <span class="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-600 transition group-hover:border-[#00A854] group-hover:text-[#00A854] dark:border-white/15 dark:bg-slate-900 dark:text-slate-300 shrink-0">
                    เปิดดู / ตอบกลับ
                  </span>
                </div>
              </div>
            </section>

            <!-- Right: Website Sections Status & Quick Actions -->
            <section class="lg:col-span-5 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-white/10 dark:bg-[#061811] sm:p-6 flex flex-col justify-between gap-4">
              <div class="space-y-3">
                <div class="flex items-center justify-between border-b border-slate-100 pb-3.5 dark:border-white/10">
                  <div>
                    <h2 class="text-base font-black text-slate-900 dark:text-white">สถานะหน้าเว็บ</h2>
                    <p class="text-xs text-slate-500 dark:text-slate-400">แสดงผล / ซ่อนตามการตั้งค่าล่าสุด</p>
                  </div>
                  <a href="/" target="_blank" rel="noopener" class="text-xs font-bold text-[#00A854] hover:underline">
                    เปิดเว็บจริง ↗
                  </a>
                </div>

                <div class="space-y-2">
                  <button
                    v-for="row in [
                      { label: 'หน้าปกเว็บ (Hero / ธีม)', tab: 'site-cover' as AdminTab, published: true },
                      { label: sectionState('products').label, tab: 'products' as AdminTab, published: !sectionState('products').hidden },
                      { label: sectionState('news').label, tab: 'news' as AdminTab, published: !sectionState('news').hidden },
                      { label: sectionState('about').label, tab: 'about-pages' as AdminTab, published: !sectionState('about').hidden },
                      { label: 'แผนผังการบริหาร', tab: 'about-organization' as AdminTab, published: true },
                      { label: sectionState('contact').label, tab: 'contact-pages' as AdminTab, published: !sectionState('contact').hidden }
                    ]"
                    :key="row.label"
                    type="button"
                    class="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2 text-left transition hover:border-[#00C864]/50 hover:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:hover:bg-white/[0.06] cursor-pointer"
                    @click="goTab(row.tab)"
                  >
                    <span class="truncate text-xs font-bold text-slate-700 dark:text-slate-200">{{ row.label }}</span>
                    <span
                      class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold shrink-0"
                      :class="row.published ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'"
                    >
                      <span class="size-1.5 rounded-full" :class="row.published ? 'bg-[#00C864]' : 'bg-slate-400'" />
                      {{ row.published ? 'แสดงบนเว็บ' : 'ซ่อนอยู่' }}
                    </span>
                  </button>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3.5 dark:border-white/10">
                <button
                  type="button"
                  class="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#00C864] px-3 py-2 text-xs font-bold text-[#022C22] transition hover:bg-[#00b359] cursor-pointer"
                  @click="navigateToEditor('news')"
                >
                  <Plus class="size-3.5" />โพสต์ข่าวใหม่
                </button>
                <button
                  type="button"
                  class="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-[#00A854] hover:text-[#00A854] dark:border-white/15 dark:bg-slate-900 dark:text-slate-200 cursor-pointer"
                  @click="navigateToEditor('products')"
                >
                  <Plus class="size-3.5" />เพิ่มสินค้าใหม่
                </button>
                <button
                  v-if="canViewActivityLogs"
                  type="button"
                  class="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-600 transition hover:border-[#00A854] hover:text-[#00A854] dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 cursor-pointer"
                  @click="goTab('activity')"
                >
                  <Activity class="size-3.5 text-[#00A854]" aria-hidden="true" />
                  ดูประวัติการใช้งานทั้งหมด
                </button>
              </div>
            </section>
          </div>
        </div>

        <AdminActivityLogs v-if="activeTab === 'activity' && canViewActivityLogs" :key="String(isMyActivity)" :mine="isMyActivity" ref="activityPage" :class="adminListContent" />

        <!-- =====================================================
             TAB 2: INQUIRIES INBOX
        ====================================================== -->
        <div v-if="activeTab === 'inquiries'" :class="[adminListContent, 'space-y-5']">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="flex flex-wrap items-center gap-1.5">
              <button
                v-for="opt in [
                  { key: 'all', text: 'ทั้งหมด' },
                  { key: 'pending', text: 'รอติดต่อกลับ' },
                  { key: 'in_progress', text: 'กำลังประสานงาน' },
                  { key: 'contacted', text: 'ติดต่อแล้ว' },
                  { key: 'closed', text: 'ปิดการขาย' }
                ]"
                :key="opt.key"
                type="button"
                :class="[
                  'px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer',
                  inquiryFilter === opt.key ? 'bg-[#00C864] text-[#022C22]' : 'spatial-glass border border-current/10 opacity-75 hover:opacity-100'
                ]"
                @click="inquiryFilter = opt.key"
              >
                {{ opt.text }}
              </button>
            </div>

            <div class="relative w-full sm:w-72">
              <Search class="w-4 h-4 text-[#00C864] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                v-model="inquirySearch"
                type="text"
                placeholder="ค้นหาชื่อ, อีเมล, เบอร์โทร..."
                class="w-full pl-9 pr-11 py-2 rounded-xl bg-white/80 dark:bg-black/50 border border-current/15 text-xs focus:outline-none focus:border-[#00C864]"
              >
              <VoiceInputButton search lang="th-TH" @transcript="inquirySearch = $event" />
            </div>
          </div>

          <div class="space-y-3">
            <div
              v-for="inq in filteredInquiries"
              :key="inq.id"
              class="p-5 rounded-2xl spatial-glass border border-current/10 hover:border-[#00C864]/50 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer"
              @click="openInquiryModal(inq)"
            >
              <div class="space-y-1 min-w-0">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="font-bold text-base">{{ inq.name }}</span>
                  <span :class="['px-2.5 py-0.5 rounded-full text-[11px] font-bold border', statusLabels[inquiryStatusOf(inq)].color]">
                    {{ statusLabels[inquiryStatusOf(inq)].label }}
                  </span>
                </div>
                <div class="text-xs opacity-75 flex flex-wrap items-center gap-3 font-mono">
                  <span>✉️ {{ inq.email }}</span>
                  <span v-if="inq.phone">📞 {{ inq.phone }}</span>
                </div>
                <p class="text-xs sm:text-sm opacity-90 line-clamp-2 pt-1">{{ inq.projectSummary }}</p>
              </div>

              <div class="flex items-center gap-2 shrink-0" @click.stop>
                <button
                  type="button"
                  class="px-3.5 py-2 rounded-xl bg-[#00C864]/15 hover:bg-[#00C864] text-[#00A854] dark:text-[#00FF88] hover:text-white text-xs font-bold cursor-pointer transition-all"
                  @click="openInquiryModal(inq)"
                >
                  เปิดอ่าน / อัปเดต
                </button>
                <button
                  v-if="isAdminSystem"
                  type="button"
                  title="ลบข้อความ"
                  class="p-2 rounded-xl bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white transition-all cursor-pointer"
                  @click="deleteEntry('api::inquiry.inquiry', inq, loadInquiriesPage)"
                >
                  <BrandIcon name="trash" class="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 text-xs">
            <div class="flex items-center gap-2 opacity-75">
              <span>แสดง {{ filteredInquiries.length }} จากทั้งหมด {{ inquiriesTotal }} รายการ</span>
              <span>•</span>
              <label class="flex items-center gap-1.5">
                <span>แสดงต่อหน้า:</span>
                <select
                  v-model.number="inquiryPageSize"
                  class="px-2 py-1 rounded-lg bg-white/80 dark:bg-black/50 border border-current/15 font-bold cursor-pointer"
                >
                  <option :value="10">10</option>
                  <option :value="20">20</option>
                  <option :value="50">50</option>
                </select>
              </label>
            </div>
            <div class="flex items-center gap-2">
              <button
                type="button"
                :disabled="inquiryPage <= 1"
                class="px-3 py-1.5 rounded-lg spatial-glass border border-current/15 font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                @click="inquiryPage--"
              >
                &lt; ก่อนหน้า
              </button>
              <span class="px-2 font-mono font-bold">หน้า {{ inquiryPage }} / {{ inquiryTotalPages }}</span>
              <button
                type="button"
                :disabled="inquiryPage >= inquiryTotalPages"
                class="px-3 py-1.5 rounded-lg spatial-glass border border-current/15 font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                @click="inquiryPage++"
              >
                ถัดไป &gt;
              </button>
            </div>
          </div>
        </div>

        <!-- =====================================================
             TAB 3: NEWS MANAGEMENT (Compact List Layout + Full-Page Workspace Editor)
        ====================================================== -->
        <div v-if="activeTab === 'news'" :class="newsModalOpen ? 'flex-1 min-h-0 flex flex-col' : [adminListContent, 'space-y-5']">
          <!-- Full-page News Workspace Editor -->
          <div v-if="newsModalOpen" class="relative flex-1 min-h-0 flex flex-col" :aria-busy="savingNews || uploadingImage">
            <OperationLoadingOverlay :message="savingNews ? 'กำลังบันทึกข่าว…' : uploadingImage ? 'กำลังอัปโหลดรูปปกข่าว…' : ''" />

            <AdminEditorHeader notifications split-scroll section="ข่าวสาร" :title="newsForm.documentId ? 'แก้ไขข่าวสาร' : 'เพิ่มข่าวสารใหม่'" back-label="กลับหน้ารายการ" @back="requestCloseEditor('news')">
              <template #icon><Newspaper class="size-5" /></template>
              <template #actions>
                <div class="inline-flex items-center gap-1 rounded-xl border border-current/10 bg-black/[0.03] dark:bg-white/5 p-1">
                  <button type="button" class="p-1.5 rounded-lg hover:bg-white dark:hover:bg-white/10 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed" :disabled="!newsCanUndo" title="ย้อนกลับ (Ctrl/⌘ + Z)" aria-label="ย้อนกลับ" @click="undoNews"><Undo2 class="w-4 h-4" /></button>
                  <button type="button" class="p-1.5 rounded-lg hover:bg-white dark:hover:bg-white/10 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed" :disabled="!newsCanRedo" title="ทำซ้ำ (Ctrl/⌘ + Shift + Z หรือ Ctrl + Y)" aria-label="ทำซ้ำ" @click="redoNews"><Redo2 class="w-4 h-4" /></button>
                </div>
                <ContentLanguagePicker v-model="newsLanguage" />
                <button type="button" :disabled="savingNews || newsMediaBusy || uploadingImage" class="px-3.5 py-2 rounded-xl border border-current/15 text-xs font-bold cursor-pointer hover:bg-current/5 disabled:opacity-50" @click="saveNews(false)">บันทึกฉบับร่าง</button>
                <button type="button" :disabled="savingNews || newsMediaBusy || uploadingImage" class="px-4 py-2 rounded-xl bg-[#00C864] hover:bg-[#00b359] text-[#022C22] font-bold text-xs cursor-pointer shadow-sm disabled:opacity-50 transition-colors" @click="saveNews(true)">
                  {{ savingNews ? 'กำลังบันทึก...' : 'บันทึกและเผยแพร่' }}
                </button>
              </template>
            </AdminEditorHeader>

            <div ref="newsEditorBody" data-news-editor-scroll class="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-8 lg:px-10">
              <div class="max-w-7xl mx-auto space-y-5">
                <p v-if="newsSaveError" role="alert" class="rounded-xl bg-red-500/10 border border-red-500/30 px-3.5 py-2 text-xs font-bold text-red-600 dark:text-red-400">
                  {{ newsSaveError }}
                </p>

                <div class="grid gap-5 items-start" :class="{ 'lg:grid-cols-[minmax(0,1fr)_minmax(20rem,26rem)]': newsPreviewDock }">
              <!-- Left: สารบัญ + ส่วนที่กำลังแก้ -->
              <div class="space-y-4 min-w-0">
                <ContentTranslationEditor
                  v-if="newsLanguage !== 'th'"
                  v-model="newsTranslations"
                  :language="newsLanguage"
                  :source="newsTranslationSource"
                  :disabled="savingNews"
                />
                <NewsBlockEditor
                  ref="newsBlockEditor"
                  v-show="newsLanguage === 'th'"
                  v-model="newsForm.blocks"
                  v-model:selected="newsSection"
                  :wide="!newsPreviewDock"
                  :top="newsOutlineTop"
                  :bottom="newsOutlineBottom"
                  content-label="เนื้อหาข่าว"
                  @busy="newsMediaBusy = $event"
                >
                  <template #panel="{ id }">
                    <div class="space-y-4">
                      <template v-if="id === 'cover'">
                        <div class="flex items-center gap-3">
                          <span class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300"><CreditCard class="size-5" aria-hidden="true" /></span>
                          <div class="min-w-0"><h3 class="text-lg font-extrabold leading-snug">การ์ดข่าว</h3><p class="text-xs opacity-70">รูปปก ชื่อข่าว และคำโปรย ขึ้นที่การ์ดข่าวในหน้าแรก หน้ารวมข่าว และด้านบนของหน้าข่าว</p></div>
                        </div>
                  <section class="space-y-3 rounded-2xl border border-current/10 bg-white dark:bg-[#061811] p-4 sm:p-5 shadow-2xs">
                    <h5 class="text-sm font-extrabold">รูปหน้าปก</h5>
                    <div class="flex flex-wrap items-center gap-4">
                      <label class="px-4 py-2.5 rounded-xl bg-[#00C864]/15 hover:bg-[#00C864] text-[#00A854] hover:text-white text-xs font-bold cursor-pointer flex items-center gap-2 transition-all">
                        <Upload class="w-4 h-4" />
                        <span>{{ uploadingImage ? 'กำลังอัปโหลด...' : newsForm.previewUrl ? 'เปลี่ยนรูปภาพ' : 'เลือกรูปภาพจากเครื่อง' }}</span>
                        <input type="file" accept="image/*" class="hidden" :disabled="uploadingImage" @change="onNewsImageSelect">
                      </label>
                    </div>
                    <div v-if="newsForm.previewUrl" class="flex flex-wrap items-center gap-4">
                      <div class="relative w-40 shrink-0 overflow-hidden rounded-xl border border-current/15 bg-slate-100" :style="{ aspectRatio: String(16 / 10) }"><FramedImage :src="newsForm.previewUrl" loading="eager" /></div>
                      <div class="flex flex-col items-start gap-2 text-xs font-bold">
                        <button type="button" class="rounded-xl border border-current/20 px-4 py-2.5" @click="newsFrameOpen = true">จัดตำแหน่งรูปในกรอบ</button>
                        <button v-if="newsForm.previousImage" type="button" class="rounded-xl border border-current/20 px-4 py-2.5" @click="restorePreviousImage('news')">กลับไปใช้รูปเดิม</button>
                      </div>
                    </div>
                    <AdminImageFrameDialog :open="!!pendingNewsCover || newsFrameOpen" :model-value="pendingNewsCover ? pendingNewsCoverUrl : newsForm.previewUrl" :ratio="16 / 10" ratio-label="16:10" frame-name="ปกการ์ดข่าว" where="ของรูปปกบนการ์ดข่าวในหน้าแรกและหน้ารวมข่าว" :busy="uploadingImage" :confirm-label="pendingNewsCover ? 'ใช้รูปนี้' : 'บันทึกตำแหน่ง'" @save="onNewsFrameSave" :remove-label="pendingNewsCover ? 'ลบรูปนี้' : undefined" @remove="pendingNewsCover = null; newsFrameOpen = false; imageUploadError = ''" @cancel="pendingNewsCover = null; newsFrameOpen = false; imageUploadError = ''" />
                    <p v-if="imageUploadError" role="alert" class="mt-2 text-xs text-red-600 dark:text-red-400">{{ imageUploadError }}</p>
                  </section>
                  <section class="space-y-4 rounded-2xl border border-current/10 bg-white dark:bg-[#061811] p-4 sm:p-5 shadow-2xs">
                    <h5 class="text-sm font-extrabold">ข้อความบนการ์ดข่าว</h5>
                    <div class="space-y-1.5" @focusin="newsPreviewField = 'title'">
                      <p class="flex items-center gap-2 text-xs font-bold"><span class="rounded bg-emerald-700 px-1.5 py-0.5 text-white">A</span> หัวข้อข่าว <span class="text-red-700 dark:text-red-300">(จำเป็น)</span></p>
                      <p class="text-xs opacity-75">แสดงเป็นหัวข้อใต้รูปในการ์ดข่าว</p>
                      <AdminRichTextEditor v-model="newsForm.title" no-tools :rows="1" :maxlength="200" single-line placeholder="ระบุหัวข้อข่าว..." aria-label="หัวข้อข่าว" />
                    </div>
                    <div class="space-y-1.5" @focusin="newsPreviewField = 'excerpt'">
                      <p class="flex items-center gap-2 text-xs font-bold"><span class="rounded bg-emerald-700 px-1.5 py-0.5 text-white">B</span> เนื้อหาย่อ <span class="text-red-700 dark:text-red-300">(จำเป็น)</span></p>
                      <p class="text-xs opacity-75">แสดงใต้หัวข้อบนการ์ด ก่อนผู้ชมเปิดอ่านข่าวฉบับเต็ม</p>
                      <AdminRichTextEditor v-model="newsForm.excerpt" toolbar :rows="2" placeholder="สรุปสั้น ๆ 1–2 บรรทัด" aria-label="เนื้อหาย่อข่าว" />
                    </div>
                  </section>
                      </template>
                      <template v-else-if="id === 'info'">
                        <div class="flex items-center gap-3">
                          <span class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300"><Settings2 class="size-5" aria-hidden="true" /></span>
                          <div class="min-w-0"><h3 class="text-lg font-extrabold leading-snug">หมวดหมู่ วันที่ ผู้เขียน</h3><p class="text-xs opacity-70">ข้อมูลประกอบที่แสดงบนการ์ดและด้านบนหน้าข่าว</p></div>
                        </div>
                  <section class="space-y-3 rounded-2xl border border-current/10 bg-white dark:bg-[#061811] p-4 sm:p-5 shadow-2xs">
                  <div class="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
                    <label class="block">
                      <span class="block text-sm font-bold">หมวดหมู่</span>
                      <span class="mb-1.5 block text-xs opacity-60">บนการ์ด และเหนือหัวข้อข่าว</span>
                      <select v-model="newsForm.category" class="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-black/50 border border-current/15 text-sm">
                        <option value="ข่าวประชาสัมพันธ์">ข่าวประชาสัมพันธ์</option>
                        <option value="Enterprise Software">Enterprise Software</option>
                        <option value="Service Development">Service Development</option>
                        <option value="กิจกรรมองค์กร">กิจกรรมองค์กร</option>
                      </select>
                    </label>
                    <div>
                      <span class="block text-sm font-bold">วันที่ของข่าว</span>
                      <span class="mb-1.5 block text-xs opacity-60">กดเพื่อเลือกจากปฏิทิน</span>
                      <AdminThaiDatePicker v-model="newsForm.dateText" />
                    </div>
                    <label class="block">
                      <span class="block text-sm font-bold">ชื่อผู้เขียน <span class="font-normal opacity-60">(ไม่ใส่ก็ได้)</span></span>
                      <span class="mb-1.5 block text-xs opacity-60">แสดงข้างวันที่บนหน้าข่าว</span>
                      <input v-model="newsForm.authorName" :class="detailInputCls" maxlength="150" placeholder="เช่น ฝ่ายประชาสัมพันธ์">
                    </label>
                    <label class="block">
                      <span class="block text-sm font-bold">เวลาอ่าน <span class="font-normal opacity-60">(ไม่ใส่ก็ได้)</span></span>
                      <span class="mb-1.5 block text-xs opacity-60">แสดงบนการ์ดข่าวหน้าแรก</span>
                      <input v-model="newsForm.readTime" type="text" placeholder="3 นาทีในการอ่าน" :class="detailInputCls">
                    </label>
                  </div>
                  </section>
                  <section class="space-y-1.5 rounded-2xl border border-current/10 bg-white dark:bg-[#061811] p-4 sm:p-5 shadow-2xs text-xs font-bold">
                    <h5 class="text-sm font-bold">ชื่อบนหน้าข่าว <span class="font-normal opacity-60">(ไม่ใส่ก็ได้)</span></h5>
                    <p class="text-xs font-normal opacity-60">ใส่เมื่ออยากให้หัวข้อใหญ่บนหน้าข่าวต่างจากหัวข้อบนการ์ด</p>
                    <AdminRichTextEditor v-model="newsForm.originalDetail.detailHeading" :rows="1" :maxlength="200" single-line aria-label="ชื่อบนหน้ารายละเอียด" placeholder="เว้นว่างเพื่อใช้หัวข้อข่าวจากการ์ดข่าว" />
                  </section>
                      </template>
                      <template v-else-if="id === 'seo'">
                        <div class="flex items-center gap-3">
                          <span class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300"><Search class="size-5" aria-hidden="true" /></span>
                          <div class="min-w-0"><h3 class="text-lg font-extrabold leading-snug">ลิงก์และ Google</h3><p class="text-xs opacity-70">ไม่ต้องแก้ก็ได้ ระบบตั้งให้อัตโนมัติ</p></div>
                        </div>
                  <section class="space-y-3 rounded-2xl border border-current/10 bg-white dark:bg-[#061811] p-4 sm:p-5 shadow-2xs">
                    <h5 class="text-sm font-extrabold">ลิงก์และ Google (SEO) <span class="font-normal text-xs opacity-60">(ไม่บังคับ)</span></h5>
                    <AdminFieldWhere :places="['ที่อยู่ลิงก์ของหน้า /news/…', 'ผลค้นหา Google', 'แท็บเบราว์เซอร์']" />
                    <label class="block text-xs font-bold">Slug<input v-model="newsForm.slug" :class="detailInputCls" maxlength="100" placeholder="เช่น company-news"></label>
                    <label class="block text-xs font-bold">หัวข้อ SEO<input v-model="newsForm.seoTitle" :class="detailInputCls" maxlength="120"></label>
                    <label class="block text-xs font-bold">คำอธิบาย SEO<textarea v-model="newsForm.seoDescription" :class="detailInputCls" maxlength="320" rows="2" /></label>
                  </section>
                      </template>
                    </div>
                  </template>
                </NewsBlockEditor>
              </div>

              <!-- Right: Additional Info Card + Live Preview -->
              <div class="lg:sticky lg:top-0 space-y-4 min-w-0">
                <button v-if="!showMobileNewsPreview || !newsPreviewDock" type="button" class="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full bg-emerald-800 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-950/25 hover:bg-emerald-900" :class="{ 'lg:hidden': newsPreviewDock }" aria-controls="news-editor-preview" :aria-expanded="showMobileNewsPreview" @click="openEditorPreview('news-editor-preview')"><Eye class="size-4" aria-hidden="true" />ดูตัวอย่างหน้าจริง</button>
                <div v-if="showMobileNewsPreview" class="fixed inset-0 z-40 bg-black/30 lg:hidden" aria-hidden="true" @click="showMobileNewsPreview = false" />
                <div id="news-editor-preview" class="rounded-2xl border border-emerald-950/10 bg-emerald-50 p-5 sm:p-6 space-y-4 shadow-sm dark:border-white/10 dark:bg-[#09271c] max-lg:fixed max-lg:inset-y-0 max-lg:right-0 max-lg:z-50 max-lg:w-[min(30rem,100vw)] max-lg:overflow-y-auto max-lg:rounded-none max-lg:shadow-2xl" :class="{ 'max-lg:hidden': !showMobileNewsPreview, 'lg:hidden': !newsPreviewDock }" role="region" aria-label="ตัวอย่างที่ผู้ชมจะเห็น">
                  <div class="flex items-center justify-between border-b border-current/10 pb-3">
                    <span class="text-xs font-mono font-bold uppercase tracking-wider text-[#00A854] dark:text-[#00FF88]">
                      ตัวอย่างที่ผู้ชมจะเห็น
                    </span>
                    <span class="flex items-center gap-2"><span class="text-[10px] font-mono opacity-55">{{ newsStep === 'main' ? 'NEWS CARD' : 'NEWS DETAIL' }}</span><button type="button" class="rounded-lg border border-current/15 bg-white px-2.5 py-1 text-xs font-bold dark:bg-white/10" @click="closeEditorPreview('news-editor-preview')"><span class="lg:hidden">ปิด</span><span class="max-lg:hidden">ซ่อน</span></button></span>
                  </div>

                  <!-- Step 1 Preview: Card -->
                  <div v-if="newsStep === 'main'" class="rounded-2xl overflow-hidden border border-current/10 bg-white dark:bg-[#041810] shadow-sm">
                    <div class="relative aspect-[16/10] bg-black/10 flex items-center justify-center overflow-hidden">
                      <FramedImage v-if="newsForm.previewUrl" :src="newsForm.previewUrl" />
                      <ImageIcon v-else class="w-8 h-8 opacity-30" />
                    </div>
                    <div class="p-4 space-y-2">
                      <div class="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                        <span class="px-2 py-0.5 rounded-full bg-[#00C864]/15 text-[#00A854] dark:text-[#00FF88] font-bold">{{ newsForm.category || 'ข่าวประชาสัมพันธ์' }}</span>
                        <span v-if="newsForm.dateText" class="opacity-60">{{ newsForm.dateText }}</span>
                        <span v-if="newsForm.readTime" class="opacity-60">· {{ newsForm.readTime }}</span>
                      </div>
                      <div class="space-y-1 rounded-lg p-1.5" :class="{ 'ring-2 ring-emerald-600': newsPreviewField === 'title' }">
                        <p class="text-[11px] font-bold text-emerald-800 dark:text-emerald-200">A · หัวข้อข่าว</p>
                        <h4 class="text-base font-extrabold leading-snug"><FormattedText :text="newsTranslationPreview.title || 'หัวข้อข่าวสาร...'" /></h4>
                      </div>
                      <div class="space-y-1 rounded-lg p-1.5" :class="{ 'ring-2 ring-emerald-600': newsPreviewField === 'excerpt' }">
                        <p class="text-[11px] font-bold text-emerald-800 dark:text-emerald-200">B · เนื้อหาย่อ</p>
                        <p class="text-xs opacity-75 leading-relaxed line-clamp-3"><FormattedText :text="newsTranslationPreview.excerpt || 'เนื้อหาย่อที่แสดงบนการ์ดหน้าแรก...'" /></p>
                      </div>
                    </div>
                  </div>

                  <!-- Step 2 Preview: หน้าข่าวจริง (ย่อส่วน) -->
                  <div v-else class="space-y-2">
                    <NewsBlockPreview :article="previewArticleLocalized" fit :height="1400" :focus-id="newsSection" @pick="newsBlockEditor?.select($event)" />
                    <p class="text-[11px] opacity-60">ตัวอย่างนี้ใช้หน้าเดียวกับเว็บจริง เลื่อนดูในกรอบได้ ยังไม่บันทึกจนกว่าจะกดบันทึก</p>
                  </div>
                </div>
              </div>
            </div>
              </div>
            </div>
          </div>

          <template v-else>
          <!-- Category Filter Pills & Instant Search Bar -->
          <TranslationCheckPanel :kinds="['news']" />
          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div class="flex flex-wrap items-center gap-1.5">
              <button
                v-for="cat in newsCategories"
                :key="cat"
                type="button"
                :class="[
                  'px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer',
                  newsCategoryFilter === cat ? 'bg-[#00C864] text-[#022C22]' : 'spatial-glass border border-current/10 opacity-75 hover:opacity-100'
                ]"
                @click="newsCategoryFilter = cat"
              >
                {{ cat }}
              </button>
            </div>

            <!-- Search Input -->
            <div class="relative w-full lg:w-72">
              <Search class="w-4 h-4 text-[#00C864] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                v-model="newsSearch"
                type="text"
                placeholder="ค้นหาชื่อข่าว, หมวดหมู่, วันที่..."
                class="w-full pl-9 pr-11 py-2 rounded-xl bg-white/80 dark:bg-black/50 border border-current/15 text-xs focus:outline-none focus:border-[#00C864]"
              >
              <VoiceInputButton search lang="th-TH" @transcript="newsSearch = $event" />
            </div>
          </div>

          <!-- Empty State -->
          <div
            v-if="paginatedNewsList.length === 0"
            class="p-10 rounded-2xl spatial-glass border border-current/10 text-center space-y-2"
          >
            <p class="text-sm font-bold opacity-75">ไม่พบข่าวสารที่ตรงกับเงื่อนไข</p>
            <button
              type="button"
              class="px-3.5 py-1.5 rounded-xl bg-[#00C864]/15 text-[#00A854] dark:text-[#00FF88] text-xs font-bold cursor-pointer"
              @click="newsSearch = ''; newsCategoryFilter = 'ทั้งหมด'; newsStatusFilter = 'all'"
            >
              ล้างตัวกรองทั้งหมด
            </button>
          </div>

          <!-- Compact Horizontal List Rows -->
          <div v-else class="space-y-2.5">
            <div
              v-for="item in paginatedNewsList"
              :key="item.id"
              :data-reorder-row="item.id"
              class="relative p-3.5 sm:p-4 rounded-2xl spatial-glass border border-current/10 hover:border-[#00C864]/50 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              :class="{
                'opacity-40': draggedItem?.id === item.id,
                'ring-2 ring-[#00C864] bg-[#00C864]/10': dragOverId === item.id && draggedItem?.id !== item.id
              }"
            >
              <div
                v-if="dragOverId === item.id && dropSide"
                class="pointer-events-none absolute inset-x-3 z-20 flex h-0.5 justify-center bg-emerald-600 dark:bg-emerald-400"
                :class="dropSide === 'before' ? 'top-0' : 'bottom-0'"
              >
                <span class="-translate-y-1/2 self-start rounded-full bg-emerald-800 px-3 py-1 text-xs font-bold text-white shadow-sm dark:bg-emerald-300 dark:text-emerald-950">
                  {{ dropSide === 'before' ? 'วางด้านบน' : 'วางด้านล่าง' }}
                </span>
              </div>
              <!-- Left: Compact Thumbnail + Center Details -->
              <div class="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                <!-- Drag handle: กดค้างแล้วลากเพื่อจัดลำดับ -->
                <div
                  title="กดค้างแล้วลากหรือหมุนลูกเลื่อน จากนั้นปล่อยเพื่อจัดลำดับ"
                  class="hidden sm:flex self-stretch items-center px-0.5 -ml-1 rounded-lg opacity-40 hover:opacity-100 hover:text-[#00A854] dark:hover:text-[#00FF88] transition-all select-none"
                  :class="reorderingUid ? 'cursor-not-allowed' : 'cursor-grab active:cursor-grabbing'"
                  @pointerdown="startPointerDrag($event, item, 'news')"
                  @click.stop
                >
                  <GripVertical class="w-4 h-4" />
                </div>
                <span class="grid size-8 shrink-0 place-items-center rounded-lg bg-emerald-500/10 text-sm font-bold tabular-nums text-emerald-800 dark:text-emerald-300" :aria-label="`ลำดับ ${newsList.indexOf(item) + 1}`">
                  {{ newsList.indexOf(item) + 1 }}
                </span>
                <div class="w-20 h-14 sm:w-24 sm:h-16 rounded-xl overflow-hidden bg-black/10 border border-current/10 shrink-0 grid place-items-center">
                  <img
                    v-if="item.coverImage?.url || item.fallbackImageUrl"
                    :src="resolveImage(item.coverImage, item.fallbackImageUrl)"
                    :alt="item.title"
                    class="w-full h-full object-cover transition-[filter,opacity]"
                    :class="{ 'blur-[2px] opacity-60': !item.publishedAt }"
                  >
                  <ImageIcon v-else class="w-6 h-6 opacity-40" aria-label="ไม่มีรูปปก" />
                </div>

                <div class="min-w-0 flex-1 space-y-1">
                  <h3 class="font-bold text-sm sm:text-base truncate max-w-full sm:max-w-xl">
                    <FormattedText :text="item.title" />
                  </h3>

                  <div class="text-xs opacity-75 flex flex-wrap items-center gap-2.5">
                    <span>{{ item.publishedAt ? 'เผยแพร่แล้ว' : 'ซ่อนอยู่ · ฉบับร่าง' }}</span>
                    <TranslationBadge kind="news" :id="item.documentId || String(item.id)" />
                    <span class="font-semibold text-[#00A854] dark:text-[#00FF88]">{{ item.category }}</span>
                    <span>•</span>
                    <span>{{ item.dateText }}</span>
                  </div>

                  <p class="text-xs opacity-75 line-clamp-1">
                    <FormattedText :text="item.excerpt" />
                  </p>
                </div>
              </div>

              <!-- Right: Action Buttons -->
              <div class="flex items-center justify-end gap-2 shrink-0">
                <button
                  type="button"
                  title="เลื่อนขึ้น"
                  class="p-2 rounded-xl bg-current/5 hover:bg-[#00C864]/15 text-current hover:text-[#00A854] dark:hover:text-[#00FF88] transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-current/5"
                  :disabled="reorderingUid !== null || visibilityChange !== null || filteredNewsList[0]?.id === item.id"
                  @click="moveItem('api::news-article.news-article', reorderLists.news, filteredNewsList, item, -1)"
                >
                  <ArrowUp class="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="เลื่อนลง"
                  class="p-2 rounded-xl bg-current/5 hover:bg-[#00C864]/15 text-current hover:text-[#00A854] dark:hover:text-[#00FF88] transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-current/5"
                  :disabled="reorderingUid !== null || visibilityChange !== null || filteredNewsList[filteredNewsList.length - 1]?.id === item.id"
                  @click="moveItem('api::news-article.news-article', reorderLists.news, filteredNewsList, item, 1)"
                >
                  <ArrowDown class="w-4 h-4" />
                </button>
                <button
                  type="button"
                  :title="item.publishedAt ? 'ซ่อนข่าวจากเว็บ' : 'เผยแพร่ข่าว'"
                  :aria-label="item.publishedAt ? 'ซ่อนข่าวจากเว็บ' : 'เผยแพร่ข่าว'"
                  :disabled="reorderingUid !== null || visibilityChange !== null"
                  :aria-busy="visibilityChange?.kind === 'news' && visibilityChange.id === (item.documentId || item.id)"
                  class="p-2 rounded-xl hover:bg-current/10 focus-visible:ring-2 focus-visible:ring-emerald-500 transition-colors cursor-pointer disabled:cursor-wait disabled:opacity-50"
                  :class="item.publishedAt ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-500 dark:text-slate-400'"
                  @click="toggleVisibility('news', item)"
                >
                  <BrandIcon name="eye" v-if="item.publishedAt" class="w-4 h-4" aria-hidden="true" />
                  <BrandIcon name="eye-off" v-else class="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  title="แก้ไขข่าว"
                  class="inline-flex items-center gap-1.5 p-2 rounded-xl bg-[#00C864]/15 hover:bg-[#00C864] text-[#008449] dark:text-[#00FF88] hover:text-white text-xs font-bold transition-all cursor-pointer"
                  @click="navigateToEditor('news', item)"
                >
                  <BrandIcon name="edit" class="w-4 h-4" />
                  แก้ไข
                </button>
                <button
                  type="button"
                  title="ลบข่าว"
                  class="p-2 rounded-xl bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white transition-all cursor-pointer"
                  @click="deleteEntry('api::news-article.news-article', item, loadNewsPage)"
                >
                  <BrandIcon name="trash" class="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <!-- Pagination Bar -->
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 text-xs">
            <div class="flex items-center gap-2 opacity-75">
              <span>แสดง {{ paginatedNewsList.length }} จากทั้งหมด {{ newsTotal }} รายการ</span>
              <span>•</span>
              <label class="flex items-center gap-1.5">
                <span>แสดงต่อหน้า:</span>
                <select
                  v-model.number="newsPageSize"
                  class="px-2 py-1 rounded-lg bg-white/80 dark:bg-black/50 border border-current/15 font-bold cursor-pointer"
                >
                  <option :value="10">10</option>
                  <option :value="15">15</option>
                  <option :value="20">20</option>
                </select>
              </label>
            </div>

            <div class="flex items-center gap-1.5 self-end sm:self-auto">
              <button
                type="button"
                :disabled="newsPage <= 1"
                class="px-3 py-1.5 rounded-xl spatial-glass border border-current/15 font-bold disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                @click="newsPage--"
              >
                &lt; ก่อนหน้า
              </button>
              <span class="px-3 py-1.5 font-bold">
                หน้า {{ newsPage }} / {{ newsTotalPages }}
              </span>
              <button
                type="button"
                :disabled="newsPage >= newsTotalPages"
                class="px-3 py-1.5 rounded-xl spatial-glass border border-current/15 font-bold disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                @click="newsPage++"
              >
                ถัดไป &gt;
              </button>
            </div>
          </div>
          </template>
        </div>

        <!-- =====================================================
             TAB 4: PRODUCTS MANAGEMENT (Compact List Layout)
        ====================================================== -->
        <InquiryEmailTemplateEditor v-if="activeTab === 'email-template' && isAdminSystem" ref="emailTemplateEditor" @back="returnFromSectionEditor" />
        <AdminTrash v-if="activeTab === 'trash'" :class="adminListContent" ref="trashEditor" @restored="refreshRestoredCollection" />

        <div v-if="isDirectoryList" :class="[adminListContent, 'space-y-5']">
          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div role="group" :aria-label="'กรองหน้า' + directoryLabel" class="flex flex-wrap items-center gap-1.5">
              <button v-for="option in [{ id: 'all', label: 'ทั้งหมด' }, { id: 'published', label: 'แสดงบนเว็บ' }, { id: 'draft', label: 'ซ่อนจากเว็บ' }] as const" :key="option.id" type="button"
                :aria-pressed="contactFilter === option.id" class="rounded-xl px-3.5 py-1.5 text-xs font-bold"
                :class="contactFilter === option.id ? 'bg-[#00C864] text-[#022C22]' : 'spatial-glass border border-current/10 opacity-75 hover:opacity-100'"
                @click="contactFilter = option.id">{{ option.label }}</button>
            </div>
            <div class="relative block w-full lg:w-72">
              <Search class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#00C864]" aria-hidden="true" />
              <input v-model="contactPageSearch" type="search" :aria-label="'ค้นหาหน้า' + directoryLabel" placeholder="ค้นหาชื่อหน้าหรือ URL..." class="w-full pl-9 pr-11 py-2 rounded-xl bg-white/80 dark:bg-black/50 border border-current/15 text-xs focus:outline-none focus:border-[#00C864]">
              <VoiceInputButton search lang="th-TH" @transcript="contactPageSearch = $event" />
            </div>
          </div>
          <p v-if="contactError" role="alert" class="rounded-xl bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300">{{ contactError }}</p>
          <p v-if="contactPending" role="status" class="text-xs">กำลังบันทึกการเปลี่ยนแปลง…</p>
          <p v-if="!filteredContactPages.length" class="rounded-2xl spatial-glass border border-current/10 p-10 text-center text-sm font-bold opacity-75" role="status">ไม่พบหน้าที่ตรงกับคำค้น</p>
          <ul v-else class="space-y-3">
            <li
              v-for="(page, index) in visibleContactPages"
              :key="page.href"
              :data-reorder-row="page.href"
              :class="[adminCatalogRow, {
                'opacity-40': draggedContactHref === page.href,
                'ring-2 ring-[#00C864] bg-[#00C864]/10': dragOverContactHref === page.href && draggedContactHref !== page.href
              }]"
            >
              <div
                v-if="dragOverContactHref === page.href && dropSide"
                class="pointer-events-none absolute inset-x-3 z-20 flex h-0.5 justify-center bg-emerald-600 dark:bg-emerald-400"
                :class="dropSide === 'before' ? 'top-0' : 'bottom-0'"
              >
                <span class="-translate-y-1/2 self-start rounded-full bg-emerald-800 px-3 py-1 text-xs font-bold text-white shadow-sm dark:bg-emerald-300 dark:text-emerald-950">
                  {{ dropSide === 'before' ? 'วางด้านบน' : 'วางด้านล่าง' }}
                </span>
              </div>
              <div class="flex min-w-0 flex-1 items-start gap-3.5 sm:items-center">
                <div
                  title="กดค้างแล้วลากขึ้นลง จากนั้นปล่อยเพื่อจัดลำดับ"
                  class="hidden sm:flex self-stretch items-center px-1.5 -ml-1 rounded-lg opacity-50 hover:opacity-100 hover:text-[#00A854] dark:hover:text-[#00FF88] transition-all select-none touch-none"
                  :class="contactPending ? 'cursor-not-allowed' : 'cursor-grab active:cursor-grabbing'"
                  @pointerdown="startPointerDrag($event, page, 'contact')"
                  @click.stop
                >
                  <GripVertical class="size-4" aria-hidden="true" />
                </div>
                <span :class="adminCatalogNumber" :aria-label="'ลำดับ ' + (contactPages.indexOf(page) + 1)">{{ contactPages.indexOf(page) + 1 }}</span>
                <div class="relative group/thumb shrink-0">
                  <label
                    :title="uploadingImage || contactPending ? 'กำลังอัปโหลด...' : 'คลิกเพื่ออัปโหลดรูปการ์ดหน้านี้'"
                    :class="[adminCatalogThumbnail, 'relative grid place-items-center text-emerald-800 dark:text-emerald-200 cursor-pointer']"
                  >
                    <FramedImage v-if="pageThumbnails[page.href]" :src="pageThumbnails[page.href]" :alt="page.title" />
                    <component v-else :is="page.tab === 'contact-location' ? MapPin : page.tab === 'contact' ? MessageSquare : FileText" class="size-6" aria-hidden="true" />
                    <span class="absolute inset-0 flex flex-col items-center justify-center bg-black/55 text-[10px] font-bold text-white opacity-0 transition-opacity group-hover/thumb:opacity-100">
                      <span>{{ pageThumbnails[page.href] ? 'เปลี่ยนรูป' : 'ใส่รูป' }}</span>
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      class="hidden"
                      :disabled="contactPending || uploadingImage"
                      @change="uploadContactPageCover(page, $event)"
                    />
                  </label>
                  <button
                    v-if="contactDirectoryState.coverImages?.[page.href]"
                    type="button"
                    title="ลบรูปการ์ดที่ตั้งไว้"
                    aria-label="ลบรูปการ์ดที่ตั้งไว้"
                    class="absolute -right-1.5 -top-1.5 z-10 grid size-5 place-items-center rounded-full bg-red-600 text-[10px] font-bold text-white shadow hover:bg-red-700 cursor-pointer"
                    @click.stop="clearContactPageCover(page)"
                  >
                    ×
                  </button>
                </div>
                <div class="min-w-0 flex-1 space-y-1">
                  <h2 class="break-words text-sm font-bold sm:text-base"><FormattedText :text="page.title" /></h2>
                  <p class="flex flex-wrap items-center gap-x-2 text-xs">
                    <span class="opacity-75">{{ page.published ? 'แสดงบนเว็บ' : 'ซ่อนจากเว็บ' }}</span>
                    <a v-if="page.published" :href="page.href" target="_blank" rel="noopener" class="break-all font-semibold text-[#00A854] hover:underline dark:text-[#00FF88]">{{ page.href }}</a>
                    <span v-else class="break-all opacity-75">{{ page.href }}</span>
                  </p>
                  <p class="text-xs opacity-75">{{ page.description }}</p>
                  <AdminImageFramePicker v-if="pageThumbnails[page.href]" :ref="(el: any) => contactFramePickers[page.href] = el" :model-value="pageThumbnails[page.href]" :ratio="16 / 10" ratio-label="16:10" frame-name="รูปการ์ดของหน้านี้" where="ของการ์ดในหน้าหัวข้อ (หน้า /about และหน้ารวมของหัวข้อ)" :disabled="contactPending" @update:model-value="url => changeContactPage({ action: 'set-cover', href: page.href, imageUrl: url })" />
                </div>
              </div>
              <div class="flex shrink-0 items-center justify-end gap-2">
                <button type="button" :disabled="contactPending || index === 0 && contactPageNumber === 1" aria-label="เลื่อนขึ้น" title="เลื่อนขึ้น" class="rounded-xl p-2 hover:bg-current/10 disabled:opacity-30"
                  @click="reorderContactPage(page.href, filteredContactPages[(contactPageNumber - 1) * contactPageSize + index - 1]?.href ?? '')"><ArrowUp class="size-4" /></button>
                <button type="button" :disabled="contactPending || (contactPageNumber - 1) * contactPageSize + index >= filteredContactPages.length - 1" aria-label="เลื่อนลง" title="เลื่อนลง" class="rounded-xl p-2 hover:bg-current/10 disabled:opacity-30"
                  @click="reorderContactPage(page.href, filteredContactPages[(contactPageNumber - 1) * contactPageSize + index + 1]?.href ?? '')"><ArrowDown class="size-4" /></button>
                <button type="button" :disabled="contactPending" :title="page.published ? 'ซ่อนจากเว็บ' : 'แสดงบนเว็บ'" :aria-label="(page.published ? 'ซ่อนจากเว็บ ' : 'แสดงบนเว็บ ') + page.title" class="rounded-xl p-2 text-emerald-700 transition-colors hover:bg-current/10 focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:opacity-50 dark:text-emerald-300"
                  @click="toggleContactPageVisibility(page)">
                  <BrandIcon :name="page.published ? 'eye' : 'eye-off'" class="size-4" aria-hidden="true" />
                </button>
                <NuxtLink :to="{ path: adminPath, query: { tab: page.tab, slug: page.slug || undefined } }" title="แก้ไข" :aria-label="'แก้ไข ' + page.title" class="inline-flex items-center gap-1.5 rounded-xl bg-[#00C864]/15 p-2 text-xs font-bold text-[#008449] transition-colors hover:bg-[#00C864] hover:text-white focus-visible:ring-2 focus-visible:ring-emerald-500 dark:text-[#00FF88]">
                  <BrandIcon name="edit" class="size-4" aria-hidden="true" />
                  แก้ไข
                </NuxtLink>
                <button type="button" :disabled="contactPending" title="ย้ายลงถังขยะ" :aria-label="'ย้ายลงถังขยะ ' + page.title" class="rounded-xl bg-red-500/10 p-2 text-red-600 hover:bg-red-500 hover:text-white disabled:opacity-50" @click="deleteContactPage(page)">
                  <BrandIcon name="trash" class="size-4" aria-hidden="true" />
                </button>
              </div>
            </li>
          </ul>
          <div class="flex flex-wrap items-center justify-between gap-3 text-xs">
            <span>แสดง {{ visibleContactPages.length }} จากทั้งหมด {{ filteredContactPages.length }} รายการ</span>
            <div class="flex flex-wrap items-center gap-2">
              <label>แสดงต่อหน้า <select v-model.number="contactPageSize" class="rounded-lg border border-current/15 bg-transparent px-2 py-1"><option :value="10">10</option><option :value="20">20</option><option :value="50">50</option></select></label>
              <button type="button" :disabled="contactPageNumber <= 1" class="rounded-lg border border-current/15 px-2 py-1 disabled:opacity-40" @click="contactPageNumber--">ก่อนหน้า</button>
              <span>{{ contactPageNumber }} / {{ contactPageCount }}</span>
              <button type="button" :disabled="contactPageNumber >= contactPageCount" class="rounded-lg border border-current/15 px-2 py-1 disabled:opacity-40" @click="contactPageNumber++">ถัดไป</button>
            </div>
          </div>
          <dialog ref="newContactDialog" aria-labelledby="new-contact-page-title" class="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-5 text-[#022C22] shadow-xl backdrop:bg-black/50 dark:bg-[#061811] dark:text-white" @cancel="contactPending && $event.preventDefault()">
            <form class="space-y-4" @submit.prevent="createContactPage">
              <h2 id="new-contact-page-title" class="text-lg font-extrabold">{{ activeTab === 'topic' ? 'เพิ่มรายการใหม่ในเมนูนี้' : directorySection === 'website' ? 'เพิ่มหัวข้อเว็บไซต์' : 'เพิ่มหน้า' + directoryLabel }}</h2>
              <label class="block text-sm font-bold">ชื่อหน้า<input v-model="newContactTitle" required maxlength="200" class="mt-1 w-full rounded-xl border border-current/20 bg-transparent p-2" placeholder="เช่น ทดลอง หรือ ผลงานของเรา"></label>
              <p v-if="contactError" role="alert" class="text-sm text-red-700 dark:text-red-300">{{ contactError }}</p>
              <div class="flex justify-end gap-2">
                <button type="button" :disabled="contactPending" class="rounded-xl px-3 py-2 text-xs font-bold" @click="newContactDialog?.close()">ยกเลิก</button>
                <button type="submit" :disabled="contactPending" class="rounded-xl bg-[#00C864] px-3.5 py-2 text-xs font-bold text-[#022C22] hover:bg-[#00b359] disabled:opacity-50 cursor-pointer">{{ contactPending ? 'กำลังสร้าง…' : 'สร้างฉบับร่าง' }}</button>
              </div>
            </form>
          </dialog>
        </div>

        <ContactPageEditor v-if="activeTab === 'contact'" ref="contactEditor" @back="returnFromSectionEditor" />

        <LocationPageEditor v-if="activeTab === 'contact-location'" ref="locationEditor" @back="returnFromSectionEditor" />

        <NavbarMenuEditor v-if="activeTab === 'navbar'" ref="navbarEditor" @back="returnFromSectionEditor" @saved="refreshNavbarSidebar" />

        <CustomPageEditor
          v-if="activeTab === 'custom-page' && activeCustomPageSlug"
          ref="customPageEditor"
          :slug="activeCustomPageSlug"
          :default-title="activeCustomPageTitle"
          :public-url="activeCustomPagePublicUrl"
          :history-layout="Boolean(activeCustomPageParentTopic)"
          :navbar-items="navbarConfigState.items"
          @back="editorDirectoryTab ? returnFromSectionEditor() : activeCustomPageParentTopic ? router.push({ path: adminPath, query: { tab: 'topic', slug: activeCustomPageParentTopic } }) : goTab('dashboard')"
        />

        <SiteCoverEditor v-if="activeTab === 'site-cover'" ref="siteCoverEditor" />

        <HistoryPageEditor v-if="activeTab === 'history'" ref="historyEditor" @back="returnFromSectionEditor" />

        <PolicyPageEditor v-if="activeTab === 'about-policy'" ref="policyEditor" @back="returnFromSectionEditor" />

        <ValuesPageEditor v-if="activeTab === 'about-values'" ref="valuesEditor" @back="returnFromSectionEditor" />

        <OrganizationPageEditor v-if="activeTab === 'about-organization'" ref="organizationEditor" @back="returnFromSectionEditor" />

        <CareersPageEditor v-if="activeTab === 'about-careers'" ref="careersEditor" @back="returnFromSectionEditor" />

        <PdpaPageEditor v-if="activeTab === 'about-pdpa'" ref="pdpaEditor" @back="returnFromSectionEditor" />

        <CookiePolicyPageEditor v-if="activeTab === 'about-cookie-policy'" ref="cookiePolicyEditor" @back="returnFromSectionEditor" />

        <!-- =====================================================
             TAB 5: ADMIN USERS MANAGEMENT (adminsystem ONLY)
        ====================================================== -->
        <div v-if="activeTab === 'users' && isAdminSystem" :class="[adminListContent, 'space-y-6']">
          <!-- Pending Access Requests (Google Auth waiting for role) -->
          <div
            v-if="pendingUsersList.length > 0"
            class="spatial-glass rounded-3xl p-6 border border-amber-500/35 bg-amber-500/[0.04] space-y-4"
          >
            <h2 class="text-base font-extrabold flex items-center gap-2 text-amber-600 dark:text-amber-400">
              <BrandIcon name="clock" class="w-4 h-4" />
              <span>คำขอรอการอนุมัติสิทธิ์ ({{ pendingUsersList.length }})</span>
            </h2>
            <div class="space-y-3">
              <div
                v-for="u in pendingUsersList"
                :key="u.id"
                class="p-4 rounded-2xl bg-white/60 dark:bg-black/30 border border-amber-500/25 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div class="space-y-1 min-w-0">
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="font-bold text-sm">{{ u.email }}</span>
                    <span class="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                      pending
                    </span>
                  </div>
                  <div class="text-xs opacity-70">
                    {{ u.firstname }} {{ u.lastname }}
                  </div>
                </div>

                <div class="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    class="px-3.5 py-2 rounded-xl bg-[#00C864] text-[#022C22] dark:bg-[#00FF88] dark:text-[#020806] hover:opacity-90 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    @click="updateAdminUserRole(u, 'admin')"
                  >
                    <BrandIcon name="check" class="w-3.5 h-3.5" />
                    <span>อนุมัติเป็น Admin</span>
                  </button>
                  <button
                    type="button"
                    class="px-3.5 py-2 rounded-xl bg-emerald-700/15 text-emerald-700 dark:bg-[#00FF88]/15 dark:text-[#00FF88] hover:bg-emerald-700/25 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    @click="updateAdminUserRole(u, 'adminsystem')"
                  >
                    <BrandIcon name="shield" class="w-3.5 h-3.5" />
                    <span>อนุมัติเป็น SystemAdmin</span>
                  </button>
                  <button
                    type="button"
                    class="px-3 py-2 rounded-xl bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                    @click="deleteAdminUser(u)"
                  >
                    <BrandIcon name="trash" class="w-3.5 h-3.5" />
                    <span>ปฏิเสธ/ลบ</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Existing Admin Accounts List -->
          <div class="space-y-4 rounded-2xl border border-current/10 bg-white p-4 shadow-sm dark:bg-[#061811] sm:p-6">
            <h2 class="flex items-center gap-2 border-b border-current/10 pb-4 text-base font-extrabold">
              <BrandIcon name="people" class="w-4 h-4 text-[#00C864] dark:text-[#00FF88]" />
              <span>รายชื่อผู้ดูแลทั้งหมด ({{ approvedUsersList.length }})</span>
            </h2>
            <div class="space-y-3">
              <div
                v-for="u in approvedUsersList"
                :key="u.id"
                class="flex flex-col justify-between gap-3 rounded-xl border border-current/10 bg-black/[0.02] p-4 dark:bg-white/[0.03] xl:flex-row xl:items-center"
              >
                <div class="space-y-1 min-w-0">
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="break-all text-sm font-bold">{{ u.email }}</span>
                    <span
                      :class="[
                        'px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold',
                        u.role === 'adminsystem'
                          ? 'bg-[#00C864]/20 text-[#00A854] dark:text-[#00FF88] border border-[#00C864]/40'
                          : 'bg-slate-200/80 text-slate-700 dark:bg-white/10 dark:text-slate-200'
                      ]"
                    >
                      {{ u.role === 'adminsystem' ? 'SystemAdmin' : 'Admin' }}
                    </span>
                    <span v-if="u.id === currentUser?.id" class="text-[10px] font-mono opacity-60">(คุณ)</span>
                  </div>
                  <div class="text-xs opacity-65">
                    {{ u.firstname }} {{ u.lastname }}
                  </div>
                </div>

                <div class="flex flex-wrap items-center gap-2">
                  <!-- Role Switcher -->
                  <select
                    :value="u.role"
                    :disabled="u.id === currentUser?.id"
                    aria-label="สิทธิ์การใช้งาน"
                    class="min-h-9 rounded-lg border border-current/15 bg-white px-3 text-xs font-semibold disabled:opacity-50 dark:bg-black/40"
                    @change="updateAdminUserRole(u, ($event.target as HTMLSelectElement).value as 'admin' | 'adminsystem')"
                  >
                    <option value="admin">Admin</option>
                    <option value="adminsystem">SystemAdmin</option>
                  </select>

                  <!-- Change Password -->
                  <div class="flex min-w-0 max-w-full items-center gap-2">
                    <input
                      v-model="userPasswordDraft[u.id]"
                      type="password"
                      placeholder="รหัสผ่านใหม่..."
                      aria-label="รหัสผ่านใหม่"
                      class="min-h-9 w-32 min-w-0 rounded-lg border border-current/15 bg-white px-3 text-xs focus:border-[#00C864] dark:bg-black/40"
                    >
                    <button
                      type="button"
                      title="เปลี่ยนรหัสผ่าน"
                      class="flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-emerald-700/20 bg-emerald-700/10 px-3 text-xs font-bold text-emerald-800 transition-colors hover:bg-emerald-700/20 dark:text-emerald-300"
                      @click="updateAdminUserPassword(u)"
                    >
                      <KeyRound class="w-3.5 h-3.5" />
                      <span>บันทึกรหัส</span>
                    </button>
                  </div>

                  <!-- Delete User -->
                  <button
                    type="button"
                    :disabled="u.id === currentUser?.id"
                    title="ลบบัญชี"
                    class="p-2 rounded-xl text-red-600 dark:text-red-400 hover:bg-red-500/15 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed transition-colors"
                    @click="deleteAdminUser(u)"
                  >
                    <BrandIcon name="trash" class="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-if="activeTab === 'products'" :class="productModalOpen ? 'flex-1 min-h-0 flex flex-col' : [adminListContent, 'space-y-5']">
          <!-- Full-page Product Workspace Editor -->
          <div v-if="productModalOpen" class="relative flex-1 min-h-0 flex flex-col" :aria-busy="savingProduct || uploadingImage || loadingProductImage">
            <OperationLoadingOverlay :message="savingProduct ? 'กำลังบันทึกสินค้า…' : uploadingImage ? 'กำลังอัปโหลดรูปสินค้า…' : loadingProductImage ? 'กำลังเปิดรูปเดิม…' : ''" />

            <AdminEditorHeader notifications split-scroll section="สินค้าและบริการ" :title="productForm.documentId ? 'แก้ไขสินค้าและบริการ' : 'เพิ่มสินค้าและบริการใหม่'" back-label="กลับหน้ารายการ" @back="closeProductModal">
              <template #icon><Box class="size-5" /></template>
              <template #actions>
                <div class="inline-flex items-center gap-1 rounded-xl border border-current/10 bg-black/[0.03] dark:bg-white/5 p-1">
                  <button type="button" class="p-1.5 rounded-lg hover:bg-white dark:hover:bg-white/10 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed" :disabled="!productCanUndo" title="ย้อนกลับ (Ctrl/⌘ + Z)" aria-label="ย้อนกลับ" @click="undoProduct"><Undo2 class="w-4 h-4" /></button>
                  <button type="button" class="p-1.5 rounded-lg hover:bg-white dark:hover:bg-white/10 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed" :disabled="!productCanRedo" title="ทำซ้ำ (Ctrl/⌘ + Shift + Z หรือ Ctrl + Y)" aria-label="ทำซ้ำ" @click="redoProduct"><Redo2 class="w-4 h-4" /></button>
                </div>
                <ContentLanguagePicker v-model="productLanguage" />
                <label class="inline-flex items-center gap-2 rounded-xl border border-current/15 px-3 py-2 text-xs font-bold cursor-pointer" title="ติ๊กเพื่อให้สินค้านี้แสดงบนหน้าเว็บ">
                  <input v-model="productForm.visibleOnSite" type="checkbox" role="switch" :disabled="savingProduct" class="size-4 accent-emerald-600">
                  แสดงบนเว็บ
                </label>
                <button type="button" :disabled="savingProduct || productMediaBusy || uploadingImage" class="px-4 py-2 rounded-xl bg-[#00C864] hover:bg-[#00b359] text-[#022C22] font-bold text-xs cursor-pointer shadow-sm disabled:opacity-50 transition-colors" @click="saveProduct(productForm.visibleOnSite)">
                  {{ savingProduct ? 'กำลังบันทึก...' : 'บันทึกสินค้า' }}
                </button>
              </template>
              </AdminEditorHeader>

            <div ref="productEditorBody" data-news-editor-scroll class="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-8 lg:px-10">
              <div class="max-w-7xl mx-auto space-y-5">
                <p v-if="productSaveError" role="alert" class="rounded-xl bg-red-500/10 border border-red-500/30 px-3.5 py-2 text-xs font-bold text-red-600 dark:text-red-400">
                  {{ productSaveError }}
                </p>

                <div class="grid gap-5 items-start" :class="{ 'lg:grid-cols-[minmax(0,1fr)_minmax(20rem,26rem)]': productPreviewDock }">
              <!-- Left: สารบัญ + ส่วนที่กำลังแก้ -->
              <div class="space-y-4 min-w-0">
                <ContentTranslationEditor
                  v-if="productLanguage !== 'th'"
                  v-model="productTranslations"
                  :language="productLanguage"
                  :source="productTranslationSource"
                  :disabled="savingProduct"
                />
                <NewsBlockEditor
                  ref="productBlockEditor"
                  v-show="productLanguage === 'th'"
                  v-model="productForm.blocks"
                  v-model:selected="productSection"
                  :wide="!productPreviewDock"
                  :create-block="type => blankProductSection(type === 'image' ? 'gallery' : type)"
                  :top="productOutlineTop"
                  :before-blocks="{ id: 'detail-cover', icon: 'card', label: 'รูปหลักหน้ารายละเอียด' }"
                  :bottom="productOutlineBottom"
                  top-label="การ์ดแคตตาล็อก"
                  content-label="หน้ารายละเอียดสินค้า"
                  @busy="productMediaBusy = $event"
                >
                  <template #before-blocks>
                    <section class="space-y-3 rounded-2xl border border-current/10 bg-white p-4 sm:p-5 dark:bg-[#061811]" @focusin="productSection = 'detail-cover'">
                      <h4 class="font-extrabold">รูปหลักหน้ารายละเอียด <span class="text-xs font-normal opacity-70">(ไม่บังคับ)</span></h4>
                      <p class="text-xs opacity-75">แสดงใต้หัวข้อสินค้าบนหน้าเว็บ แนะนำรูปแนวนอน 1800 × 800 พิกเซล</p>
                      <div class="relative grid aspect-[9/4] place-items-center overflow-hidden rounded-xl border border-current/10 bg-current/5">
                        <FramedImage v-if="productDetailCover" :src="productDetailCover" alt="ตัวอย่างรูปหลักหน้ารายละเอียด" default-fit="contain" loading="eager" />
                        <p v-else class="px-3 text-center text-xs opacity-75">ยังไม่มีรูปหลัก หน้าเว็บจะข้ามส่วนนี้</p>
                      </div>
                      <div class="flex flex-wrap items-center gap-3">
                        <label class="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-500/15 px-4 py-2.5 text-xs font-bold focus-within:ring-2 focus-within:ring-emerald-600">
                          <Upload class="size-4" aria-hidden="true" />
                          {{ productDetailCover ? 'เปลี่ยนรูปหลัก' : 'เลือกรูปหลัก' }}
                          <input type="file" accept="image/*" class="sr-only" :disabled="uploadingImage || savingProduct || loadingProductImage" @change="selectProductDetailCover">
                        </label>
                        <button v-if="productDetailCover" type="button" class="rounded-xl border border-current/15 px-4 py-2.5 text-xs font-bold disabled:opacity-50" :disabled="uploadingImage || savingProduct" @click="productDetailFrameOpen = true">จัดตำแหน่งรูปในกรอบ</button>
                        <button v-if="productDetailCover" type="button" class="rounded-xl border border-current/15 px-4 py-2.5 text-xs font-bold text-red-600 disabled:opacity-50" :disabled="uploadingImage || savingProduct || loadingProductImage" @click="removeProductDetailCover">นำรูปออก</button>
                      </div>
                      <AdminImageFrameDialog :open="!!pendingProductDetailCover || productDetailFrameOpen" :model-value="pendingProductDetailCover ? pendingProductDetailCoverUrl : productDetailCover" :ratio="9 / 4" ratio-label="9:4 แนวนอน" frame-name="รูปหลักหน้ารายละเอียดสินค้า" where="ของรูปหลักใต้หัวข้อในหน้ารายละเอียดสินค้า" default-fit="contain" :busy="uploadingImage" :confirm-label="pendingProductDetailCover ? 'ใช้รูปนี้' : 'บันทึกตำแหน่ง'" @save="onProductDetailFrameSave" remove-label="ลบรูปนี้" @remove="pendingProductDetailCover = null; productDetailFrameOpen = false; imageUploadError = ''; removeProductDetailCover()" @cancel="pendingProductDetailCover = null; productDetailFrameOpen = false; imageUploadError = ''" />
                      <p v-if="imageUploadError && productSection === 'detail-cover'" role="alert" class="text-xs text-red-600">{{ imageUploadError }}</p>
                    </section>
                  </template>
                  <template #panel="{ id }">
                    <div class="space-y-4">
                      <template v-if="id === 'image'">
                        <div class="flex items-center gap-3">
                          <span class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300"><ImageIcon class="size-5" aria-hidden="true" /></span>
                          <div class="min-w-0"><h3 class="text-lg font-extrabold leading-snug">รูปการ์ดสินค้า</h3><p class="text-xs opacity-70">แสดงบนการ์ดในหน้าแรกและหน้ารวมสินค้า</p></div>
                        </div>
                  <section class="space-y-4 rounded-2xl border border-current/10 bg-white dark:bg-[#061811] p-4 sm:p-5 shadow-2xs focus-within:border-emerald-600">
                    <div class="flex flex-wrap items-center gap-4">
                      <label class="px-4 py-2.5 rounded-xl bg-[#00C864]/15 hover:bg-[#00C864] text-[#00A854] hover:text-white text-xs font-bold cursor-pointer flex items-center gap-2 transition-all">
                        <Upload class="w-4 h-4" />
                        <span>{{ uploadingImage ? 'กำลังอัปโหลด...' : productForm.previewUrl ? 'เปลี่ยนรูปภาพ' : 'เลือกรูปภาพจากเครื่อง' }}</span>
                        <input type="file" accept="image/*" class="hidden" :disabled="uploadingImage || loadingProductImage" @change="onProductImageSelect">
                      </label>
                    </div>
                    <div v-if="productForm.previewUrl" class="flex flex-wrap items-center gap-4">
                      <div class="relative w-32 shrink-0 overflow-hidden rounded-xl border border-current/15 bg-slate-100" :style="{ aspectRatio: String(23 / 25) }"><FramedImage :src="productForm.previewUrl" loading="eager" /></div>
                      <div class="flex flex-col items-start gap-2 text-xs font-bold">
                        <button type="button" class="rounded-xl border border-current/20 px-4 py-2.5" @click="productFrameOpen = true">จัดตำแหน่งรูปในกรอบ</button>
                        <button v-if="productForm.previousImage" type="button" class="rounded-xl border border-current/20 px-4 py-2.5" @click="restorePreviousImage('product')">กลับไปใช้รูปเดิม</button>
                      </div>
                    </div>
                    <AdminImageFrameDialog :open="!!pendingProductImage || productFrameOpen" :model-value="pendingProductImage ? pendingProductImageUrl : productForm.previewUrl" :ratio="23 / 25" ratio-label="23:25 เกือบจัตุรัส" frame-name="รูปการ์ดสินค้า" where="ของรูปบนการ์ดสินค้าในหน้าแรกและหน้ารวมสินค้า" :busy="uploadingImage" :confirm-label="pendingProductImage ? 'ใช้รูปนี้' : 'บันทึกตำแหน่ง'" @save="onProductFrameSave" :remove-label="pendingProductImage ? 'ลบรูปนี้' : undefined" @remove="pendingProductImage = null; productFrameOpen = false; imageUploadError = ''" @cancel="pendingProductImage = null; productFrameOpen = false; imageUploadError = ''" />
                    <p v-if="imageUploadError" role="alert" class="mt-2 text-xs text-red-600 dark:text-red-400">{{ imageUploadError }}</p>
                  </section>
                      </template>
                      <template v-else-if="id === 'card'">
                        <div class="flex items-center gap-3">
                          <span class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300"><CreditCard class="size-5" aria-hidden="true" /></span>
                          <div class="min-w-0"><h3 class="text-lg font-extrabold leading-snug">ข้อความบนการ์ด</h3><p class="text-xs opacity-70">ชื่อ หมวดหมู่ และคำอธิบายย่อบนการ์ดแคตตาล็อก</p></div>
                        </div>
                  <section class="space-y-4 rounded-2xl border border-current/10 bg-white dark:bg-[#061811] p-4 sm:p-5 shadow-2xs focus-within:border-emerald-600">
                  <div class="group rounded-lg p-2 focus-within:bg-emerald-500/10 focus-within:ring-2 focus-within:ring-emerald-600">
                    <div class="mb-2 flex flex-wrap items-center gap-2 text-sm font-bold">ชื่อสินค้า / บริการ (จำเป็น) <span aria-hidden="true" class="hidden rounded bg-emerald-500/15 px-2 py-0.5 text-xs group-focus-within:inline">กำลังแก้ไข</span></div>
                    <p class="mb-1.5 text-xs opacity-75">แสดงเป็นชื่อใหญ่บนการ์ดสินค้า และเป็นหัวข้อบนสุดของหน้ารายละเอียดสินค้า</p>
                    <AdminRichTextEditor v-if="productNameParts" v-model="productNameMain" no-tools :rows="1" :maxlength="200" single-line placeholder="เช่น Regist.ai" aria-label="ชื่อสินค้า / บริการ" />
                    <AdminRichTextEditor v-else v-model="productForm.name" toolbar v-model:paragraph-format="productCardTitleFormat" :rows="1" :maxlength="200" single-line placeholder="เช่น Regist.ai" aria-label="ชื่อสินค้า / บริการ" />
                    <template v-if="productNameParts">
                      <div class="mb-1.5 mt-4 text-sm font-bold">บรรทัดเล็กใต้ชื่อ <span class="font-normal opacity-60">(ไม่ใส่ก็ได้)</span></div>
                      <p class="mb-1.5 text-xs opacity-75">แสดงเป็นตัวหนังสือเล็กใต้ชื่อสินค้า เช่น บอกว่าสินค้านี้คืออะไรสั้นๆ</p>
                      <AdminRichTextEditor v-model="productNameSub" no-tools :rows="1" :maxlength="150" single-line placeholder="เช่น ระบบบริหารการลงทะเบียนอัจฉริยะ" aria-label="บรรทัดเล็กใต้ชื่อสินค้า" />
                    </template>
                  </div>

                  <div>
                    <div class="group rounded-lg p-2 focus-within:bg-emerald-500/10 focus-within:ring-2 focus-within:ring-emerald-600">
                      <div class="mb-2 flex flex-wrap items-center gap-2 text-sm font-bold">หมวดหมู่ <span aria-hidden="true" class="hidden rounded bg-emerald-500/15 px-2 py-0.5 text-xs group-focus-within:inline">กำลังแก้ไข</span></div>
                      <select v-model="productForm.category" aria-label="หมวดหมู่สินค้า" class="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-black/50 border border-current/15 text-sm">
                        <option value="Enterprise Software">Enterprise Software</option>
                        <option value="Service Development">Service Development</option>
                        <option value="E-Commerce">E-Commerce</option>
                      </select>
                    </div>
                  </div>

                  <div class="group rounded-lg p-2 focus-within:bg-emerald-500/10 focus-within:ring-2 focus-within:ring-emerald-600">
                    <div class="mb-2 flex flex-wrap items-center gap-2 text-sm font-bold">คำอธิบายย่อ (จำเป็น) <span aria-hidden="true" class="hidden rounded bg-emerald-500/15 px-2 py-0.5 text-xs group-focus-within:inline">กำลังแก้ไข</span></div>
                    <p class="mb-1.5 text-xs opacity-75">แสดงใต้ชื่อสินค้าในการ์ดแคตตาล็อก</p>
                    <AdminRichTextEditor toolbar v-model="productForm.shortDesc" :rows="2" aria-label="คำอธิบายย่อสินค้า" />
                  </div>
                  </section>
                      </template>
                      <template v-else-if="id === 'popup'">
                        <div class="flex items-center gap-3">
                          <span class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300"><Settings2 class="size-5" aria-hidden="true" /></span>
                          <div class="min-w-0"><h3 class="text-lg font-extrabold leading-snug">จุดเด่น</h3><p class="text-xs opacity-70">คำสั้น ๆ ที่วิ่งเป็นแถบบนหน้าสินค้า (ใช้ 3 ข้อแรก)</p></div>
                        </div>
                  <section class="space-y-4 rounded-2xl border border-current/10 bg-white dark:bg-[#061811] p-4 sm:p-5 shadow-2xs focus-within:border-emerald-600">
                  <div class="group rounded-lg p-2 focus-within:bg-emerald-500/10 focus-within:ring-2 focus-within:ring-emerald-600">
                    <div class="mb-2 flex flex-wrap items-center gap-2 text-sm font-bold">จุดเด่น (บรรทัดละ 1 ข้อ) <span aria-hidden="true" class="hidden rounded bg-emerald-500/15 px-2 py-0.5 text-xs group-focus-within:inline">กำลังแก้ไข</span></div>
                    <AdminRichTextEditor toolbar v-model="productForm.featuresText" :rows="3" placeholder="รองรับการใช้งานผ่านเว็บเบราว์เซอร์&#10;เชื่อมต่อฐานข้อมูลองค์กรได้" aria-label="จุดเด่นสินค้า" />
                  </div>
                  </section>
                      </template>
                      <template v-else-if="id === 'seo'">
                        <div class="flex items-center gap-3">
                          <span class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300"><Search class="size-5" aria-hidden="true" /></span>
                          <div class="min-w-0"><h3 class="text-lg font-extrabold leading-snug">ลิงก์และ Google</h3><p class="text-xs opacity-70">ไม่ต้องแก้ก็ได้ ระบบตั้งให้อัตโนมัติ</p></div>
                        </div>
                  <section class="space-y-3 rounded-2xl border border-current/10 bg-white dark:bg-[#061811] p-4 sm:p-5 shadow-2xs">
                    <h5 class="text-sm font-extrabold">ลิงก์และ Google (SEO) <span class="font-normal text-xs opacity-60">(ไม่บังคับ)</span></h5>
                    <AdminFieldWhere :places="['ที่อยู่ลิงก์ของหน้า', 'ผลค้นหา Google', 'แท็บเบราว์เซอร์']" />
                    <label class="block text-xs font-bold">Slug (ที่อยู่หน้า /products/…)
                      <input v-model="productForm.slug" :class="detailInputCls" maxlength="100" :placeholder="productSlugFromName(productForm.name) || 'เช่น smart-queue'">
                    </label>
                    <p class="text-[11px] opacity-60">เว้นว่างไว้ ระบบจะสร้างจากชื่อสินค้า หน้าสินค้าจะอยู่ที่ /products/{{ productForm.slug || productSlugFromName(productForm.name) || '…' }}</p>
                    <label class="block text-xs font-bold">ลิงก์ภายนอก (ไม่บังคับ: ใส่เมื่อต้องการให้การ์ดลิงก์ไปเว็บอื่น เช่น https://...)
                      <input v-model="productForm.detailRoute" :class="detailInputCls" maxlength="300" placeholder="เว้นว่างเพื่อใช้หน้า /products/<slug>">
                    </label>
                    <label class="block text-xs font-bold">หัวข้อ SEO<input v-model="productForm.seoTitle" :class="detailInputCls" maxlength="120"></label>
                    <label class="block text-xs font-bold">คำอธิบาย SEO<textarea v-model="productForm.seoDescription" :class="detailInputCls" maxlength="320" rows="2" /></label>
                  </section>
                      </template>
                    </div>
                  </template>
                </NewsBlockEditor>
              </div>

              <!-- Right: Live Preview (จอใหญ่แสดงข้าง ๆ จอเล็กเปิดเป็นแผงด้านขวา) -->
              <div class="lg:sticky lg:top-0 space-y-4 min-w-0">
                <button v-if="!showProductPreview || !productPreviewDock" type="button" class="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full bg-emerald-800 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-950/25 hover:bg-emerald-900" :class="{ 'lg:hidden': productPreviewDock }" aria-controls="product-editor-preview" :aria-expanded="showProductPreview" @click="openEditorPreview('product-editor-preview')"><Eye class="size-4" aria-hidden="true" />ดูตัวอย่างหน้าจริง</button>
                <div v-if="showProductPreview" class="fixed inset-0 z-40 bg-black/30 lg:hidden" aria-hidden="true" @click="showProductPreview = false" />
                <div id="product-editor-preview" class="rounded-2xl border border-emerald-950/10 bg-emerald-50 p-5 sm:p-6 space-y-4 shadow-sm dark:border-white/10 dark:bg-[#09271c] max-lg:fixed max-lg:inset-y-0 max-lg:right-0 max-lg:z-50 max-lg:w-[min(30rem,100vw)] max-lg:overflow-y-auto max-lg:rounded-none max-lg:shadow-2xl" :class="{ 'max-lg:hidden': !showProductPreview, 'lg:hidden': !productPreviewDock }" role="region" aria-label="ตัวอย่างที่ผู้ชมจะเห็น">
                  <div class="flex items-center justify-between border-b border-current/10 pb-3">
                    <span class="text-xs font-mono font-bold uppercase tracking-wider text-[#00A854] dark:text-[#00FF88]">ตัวอย่างที่ผู้ชมจะเห็น</span>
                    <span class="flex items-center gap-2"><span class="text-[10px] font-mono opacity-55">{{ productStep === 'main' ? 'PRODUCT CARD' : 'PRODUCT PAGE' }}</span><button type="button" class="rounded-lg border border-current/15 bg-white px-2.5 py-1 text-xs font-bold dark:bg-white/10" @click="closeEditorPreview('product-editor-preview')"><span class="lg:hidden">ปิด</span><span class="max-lg:hidden">ซ่อน</span></button></span>
                  </div>
                  <!-- Step 1 Preview: Card -->
                  <div v-if="productStep === 'main'" class="rounded-2xl overflow-hidden border border-current/10 bg-white dark:bg-[#041810] shadow-sm">
                    <div class="relative aspect-[23/25] bg-black/10 flex items-center justify-center overflow-hidden">
                      <FramedImage v-if="productForm.previewUrl" :src="productForm.previewUrl" />
                      <ImageIcon v-else class="w-8 h-8 opacity-30" />
                    </div>
                    <div class="p-4 space-y-2.5">
                      <div class="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                        <span class="px-2 py-0.5 rounded-full bg-[#00C864]/15 text-[#00A854] dark:text-[#00FF88] font-bold">{{ productForm.category || 'Enterprise Software' }}</span>
                      </div>
                      <h4 class="text-base font-extrabold leading-snug" :style="{ textAlign: productCardTitleFormat?.alignment }"><FormattedText :text="productTranslationPreview.name || 'ชื่อสินค้า / บริการ...'" /></h4>
                      <p class="text-xs opacity-75 leading-relaxed" :style="{ textAlign: productCardDescriptionFormat?.alignment }"><FormattedText :text="productTranslationPreview.shortDesc || 'คำอธิบายย่อที่แสดงบนการ์ดแคตตาล็อก...'" /></p>
                      <ul v-if="productForm.featuresText.trim()" class="pt-2 border-t border-current/10 space-y-1 text-xs opacity-80 list-disc pl-4">
                        <li v-for="(feat, i) in productTranslationPreview.features.slice(0, 5)" :key="i"><FormattedText :text="feat.trim()" /></li>
                      </ul>
                    </div>
                  </div>

                  <!-- Step 2 Preview: หน้ารายละเอียดจริง (ย่อส่วน) -->
                  <div v-else class="space-y-2">
                    <ProductBlockPreview :product="(previewProduct as any)" fit :height="1400" :focus-id="productSection" @pick="productBlockEditor?.select($event)" />
                    <p class="text-[11px] opacity-60">ตัวอย่างนี้ใช้หน้าเดียวกับเว็บจริง เลื่อนดูในกรอบได้ ยังไม่บันทึกจนกว่าจะกดบันทึก</p>
                  </div>
                
                </div>
              </div>
            </div>
              </div>
            </div>
          </div>

          <template v-else>
          <!-- Category Filter Pills & Instant Search Bar -->
          <TranslationCheckPanel :kinds="['product']" />
          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div class="flex flex-wrap items-center gap-1.5">
              <button
                v-for="cat in productCategories"
                :key="cat"
                type="button"
                :class="[
                  'px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer',
                  productCategoryFilter === cat ? 'bg-[#00C864] text-[#022C22]' : 'spatial-glass border border-current/10 opacity-75 hover:opacity-100'
                ]"
                @click="productCategoryFilter = cat"
              >
                {{ cat }}
              </button>
            </div>

            <!-- Search Input -->
            <div class="relative w-full lg:w-72">
              <Search class="w-4 h-4 text-[#00C864] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                v-model="productSearch"
                type="text"
                placeholder="ค้นหาชื่อสินค้า, หมวดหมู่, รายละเอียด..."
                class="w-full pl-9 pr-11 py-2 rounded-xl bg-white/80 dark:bg-black/50 border border-current/15 text-xs focus:outline-none focus:border-[#00C864]"
              >
              <VoiceInputButton search lang="th-TH" @transcript="productSearch = $event" />
            </div>
          </div>

          <!-- Empty State -->
          <div
            v-if="paginatedProductsList.length === 0"
            class="p-10 rounded-2xl spatial-glass border border-current/10 text-center space-y-2"
          >
            <p class="text-sm font-bold opacity-75">ไม่พบสินค้าและบริการที่ตรงกับเงื่อนไข</p>
            <button
              type="button"
              class="px-3.5 py-1.5 rounded-xl bg-[#00C864]/15 text-[#00A854] dark:text-[#00FF88] text-xs font-bold cursor-pointer"
              @click="productSearch = ''; productCategoryFilter = 'ทั้งหมด'; productStatusFilter = 'all'"
            >
              ล้างตัวกรองทั้งหมด
            </button>
          </div>

          <!-- Compact Horizontal List Rows -->
          <div v-else class="space-y-2.5">
            <div
              v-for="item in paginatedProductsList"
              :key="item.id"
              :data-reorder-row="item.id"
              :class="[adminCatalogRow, {
                'opacity-40': draggedItem?.id === item.id,
                'ring-2 ring-[#00C864] bg-[#00C864]/10': dragOverId === item.id && draggedItem?.id !== item.id
              }]"
            >
              <div
                v-if="dragOverId === item.id && dropSide"
                class="pointer-events-none absolute inset-x-3 z-20 flex h-0.5 justify-center bg-emerald-600 dark:bg-emerald-400"
                :class="dropSide === 'before' ? 'top-0' : 'bottom-0'"
              >
                <span class="-translate-y-1/2 self-start rounded-full bg-emerald-800 px-3 py-1 text-xs font-bold text-white shadow-sm dark:bg-emerald-300 dark:text-emerald-950">
                  {{ dropSide === 'before' ? 'วางด้านบน' : 'วางด้านล่าง' }}
                </span>
              </div>
              <!-- Left: Compact Thumbnail + Center Details -->
              <div class="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                <!-- Drag handle: กดค้างแล้วลากเพื่อจัดลำดับ -->
                <div
                  title="กดค้างแล้วลากหรือหมุนลูกเลื่อน จากนั้นปล่อยเพื่อจัดลำดับ"
                  class="hidden sm:flex self-stretch items-center px-0.5 -ml-1 rounded-lg opacity-40 hover:opacity-100 hover:text-[#00A854] dark:hover:text-[#00FF88] transition-all select-none"
                  :class="reorderingUid ? 'cursor-not-allowed' : 'cursor-grab active:cursor-grabbing'"
                  @pointerdown="startPointerDrag($event, item, 'products')"
                  @click.stop
                >
                  <GripVertical class="w-4 h-4" />
                </div>
                <span :class="adminCatalogNumber" :aria-label="`ลำดับ ${productsList.indexOf(item) + 1}`">
                  {{ productsList.indexOf(item) + 1 }}
                </span>
                <div :class="adminCatalogThumbnail">
                  <img
                    :src="resolveImage(item.image, item.fallbackImageUrl)"
                    :alt="item.name"
                    class="w-full h-full object-cover transition-[filter,opacity]"
                    :class="{ 'blur-[2px] opacity-60': !item.publishedAt }"
                  >
                </div>

                <div class="min-w-0 flex-1 space-y-1">
                  <h3 class="font-bold text-sm sm:text-base truncate max-w-full sm:max-w-xl">
                    <FormattedText :text="item.name" />
                  </h3>

                  <div class="text-xs opacity-75 flex flex-wrap items-center gap-2.5">
                    <span>{{ item.publishedAt ? 'แสดงบนเว็บ' : 'ซ่อนจากเว็บ' }}</span>
                    <TranslationBadge kind="product" :id="item.documentId || String(item.id)" />
                    <span class="font-semibold text-[#00A854] dark:text-[#00FF88]">{{ item.category }}</span>
                  </div>

                  <p class="text-xs opacity-75 line-clamp-1">
                    <FormattedText :text="item.shortDesc" />
                  </p>
                </div>
              </div>

              <!-- Right: Action Buttons -->
              <div class="flex items-center justify-end gap-2 shrink-0">
                <button
                  type="button"
                  title="เลื่อนขึ้น"
                  class="p-2 rounded-xl bg-current/5 hover:bg-[#00C864]/15 text-current hover:text-[#00A854] dark:hover:text-[#00FF88] transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-current/5"
                  :disabled="reorderingUid !== null || visibilityChange !== null || filteredProductsList[0]?.id === item.id"
                  @click="moveItem('api::product.product', reorderLists.products, filteredProductsList, item, -1)"
                >
                  <ArrowUp class="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="เลื่อนลง"
                  class="p-2 rounded-xl bg-current/5 hover:bg-[#00C864]/15 text-current hover:text-[#00A854] dark:hover:text-[#00FF88] transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-current/5"
                  :disabled="reorderingUid !== null || visibilityChange !== null || filteredProductsList[filteredProductsList.length - 1]?.id === item.id"
                  @click="moveItem('api::product.product', reorderLists.products, filteredProductsList, item, 1)"
                >
                  <ArrowDown class="w-4 h-4" />
                </button>
                <button
                  type="button"
                  :title="item.publishedAt ? 'ซ่อนสินค้าจากเว็บ' : 'แสดงสินค้าบนเว็บ'"
                  :aria-label="item.publishedAt ? 'ซ่อนสินค้าจากเว็บ' : 'แสดงสินค้าบนเว็บ'"
                  :disabled="reorderingUid !== null || visibilityChange !== null"
                  :aria-busy="visibilityChange?.kind === 'products' && visibilityChange.id === (item.documentId || item.id)"
                  class="p-2 rounded-xl hover:bg-current/10 focus-visible:ring-2 focus-visible:ring-emerald-500 transition-colors cursor-pointer disabled:cursor-wait disabled:opacity-50"
                  :class="item.publishedAt ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-500 dark:text-slate-400'"
                  @click="toggleVisibility('products', item)"
                >
                  <BrandIcon name="eye" v-if="item.publishedAt" class="w-4 h-4" aria-hidden="true" />
                  <BrandIcon name="eye-off" v-else class="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  title="แก้ไขสินค้า"
                  class="inline-flex items-center gap-1.5 p-2 rounded-xl bg-[#00C864]/15 hover:bg-[#00C864] text-[#008449] dark:text-[#00FF88] hover:text-white text-xs font-bold transition-all cursor-pointer"
                  @click="navigateToEditor('products', item)"
                >
                  <BrandIcon name="edit" class="w-4 h-4" />
                  แก้ไข
                </button>
                <button
                  type="button"
                  title="ลบสินค้า"
                  class="p-2 rounded-xl bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white transition-all cursor-pointer"
                  @click="deleteEntry('api::product.product', item, loadProductsPage)"
                >
                  <BrandIcon name="trash" class="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <!-- Pagination Bar -->
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 text-xs">
            <div class="flex items-center gap-2 opacity-75">
              <span>แสดง {{ paginatedProductsList.length }} จากทั้งหมด {{ productsTotal }} รายการ</span>
              <span>•</span>
              <label class="flex items-center gap-1.5">
                <span>แสดงต่อหน้า:</span>
                <select
                  v-model.number="productPageSize"
                  class="px-2 py-1 rounded-lg bg-white/80 dark:bg-black/50 border border-current/15 font-bold cursor-pointer"
                >
                  <option :value="10">10</option>
                  <option :value="15">15</option>
                  <option :value="20">20</option>
                  <option :value="0">ทั้งหมด</option>
                </select>
              </label>
            </div>

            <div class="flex items-center gap-1.5 self-end sm:self-auto">
              <button
                type="button"
                :disabled="productPage <= 1"
                class="px-3 py-1.5 rounded-xl spatial-glass border border-current/15 font-bold disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                @click="productPage--"
              >
                &lt; ก่อนหน้า
              </button>
              <span class="px-3 py-1.5 font-bold">
                หน้า {{ productPage }} / {{ productTotalPages }}
              </span>
              <button
                type="button"
                :disabled="productPage >= productTotalPages"
                class="px-3 py-1.5 rounded-xl spatial-glass border border-current/15 font-bold disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                @click="productPage++"
              >
                ถัดไป &gt;
              </button>
            </div>
          </div>
          </template>
        </div>

      </main>
    </div>

    <!-- =========================================================
         MODAL 1: INQUIRY DETAIL & FOLLOW-UP
    ========================================================== -->
    <Teleport to="body">
      <div v-if="selectedInquiry" class="fixed inset-0 z-[100] bg-black/70 backdrop-blur-lg flex items-center justify-center p-4" @click.self="closeInquiryModal">
        <div class="relative max-h-[90dvh] max-w-xl w-full overflow-y-auto rounded-3xl bg-white dark:bg-[#03150e] border border-[#00C864]/30 shadow-2xl" role="dialog" aria-modal="true" aria-labelledby="inquiry-detail-title" :aria-busy="savingInquiry || inquiryReplyBusy">
          <OperationLoadingOverlay :message="savingInquiry ? 'กำลังบันทึกข้อความติดต่อ…' : inquiryReplyBusy ? 'กำลังส่งอีเมล…' : ''" />
          <header class="sticky top-0 z-20 flex items-start justify-between gap-4 border-b border-current/10 bg-white px-5 py-4 dark:bg-[#03150e] sm:px-8">
            <div>
              <span class="text-xs font-mono text-[#00A854] dark:text-[#00FF88] font-bold">CONTACT INQUIRY</span>
              <h3 id="inquiry-detail-title" class="text-xl font-extrabold mt-0.5">{{ selectedInquiry.name }}</h3>
              <div class="text-xs opacity-75 font-mono mt-1 space-x-3">
                <button
                  v-if="selectedInquiry.email"
                  type="button"
                  :aria-label="'ตอบอีเมลถึง ' + selectedInquiry.email"
                  :disabled="savingInquiry || inquiryReplyBusy"
                  @click="inquiryReplyOpen = true"
                  class="hover:text-[#00C864] underline"
                >{{ selectedInquiry.email }}</button>
                <a v-if="selectedInquiry.phone" :href="`tel:${selectedInquiry.phone}`" class="hover:text-[#00C864] underline">{{ selectedInquiry.phone }}</a>
              </div>
            </div>
            <button type="button" aria-label="ปิดรายละเอียด" :disabled="inquiryReplyBusy || savingInquiry" class="p-2 rounded-xl bg-black/5 dark:bg-white/10 cursor-pointer disabled:opacity-50" @click="closeInquiryModal">
              <X class="w-4 h-4" />
            </button>
          </header>

          <div class="space-y-5 px-5 py-5 sm:px-8">
            <InquiryReplyForm
              v-if="inquiryReplyOpen"
              v-model:busy="inquiryReplyBusy"
              :document-id="selectedInquiry.documentId"
              :recipient="selectedInquiry.email"
              :customer-name="selectedInquiry.name"
              :original-message="selectedInquiry.projectSummary"
              :contacted-at="selectedInquiry.createdAt"
              :last-replied-at="selectedInquiry.lastRepliedAt"
              @close="inquiryReplyOpen = false"
              @sent="recordInquiryReply"
            />
            <template v-else>
            <div class="p-4 rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] border border-current/10 text-sm leading-relaxed">
              <div class="text-xs font-bold opacity-60 mb-1">รายละเอียดที่ลูกค้าส่งเข้ามา:</div>
              <p>{{ selectedInquiry.projectSummary }}</p>
            </div>

            <div class="space-y-3">
              <div>
                <label class="block text-xs font-bold mb-1">สถานะการติดตามงาน</label>
                <select v-model="selectedInquiry.status" class="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-black/50 border border-current/15 text-sm">
                  <option value="pending">รอติดต่อกลับ</option>
                  <option value="in_progress">กำลังประสานงาน</option>
                  <option value="contacted">ติดต่อแล้ว</option>
                  <option value="closed">ปิดการขาย</option>
                </select>
              </div>

              <div>
                <label class="block text-xs font-bold mb-1">บันทึกช่วยจำแอดมิน (Admin Note)</label>
                <AdminRichTextEditor v-model="selectedInquiry.adminNote" :rows="3" placeholder="เช่น โทรคุยแล้ว นัดสาธิตระบบวันศุกร์..." aria-label="บันทึกช่วยจำแอดมิน" />
              </div>
            </div>

            <div class="flex items-center justify-end gap-2 pt-2">
              <button v-if="selectedInquiry.email" type="button" :disabled="savingInquiry" class="mr-auto px-4 py-2.5 rounded-xl bg-emerald-500/10 text-xs font-bold cursor-pointer" @click="inquiryReplyOpen = true">ตอบอีเมล</button>
              <button type="button" class="px-4 py-2.5 rounded-xl bg-black/5 dark:bg-white/10 text-xs font-bold cursor-pointer" @click="closeInquiryModal">ยกเลิก</button>
              <button type="button" :disabled="savingInquiry" class="px-5 py-2.5 rounded-xl bg-[#00C864] text-[#022C22] font-bold text-xs cursor-pointer" @click="saveInquiryUpdate">
                {{ savingInquiry ? 'กำลังบันทึก...' : 'บันทึกการอัปเดต' }}
              </button>
            </div>
            </template>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- =========================================================
         DELETE PROGRESS
    ========================================================== -->
    <Teleport to="body">
      <div v-if="deletingEntry" class="fixed inset-x-0 top-20 z-[120] pointer-events-none">
        <OperationLoadingOverlay :message="'กำลังลบรายการ…'" class="!inset-auto !left-1/2 !top-0 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 !bg-transparent !p-0" />
      </div>
    </Teleport>

    <!-- =========================================================
         MODAL: สร้างบัญชีผู้ดูแลระบบใหม่
    ========================================================== -->
    <Teleport to="body">
      <div
        v-if="createUserModalOpen"
        class="fixed inset-0 z-[110] bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        @click="createUserModalOpen = false"
      >
        <div
          class="max-h-[90dvh] max-w-lg w-full overflow-y-auto rounded-3xl bg-white dark:bg-[#03150e] border border-[#00C864]/30 shadow-2xl"
          @click.stop
        >
          <header class="sticky top-0 z-20 flex items-center justify-between border-b border-current/10 bg-white px-5 py-4 dark:bg-[#03150e] sm:px-7">
            <h3 class="text-base sm:text-lg font-extrabold flex items-center gap-2">
              <Plus class="w-4 h-4 text-[#00C864] dark:text-[#00FF88]" />
              <span>สร้างบัญชีผู้ดูแลระบบใหม่</span>
            </h3>
            <button
              type="button"
              class="p-2 rounded-xl bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 cursor-pointer"
              aria-label="ปิด"
              @click="createUserModalOpen = false"
            >
              <X class="w-4 h-4" />
            </button>
          </header>

          <form class="space-y-4 px-5 py-5 sm:px-7" @submit.prevent="createAdminUser">
            <div>
              <label class="block text-xs font-bold mb-1">อีเมล *</label>
              <input
                v-model="newUserForm.email"
                type="email"
                required
                placeholder="เช่น staff@igenco.co.th"
                class="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-black/40 border border-current/20 text-sm focus:outline-none focus:border-[#00C864]"
              >
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-bold mb-1">ชื่อจริง</label>
                <input
                  v-model="newUserForm.firstname"
                  type="text"
                  placeholder="ชื่อจริง"
                  class="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-black/40 border border-current/20 text-sm focus:outline-none focus:border-[#00C864]"
                >
              </div>
              <div>
                <label class="block text-xs font-bold mb-1">นามสกุล</label>
                <input
                  v-model="newUserForm.lastname"
                  type="text"
                  placeholder="นามสกุล"
                  class="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-black/40 border border-current/20 text-sm focus:outline-none focus:border-[#00C864]"
                >
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-bold mb-1">รหัสผ่าน (6+ ตัว) *</label>
                <input
                  v-model="newUserForm.password"
                  type="password"
                  required
                  minlength="6"
                  placeholder="••••••"
                  class="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-black/40 border border-current/20 text-sm focus:outline-none focus:border-[#00C864]"
                >
              </div>
              <div>
                <label class="block text-xs font-bold mb-1">สิทธิ์การใช้งาน</label>
                <select
                  v-model="newUserForm.role"
                  class="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-black/40 border border-current/20 text-sm font-semibold focus:outline-none focus:border-[#00C864]"
                >
                  <option value="admin">Admin</option>
                  <option value="adminsystem">SystemAdmin</option>
                </select>
              </div>
            </div>

            <div class="flex items-center justify-end gap-2 pt-3 border-t border-current/10">
              <button
                type="button"
                class="px-4 py-2.5 rounded-xl bg-black/5 dark:bg-white/10 text-xs font-bold cursor-pointer"
                @click="createUserModalOpen = false"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                :disabled="isSavingUser"
                class="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#00C864] text-[#022C22] dark:bg-[#00FF88] dark:text-[#020806] hover:opacity-90 cursor-pointer shadow-md disabled:opacity-50"
              >
                {{ isSavingUser ? 'กำลังสร้าง...' : 'เพิ่มบัญชี' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>

    <!-- Default Password Welcome Popup Modal -->
    <Teleport to="body">
      <div
        v-if="showDefaultPasswordModal"
        class="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      >
        <div class="w-full max-w-lg rounded-3xl bg-white dark:bg-[#061812] border border-[#00C864]/40 shadow-2xl p-6 sm:p-8 space-y-5 text-[#022C22] dark:text-[#ECFDF5]">
          <div class="flex items-start justify-between gap-3">
            <div class="space-y-1">
              <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#00C864]/15 border border-[#00C864]/30 text-[#008449] dark:text-[#00FF88] text-[11px] font-bold">
                <span>บัญชีพร้อมใช้งาน</span>
              </div>
              <h3 class="font-display font-extrabold text-xl tracking-tight">ยินดีต้อนรับเข้าสู่ IGENCO Admin Portal</h3>
              <p class="text-xs opacity-75">
                บัญชีของคุณกำลังใช้รหัสผ่านเริ่มต้น (Default Password) สำหรับการเข้าสู่ระบบด้วยอีเมล
              </p>
            </div>
            <button
              type="button"
              aria-label="ปิดหน้าต่าง"
              class="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 opacity-70 hover:opacity-100 cursor-pointer"
              @click="dismissDefaultPasswordModal"
            >
              <X class="w-4 h-4" />
            </button>
          </div>

          <div class="rounded-2xl border border-current/10 bg-black/[0.03] dark:bg-white/[0.04] p-4 space-y-3 text-xs">
            <div class="flex items-center justify-between gap-2">
              <span class="opacity-65 font-semibold">อีเมลบัญชี:</span>
              <span class="font-mono font-bold">{{ currentUser?.email }}</span>
            </div>
            <div class="flex items-center justify-between gap-2">
              <span class="opacity-65 font-semibold">สิทธิ์การใช้งาน:</span>
              <span class="font-mono font-bold text-[#008449] dark:text-[#00FF88]">
                {{ currentUser?.role === 'adminsystem' ? 'SystemAdmin' : 'Admin' }}
              </span>
            </div>
            <div class="pt-2 border-t border-current/10 flex items-center justify-between gap-3">
              <div>
                <div class="opacity-65 font-semibold">รหัสผ่านเริ่มต้น (Default Password):</div>
                <div class="font-mono font-extrabold text-base tracking-wide text-[#008449] dark:text-[#00FF88] mt-0.5">
                  igenco1234
                </div>
              </div>
              <button
                type="button"
                class="px-3 py-1.5 rounded-lg border border-current/15 bg-white dark:bg-black/30 hover:border-[#00C864] text-[11px] font-bold cursor-pointer transition-colors"
                @click="copyDefaultPassword"
              >
                {{ copiedDefaultPassword ? 'คัดลอกแล้ว ✓' : 'คัดลอกรหัส' }}
              </button>
            </div>
          </div>

          <ul class="space-y-1.5 text-xs opacity-80 list-disc pl-5 leading-relaxed">
            <li>คุณสามารถเข้าสู่ระบบได้ทั้งผ่าน <strong>Google</strong> หรือ <strong>อีเมลและรหัสผ่าน</strong></li>
            <li>ไม่บังคับให้เปลี่ยนรหัสผ่านทันที สามารถกดปิดหน้าต่างนี้เพื่อใช้งานต่อได้</li>
            <li>แนะนำให้เปลี่ยนเป็นรหัสผ่านส่วนตัวในเมนู <strong>โปรไฟล์</strong> เพื่อความปลอดภัย (หลังเปลี่ยนแล้วรหัส <span class="font-mono font-bold">igenco1234</span> จะใช้งานไม่ได้อีก)</li>
            <li>หากลืมรหัสผ่าน สามารถกด <strong>"ลืมรหัสผ่าน?"</strong> ที่หน้าเข้าสู่ระบบเพื่อรีเซ็ตผ่านอีเมลได้</li>
          </ul>

          <div class="flex flex-col sm:flex-row justify-end gap-2.5 pt-2">
            <button
              type="button"
              class="px-4 py-2.5 rounded-xl text-xs font-bold border border-current/15 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              @click="dismissDefaultPasswordModal"
            >
              รับทราบ / ใช้งานต่อ
            </button>
            <button
              type="button"
              class="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#00C864] text-[#022C22] dark:bg-[#00FF88] dark:text-[#020806] hover:opacity-90 cursor-pointer shadow-md"
              @click="goToChangePassword"
            >
              ไปเปลี่ยนรหัสผ่านในโปรไฟล์
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Overlay ตอนกดรีเฟรชข้อมูล -->
    <div v-if="refreshingOverlay" class="fixed inset-0 z-[120] cursor-progress" aria-live="polite">
      <OperationLoadingOverlay message="กำลังรีเฟรชข้อมูล…" />
    </div>
  </div>
</template>

<style>
.apc-ref { display: inline-grid; place-items: center; width: 1.05rem; height: 1.05rem; margin-left: .2rem; border-radius: 9999px; background: #facc15; color: #422006; font-size: .6rem; font-weight: 900; vertical-align: middle; }
.admin-shell .spatial-glass,
.admin-shell [class*="border-current/10"],
.admin-shell [class*="border-current/15"] {
  border-color: rgba(2, 44, 34, 0.22);
}

.dark .admin-shell .spatial-glass,
.dark .admin-shell [class*="border-current/10"],
.dark .admin-shell [class*="border-current/15"] {
  border-color: rgba(255, 255, 255, 0.2);
}

.admin-shell aside {
  border-color: rgba(0, 168, 84, 0.35);
}

.dark .admin-shell aside {
  border-color: rgba(0, 255, 136, 0.25);
}
</style>
