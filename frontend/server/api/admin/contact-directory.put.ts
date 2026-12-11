import { createError, defineEventHandler, readBody } from 'h3'
import { directoryPages } from '../../../shared/contactPageDirectory'
import { defaultCustomPage, normalizeCustomPageSlug } from '../../../shared/customPage'
import { requireAdminUser } from '../../utils/auth'
import { logActivity } from '../../utils/activityLog'
import { updateContactDirectory } from '../../utils/contactPageDirectory'
import type { Prisma } from '@prisma/client'

export default defineEventHandler(async event => {
  const actor = requireAdminUser(event)
  const body = await readBody<{ section?: 'contact' | 'about'; action?: string; href?: string; title?: string; slug?: string; published?: boolean; order?: string[] }>(event)
  const section = body?.section ?? 'contact'
  if (section !== 'contact' && section !== 'about') throw createError({ statusCode: 400, message: 'หมวดหน้าเว็บไม่ถูกต้อง' })
  const sectionLabel = section === 'about' ? 'เกี่ยวกับเรา' : 'ติดต่อเรา'
  const result = await updateContactDirectory(async (config, tx) => {
    const pages = directoryPages(config, section)
    const directory = config.contactDirectory
    if (body?.action === 'create') {
      const title = typeof body.title === 'string' ? body.title.trim() : ''
      const slug = typeof body.slug === 'string' ? normalizeCustomPageSlug(body.slug) : ''
      if (!title || title.length > 200 || !slug || slug !== body.slug) throw createError({ statusCode: 400, message: 'กรุณากรอกชื่อและ URL ภาษาอังกฤษให้ถูกต้อง' })
      const href = '/pages/' + slug
      const parent = config.items.find(node => node.sectionId === section || node.id === 'nav-' + section)
      if (!parent) throw createError({ statusCode: 409, message: 'ไม่พบเมนู' + sectionLabel + 'ใน Navbar' })
      const hasHref = (nodes: typeof config.items): boolean => nodes.some(node => node.href === href || hasHref(node.children ?? []))
      if (hasHref(config.items) || await tx.cmsCustomPage.findUnique({ where: { slug }, select: { slug: true } })) {
        throw createError({ statusCode: 409, message: 'URL นี้ถูกใช้งานแล้ว' })
      }
      await tx.cmsCustomPage.create({ data: { slug, title, data: defaultCustomPage(title) as unknown as Prisma.InputJsonValue } })
      parent.children = [...(parent.children ?? []), { id: section + '-page-' + slug, label: title, href, visible: true, children: [] }]
      directory.state[href] = { published: false, deletedAt: null }
      return { href, slug, action: 'CREATE', title }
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
    throw createError({ statusCode: 400, message: 'คำขอไม่ถูกต้อง' })
  })
  await logActivity(event, { actor, action: result.action, entity: section === 'about' ? 'about-page' : 'contact-page', entityId: result.href, summary: 'จัดการหน้า' + sectionLabel + ': ' + result.title })
  return { slug: result.slug }
})
