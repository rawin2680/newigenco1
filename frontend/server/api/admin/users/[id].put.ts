import { defineEventHandler, getRouterParam, readBody, createError } from 'h3'
import { hashPassword, requireAdminSystemUser } from '../../../utils/auth'
import { getPrisma } from '../../../utils/prisma'
import { logActivity } from '../../../utils/activityLog'
import { actorId } from '../../../utils/audit'

export default defineEventHandler(async (event) => {
  const actor = requireAdminSystemUser(event)
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id) || id <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'รหัสผู้ใช้ไม่ถูกต้อง' })
  }

  const body = await readBody<{
    firstname?: string
    lastname?: string
    role?: string
    password?: string
  }>(event)

  const prisma = await getPrisma()
  const by = await actorId(prisma, actor)
  const cur = await prisma.cmsAdminUser.findUnique({ where: { id } })
  if (!cur) {
    throw createError({ statusCode: 404, statusMessage: 'ไม่พบบัญชีผู้ดูแลระบบ' })
  }

  const nextRole =
    body?.role === 'adminsystem' || body?.role === 'admin' || body?.role === 'pending'
      ? body.role
      : cur.role
  if (cur.id === actor.id && nextRole !== 'adminsystem') {
    throw createError({ statusCode: 400, statusMessage: 'ไม่สามารถลดสิทธิ์บัญชีที่กำลังใช้งานอยู่ได้' })
  }

  const nextFirstname = body?.firstname !== undefined ? (body.firstname.trim() || cur.firstname) : cur.firstname
  const nextLastname = body?.lastname !== undefined ? (body.lastname.trim() || cur.lastname) : cur.lastname

  let nextPasswordHash = cur.passwordHash
  if (body?.password) {
    if (body.password.length < 6) {
      throw createError({ statusCode: 400, statusMessage: 'รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร' })
    }
    nextPasswordHash = hashPassword(body.password)
  }

  const u = await prisma.cmsAdminUser.update({
    where: { id },
    data: {
      firstname: nextFirstname,
      lastname: nextLastname,
      role: nextRole,
      passwordHash: nextPasswordHash,
      updatedById: by,
      updatedAt: new Date()
    },
    select: { id: true, email: true, firstname: true, lastname: true, role: true, createdAt: true }
  })

  await logActivity(event, {
    actor,
    action: 'USER_UPDATE',
    entity: 'admin-user',
    entityId: u.id,
    summary: body?.password
      ? `เปลี่ยนรหัสผ่านของ ${u.email}`
      : `อัปเดตสิทธิ์ ${u.email} เป็น ${u.role}`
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
