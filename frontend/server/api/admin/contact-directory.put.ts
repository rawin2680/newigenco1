import { createError, defineEventHandler, readBody } from 'h3'
import { directoryPages, topicChildPages, isWebsiteSection, websiteNavigationOrder, websiteSectionLabels, type WebsiteSection } from '../../../shared/contactPageDirectory'
import { defaultCustomPage, normalizeCustomPageSlug } from '../../../shared/customPage'
import { requireAdminUser } from '../../utils/auth'
import { logActivity } from '../../utils/activityLog'
import { invalidatePublicCache } from '../../utils/publicCache'
import { updateContactDirectory } from '../../utils/contactPageDirectory'
import type { Prisma } from '@prisma/client'

export default defineEventHandler(async event => {
  const actor = requireAdminUser(event)
  const body = await readBody<{ section?: WebsiteSection; action?: string; href?: string; title?: string; slug?: string; published?: boolean; order?: string[]; targetSection?: WebsiteSection; parent?: string; id?: string; imageUrl?: string }>(event)
  const section = body?.section ?? 'contact'
  if (body?.action === 'rename-section' || body?.action === 'section-visibility' || body?.action === 'delete-section' || body?.action === 'reorder-section') {
    if (!isWebsiteSection(section)) throw createError({ statusCode: 400, message: 'หมวดหน้าเว็บไม่ถูกต้อง' })
    const action = body.action
    const title = typeof body.title === 'string' ? body.title.trim() : ''
    const published = body.published
    if ((action === 'rename-section' && (!title || title.length > 80)) ||
      (action === 'section-visibility' && typeof published !== 'boolean')) {
      throw createError({ statusCode: 400, message: 'ชื่อเมนูต้องไม่เกิน 80 ตัวอักษร และสถานะต้องถูกต้อง' })
    }
    await updateContactDirectory(async config => {
      const sections = config.contactDirectory.sections ??= {}
      if (sections[section]?.deletedAt) throw createError({ statusCode: 409, message: 'กรุณากู้คืนหมวดจากถังขยะก่อน' })
      if (action === 'reorder-section') {
        const target = body.targetSection
        if (!isWebsiteSection(target) || sections[target]?.deletedAt) throw createError({ statusCode: 400, message: 'หมวดปลายทางไม่ถูกต้อง' })
        const order = websiteNavigationOrder(config.items, config.contactDirectory)
        const index = order.indexOf(target)
        order.splice(order.indexOf(section), 1)
        order.splice(index, 0, section)
        config.contactDirectory.sectionOrder = order
        return
      }
      sections[section] = {
        ...sections[section],
        ...(action === 'rename-section' ? { label: title }
          : action === 'delete-section' ? { hidden: true, deletedAt: new Date().toISOString() }
            : { hidden: !published })
      }
      if (action === 'section-visibility' && published && section !== 'website') {
        const root = config.items.find(node => node.sectionId === section || node.id === 'nav-' + section)
        if (root) root.pagePublished = true
      }
    })
    await logActivity(event, {
      actor, action: action === 'delete-section' ? 'DELETE'
        : action === 'section-visibility' ? published ? 'PUBLISH' : 'UNPUBLISH' : 'UPDATE',
      entity: 'navbar-config', entityId: section, summary: 'จัดการเมนูหลัก ' + websiteSectionLabels[section]
    })
    return { ok: true }
  }
  if (section !== 'contact' && section !== 'about' && section !== 'website') throw createError({ statusCode: 400, message: 'หมวดหน้าเว็บไม่ถูกต้อง' })
  const sectionLabel = section === 'about' ? 'เกี่ยวกับเรา' : section === 'website' ? 'หัวข้อหลัก' : 'ติดต่อเรา'
  const result = await updateContactDirectory(async (config, tx) => {
    const parentSlug = section === 'website' && typeof body?.parent === 'string' ? normalizeCustomPageSlug(body.parent) : ''
    const parentNode = parentSlug ? config.items.find(node => node.href === '/pages/' + parentSlug) : undefined
    if (parentSlug && !parentNode) throw createError({ statusCode: 404, message: 'ไม่พบหัวข้อหลัก' })
    const pages = parentSlug ? topicChildPages(config, parentSlug) : directoryPages(config, section)
    if (body?.action === 'rename-page') {
      const title = typeof body.title === 'string' ? body.title.trim() : ''
      if (!title || title.length > 80) throw createError({ statusCode: 400, message: 'ชื่อเมนูต้องไม่เกิน 80 ตัวอักษร' })
      const rename = (nodes: typeof config.items): boolean => nodes.some(node => {
        if (body.id ? node.id === body.id : node.href === body.href) { node.label = title; return true }
        return rename(node.children ?? [])
      })
      if (!rename(config.items)) throw createError({ statusCode: 404, message: 'ไม่พบหน้า' })
      return { href: String(body.href), action: 'UPDATE', title }
    }
    const directory = config.contactDirectory
    if (body?.action === 'create') {
      const title = typeof body.title === 'string' ? body.title.trim() : ''
      const slug = typeof body.slug === 'string' ? normalizeCustomPageSlug(body.slug) : ''
      if (!title || title.length > 200 || !slug || slug !== body.slug) throw createError({ statusCode: 400, message: 'กรุณากรอกชื่อและ URL ภาษาอังกฤษให้ถูกต้อง' })
      const href = '/pages/' + slug
      const parent = parentNode ?? config.items.find(node => node.sectionId === section || node.id === 'nav-' + section)
      if (!parent && section !== 'website') throw createError({ statusCode: 409, message: 'ไม่พบเมนู' + sectionLabel + 'ใน Navbar' })
      const hasHref = (nodes: typeof config.items): boolean => nodes.some(node => node.href === href || hasHref(node.children ?? []))
      if (hasHref(config.items) || await tx.cmsCustomPage.findUnique({ where: { slug }, select: { slug: true } })) {
        throw createError({ statusCode: 409, message: 'URL นี้ถูกใช้งานแล้ว' })
      }
      const published = body.published === true
      await tx.cmsCustomPage.create({ data: { slug, title, data: defaultCustomPage(title) as unknown as Prisma.InputJsonValue } })
      const node = { id: (parentNode ? 'topic' : section) + '-page-' + slug, label: title, href, visible: true, children: [] }
      if (parent) parent.children = [...(parent.children ?? []), node]
      else config.items.push(node)
      directory.state[href] = { published, deletedAt: null }
      return { href, slug, action: 'CREATE', title, published }
    }

    const current = pages.filter(page => !page.deletedAt)
    if (body?.action === 'reorder') {
      const order = body.order
      if (!Array.isArray(order) || order.length !== current.length || new Set(order).size !== order.length ||
        !current.every(page => order.includes(page.href))) throw createError({ statusCode: 409, message: 'รายการเปลี่ยนไป กรุณารีเฟรชก่อนจัดลำดับ' })
      const managed = new Set(pages.map(page => page.href))
      directory.order = [...directory.order.filter(href => !managed.has(href)), ...order, ...pages.filter(page => page.deletedAt).map(page => page.href)]
      return { href: '', action: 'UPDATE', title: 'ลำดับหน้า' + sectionLabel }
    }
    const page = current.find(item => item.href === body?.href)
    if (!page) throw createError({ statusCode: 404, message: 'ไม่พบหน้า' + sectionLabel })
    if (body.action === 'delete') {
      directory.state[page.href] = { published: false, deletedAt: new Date().toISOString() }
      return { href: page.href, action: 'DELETE', title: page.title }
    }
    if (body.action === 'visibility' && typeof body.published === 'boolean') {
      function publishRoute(nodes: typeof config.items) {
        for (const node of nodes) {
          if (node.href === page!.href) node.pagePublished = true
          publishRoute(node.children ?? [])
        }
      }
      if (body.published) publishRoute(config.items)
      directory.state[page.href] = { published: body.published, deletedAt: null }
      return { href: page.href, action: body.published ? 'PUBLISH' : 'UNPUBLISH', title: page.title }
    }
    if (body.action === 'set-cover') {
      const url = typeof body.imageUrl === 'string' ? body.imageUrl.trim() : ''
      if (url && !/^(\/api\/media\/\d+(#pos=[\d.,c-]+)?|\/uploads\/[^\s"'<>]+|\/images\/[^\s"'<>]+|https?:\/\/[^\s"'<>]+)$/i.test(url)) {
        throw createError({ statusCode: 400, message: 'ลิงก์รูปภาพไม่ถูกต้อง' })
      }
      directory.coverImages ??= {}
      if (url) directory.coverImages[page.href] = url
      else delete directory.coverImages[page.href]
      return { href: page.href, action: 'UPDATE', title: page.title }
    }
    throw createError({ statusCode: 400, message: 'คำขอไม่ถูกต้อง' })
  })
  invalidatePublicCache('topic-showcase:')
  invalidatePublicCache('navbar:config')
  await logActivity(event, { actor, action: result.action, entity: section === 'about' ? 'about-page' : section === 'website' ? 'custom-page' : 'contact-page', entityId: result.href, summary: 'จัดการหน้า' + sectionLabel + ': ' + result.title })
  return { slug: result.slug }
})
