import { createError, defineEventHandler, readBody } from 'h3'
import nodemailer from 'nodemailer'
import { isValidEmail } from '../../../shared/contactPage'
import { inquiryReplyHtml, inquiryReplyText, REPLY_MESSAGE_LIMIT, REPLY_PDF_LIMIT, REPLY_SUBJECT_LIMIT } from '../../../shared/inquiryReply'
import { requireAdminUser } from '../../utils/auth'
import { getPrisma } from '../../utils/prisma'
import { logActivity } from '../../utils/activityLog'
import { readInquiryEmailTemplate, readInquiryLogo } from '../../utils/inquiryEmailTemplate'
import { inquiryLogoMediaId } from '../../../shared/inquiryEmailTemplate'

function readCopyRecipients(value: unknown) {
  if (value === undefined) return []
  if (!Array.isArray(value) || value.length > 5 || value.some(email =>
    typeof email !== 'string' || email.length > 254 || !isValidEmail(email) || /[,;]/.test(email)
  )) throw createError({ statusCode: 400, message: 'กรุณาตรวจอีเมลในช่อง CC / BCC (สูงสุดช่องละ 5 รายการ)' })
  return [...new Set(value.map((email: string) => email.trim().toLowerCase()))]
}

function readAttachment(value: unknown) {
  if (value === undefined) return undefined
  const file = value as { filename?: unknown; content?: unknown } | null
  if (!file || typeof file.filename !== 'string' || file.filename.length > 160 ||
      /[\/\\\u0000-\u001f]/.test(file.filename) || !/\.pdf$/i.test(file.filename) ||
      typeof file.content !== 'string' || file.content.length > Math.ceil(REPLY_PDF_LIMIT / 3) * 4 ||
      !/^[A-Za-z0-9+/]+={0,2}$/.test(file.content)) {
    throw createError({ statusCode: 400, message: 'แนบได้เฉพาะไฟล์ PDF ขนาดไม่เกิน 2 MB' })
  }
  const bytes = Buffer.from(file.content, 'base64')
  if (bytes.length > REPLY_PDF_LIMIT || bytes.toString('base64') !== file.content ||
      bytes.subarray(0, 5).toString() !== '%PDF-') {
    throw createError({ statusCode: 400, message: 'ตรวจสอบไฟล์ PDF ไม่สำเร็จ' })
  }
  return { filename: file.filename, content: file.content }
}

