import { defineEventHandler, readBody, createError } from 'h3'
import { hashPassword, requireAdminSystemUser } from '../../utils/auth'
import { getPrisma } from '../../utils/prisma'
import { logActivity } from '../../utils/activityLog'
import { actorId } from '../../utils/audit'

export default defineEventHandler(async (event) => {
  const actor = requireAdminSystemUser(event)
  const body = await readBody<{
    email?: string
    password?: string
    firstname?: string
    lastname?: string
    role?: string
  }>(event)

  const email = (body?.email || '').trim().toLowerCase()
  const password = body?.password || ''
  const firstname = (body?.firstname || '').trim() || 'Admin'
  const lastname = (body?.lastname || '').trim() || 'IGENCO'
  const role = body?.role === 'adminsystem' ? 'adminsystem' : 'admin'

  if (!email || !email.includes('@')) {
    throw createError({ statusCode: 400, statusMessage: 'กรุณากรอกอีเมลให้ถูกต้อง' })
  }
  if (password.length < 6) {
    throw createError({ statusCode: 400, statusMessage: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร' })
  }

  const prisma = await getPrisma()
  const by = await actorId(prisma, actor)
  const dup = await prisma.cmsAdminUser.findFirst({
    where: { email: { equals: email, mode: 'insensitive' } },
    select: { id: true }
  })
  if (dup) {
    throw createError({ statusCode: 409, statusMessage: 'อีเมลนี้มีบัญชีผู้ดูแลอยู่แล้ว' })
  }

  const u = await prisma.cmsAdminUser.create({
    data: {
      email,
      firstname,
      lastname,
      role,
      passwordHash: hashPassword(password),
      createdById: by,
      updatedById: by
    },
    select: { id: true, email: true, firstname: true, lastname: true, role: true, createdAt: true }
  })

  await logActivity(event, {
    actor,
    action: 'USER_CREATE',
    entity: 'admin-user',
    entityId: u.id,
    summary: `สร้างบัญชีผู้ดูแล ${u.email} (${u.role})`
  })

  return {
    data: {
      id: u.id,
      email: u.email,
      firstname: u.firstname,
      lastname: u.lastname,
      role: u.role,
      createdAt: u.createdAt
    }
  }
})
