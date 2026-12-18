import { createError } from 'h3'
import nodemailer from 'nodemailer'

export interface MailAttachment {
  filename: string
  content: string
  content_type?: string
  content_id?: string
}

export interface SendEmailInput {
  to: string
  subject: string
  text: string
  html: string
  cc?: string[]
  bcc?: string[]
  attachments?: MailAttachment[]
  idempotencyKey?: string
}

/** Returns true when SMTP or Resend is configured in environment variables. */
export function isMailerConfigured(): boolean {
  const smtpHost = process.env.SMTP_HOST?.trim()
  const smtpUser = process.env.SMTP_USER?.trim()
  const apiKey = process.env.RESEND_API_KEY?.trim()
  const from = process.env.INQUIRY_EMAIL_FROM?.trim() || smtpUser || (smtpHost ? 'noreply@igenco.dev' : '')
  return Boolean(from && (smtpHost || apiKey))
}

/** Sends an email via configured SMTP (Nodemailer) or Resend API. */
export async function sendEmail(input: SendEmailInput): Promise<{ emailId: string }> {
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

  const attachments = input.attachments ?? []

  if (smtpHost) {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      ...(smtpUser && smtpPass ? { auth: { user: smtpUser, pass: smtpPass } } : {})
    })
    const info = await transporter.sendMail({
      from,
      to: input.to,
      cc: input.cc?.length ? input.cc : undefined,
      bcc: input.bcc?.length ? input.bcc : undefined,
      subject: input.subject,
      text: input.text,
      html: input.html,
      attachments: attachments.map(att => ({
        filename: att.filename,
        content: Buffer.from(att.content, 'base64'),
        contentType: att.content_type,
        ...(att.content_id ? { cid: att.content_id } : {})
      }))
    })
    return { emailId: info.messageId || `smtp-${Date.now()}` }
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + apiKey,
      'Content-Type': 'application/json',
      ...(input.idempotencyKey ? { 'Idempotency-Key': input.idempotencyKey } : {})
    },
    body: JSON.stringify({
      from,
      to: [input.to],
      subject: input.subject,
      text: input.text,
      html: input.html,
      cc: input.cc?.length ? input.cc : undefined,
      bcc: input.bcc?.length ? input.bcc : undefined,
      attachments: attachments.length ? attachments : undefined
    }),
    signal: AbortSignal.timeout(8000)
  })
  if (!response.ok) throw new Error('Email provider rejected request')
  const result = await response.json()
  if (typeof result.id !== 'string') throw new Error('Email provider response was incomplete')
  return { emailId: result.id }
}