export default defineEventHandler(async event => {
  const actor = requireAdminUser(event)
  const body = await readBody<{
    documentId?: unknown
    subject?: unknown
    message?: unknown
    requestId?: unknown
    cc?: unknown
    bcc?: unknown
    attachment?: unknown
    templateVersion?: unknown
  }>(event)

  const documentId = typeof body?.documentId === 'string' ? body.documentId.trim() : ''
  const subject = typeof body?.subject === 'string' ? body.subject.trim() : ''
  const message = typeof body?.message === 'string' ? body.message.trim() : ''
  const requestId = typeof body?.requestId === 'string' ? body.requestId : ''
  if (!documentId || documentId.length > 128 || !subject || subject.length > REPLY_SUBJECT_LIMIT ||
      /[\r\n]/.test(subject) || !message || message.length > REPLY_MESSAGE_LIMIT ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId)) {
    throw createError({ statusCode: 400, message: 'กรุณาตรวจหัวข้อและข้อความอีเมล' })
  }
  const cc = readCopyRecipients(body?.cc)
  const bcc = readCopyRecipients(body?.bcc)
  const attachment = readAttachment(body?.attachment)

  const prisma = await getPrisma()
  const inquiry = await prisma.cmsInquiry.findUnique({
    where: { documentId }, select: { email: true }
  })
  if (!inquiry) throw createError({ statusCode: 404, message: 'ไม่พบรายการติดต่อนี้' })

  const recipient = inquiry.email.trim()
  if (!isValidEmail(recipient) || /[,;]/.test(recipient)) {
    throw createError({ statusCode: 422, message: 'อีเมลลูกค้าไม่ถูกต้อง' })
  }
  const address = recipient.toLowerCase()
  if (cc.includes(address) || bcc.includes(address) || bcc.some(email => cc.includes(email))) {
    throw createError({ statusCode: 400, message: 'อีเมลผู้รับและอีเมลสำเนาต้องไม่ซ้ำกัน' })
  }

  const smtpHost = process.env.SMTP_HOST?.trim()
  const smtpPort = Number(process.env.SMTP_PORT) || 587
  const smtpUser = process.env.SMTP_USER?.trim()
  const smtpPass = process.env.SMTP_PASS?.trim()
  const smtpSecure = process.env.SMTP_SECURE === 'true' || smtpPort === 465
  const apiKey = process.env.RESEND_API_KEY?.trim()
  const from = process.env.INQUIRY_EMAIL_FROM?.trim() || smtpUser || (smtpHost ? 'noreply@igenco.dev' : '')
  if (!from || (!smtpHost && !apiKey)) {
    throw createError({ statusCode: 503, message: 'ยังไม่ได้ตั้งค่าบัญชีผู้ส่งอีเมลสำหรับระบบนี้ (SMTP หรือ RESEND_API_KEY)' })
  }

  const template = await readInquiryEmailTemplate()
  if (body?.templateVersion !== undefined && body.templateVersion !== template.version) {
    throw createError({ statusCode: 409, message: 'เทมเพลตอีเมลเปลี่ยนแล้ว กรุณาตรวจตัวอย่างล่าสุดก่อนส่ง' })
  }
  const logo = await readInquiryLogo(template.data.logoUrl)
  if (inquiryLogoMediaId(template.data.logoUrl) && !logo) {
    throw createError({ statusCode: 409, message: 'หาไฟล์โลโก้ที่บันทึกไว้ไม่พบ กรุณาอัปโหลดโลโก้ใหม่ในเทมเพลต' })
  }
  const attachments = [...(attachment ? [attachment] : []), ...(logo ? [logo] : [])]

  let emailId: string
  try {
    if (smtpHost) {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpSecure,
        ...(smtpUser && smtpPass ? { auth: { user: smtpUser, pass: smtpPass } } : {})
      })
      const info = await transporter.sendMail({
        from,
        to: recipient,
        cc: cc.length ? cc : undefined,
        bcc: bcc.length ? bcc : undefined,
        subject,
        text: inquiryReplyText(message, template.data),
        html: inquiryReplyHtml(message, template.data, !!logo),
        attachments: attachments.map(att => ({
          filename: att.filename,
          content: Buffer.from(att.content, 'base64'),
          contentType: att.content_type,
          ...(att.content_id ? { cid: att.content_id } : {})
        }))
      })
      emailId = info.messageId || `smtp-${requestId}`
    } else {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + apiKey,
          'Content-Type': 'application/json',
          'Idempotency-Key': `inquiry-reply/${actor.id}/${requestId}`
        },
        body: JSON.stringify({
          from, to: [recipient], subject, text: inquiryReplyText(message, template.data), html: inquiryReplyHtml(message, template.data, !!logo),
          cc: cc.length ? cc : undefined,
          bcc: bcc.length ? bcc : undefined,
          attachments: attachments.length ? attachments : undefined
        }),
        signal: AbortSignal.timeout(8000)
      })
      if (!response.ok) throw new Error('Email provider rejected request')

      const result = await response.json()
      if (typeof result.id !== 'string') throw new Error('Email provider response was incomplete')
      emailId = result.id
    }
  } catch {
    throw createError({ statusCode: 502, message: 'ยืนยันผลการส่งไม่ได้ กรุณาลองส่งข้อความเดิมอีกครั้ง' })
  }

  const lastRepliedAt = new Date()
  const savedStatus = await prisma.cmsInquiry.updateMany({
    where: { documentId }, data: { lastRepliedAt }
  }).then(result => result.count > 0).catch(() => false)

  await logActivity(event, {
    actor, action: 'SEND_EMAIL', entity: 'inquiry', entityId: documentId,
    summary: 'ส่งอีเมลตอบกลับรายการติดต่อ', meta: { emailId }
  })
  return { ok: true, lastRepliedAt: savedStatus ? lastRepliedAt.toISOString() : null }
})
