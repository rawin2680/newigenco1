import { createHash, randomBytes } from 'node:crypto'
import { getRequestURL, type H3Event } from 'h3'
import { getPrisma } from './prisma'

export const PASSWORD_RESET_TTL_MS = 15 * 60 * 1000
export const PASSWORD_MIN_LENGTH = 12
export const PASSWORD_MAX_LENGTH = 128

let tableReady = false

/** Ensures the password reset token table exists in MariaDB. */
export async function ensurePasswordResetTable(): Promise<void> {
  if (tableReady) return
  const prisma = await getPrisma()
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS cms_password_reset_tokens (
      id INT NOT NULL AUTO_INCREMENT,
      user_id INT NOT NULL,
      token_hash VARCHAR(128) NOT NULL,
      expires_at DATETIME(3) NOT NULL,
      used_at DATETIME(3) NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      PRIMARY KEY (id),
      UNIQUE KEY cms_password_reset_tokens_token_hash_key (token_hash),
      KEY cms_password_reset_tokens_user_idx (user_id),
      KEY cms_password_reset_tokens_expires_idx (expires_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `)
  tableReady = true
}

/** Generates a 32-byte random hex token and its SHA-256 hash. */
export function generateResetTokenPair(): { rawToken: string; tokenHash: string } {
  const rawToken = randomBytes(32).toString('hex')
  return { rawToken, tokenHash: hashResetToken(rawToken) }
}

/** Hashes a raw reset token using SHA-256. */
export function hashResetToken(rawToken: string): string {
  return createHash('sha256').update(rawToken).digest('hex')
}

/** Resolves the public origin for password reset links. */
export function resolveResetOrigin(event: H3Event): string {
  const configured = process.env.NUXT_PUBLIC_SITE_URL?.trim() || process.env.SITE_URL?.trim()
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/+$/, '')
  }
  return getRequestURL(event).origin
}

/** Escapes HTML special characters for safe email rendering. */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/** Builds plain text and HTML content for password reset emails. */
export function buildPasswordResetEmail(resetUrl: string, firstname?: string | null) {
  const greeting = firstname?.trim() ? `สวัสดีคุณ ${firstname.trim()},` : 'สวัสดี,'
  const safeUrl = escapeHtml(resetUrl)
  const text = [
    greeting,
    '',
    'เราได้รับคำขอตั้งรหัสผ่านใหม่สำหรับบัญชี IGENCO Admin Portal ของคุณ',
    `กรุณาเปิดลิงก์ด้านล่างภายใน 15 นาทีเพื่อตั้งรหัสผ่านใหม่:`,
    resetUrl,
    '',
    'หากคุณไม่ได้เป็นผู้ส่งคำขอนี้ สามารถละเว้นอีเมลฉบับนี้ได้ รหัสผ่านเดิมของคุณจะไม่ถูกเปลี่ยนแปลง'
  ].join('\n')

  const html = `
    <div style="font-family: 'Prompt', Arial, sans-serif; background:#f4f7f5; padding:24px;">
      <div style="max-width:560px; margin:0 auto; background:#ffffff; border-radius:16px; overflow:hidden; border:1px solid #e2e8f0;">
        <div style="background:#00A854; color:#ffffff; padding:20px 24px;">
          <h2 style="margin:0; font-size:20px;">IGENCO Admin Portal</h2>
          <p style="margin:6px 0 0; font-size:13px; opacity:0.9;">คำขอตั้งรหัสผ่านใหม่ (Reset Password)</p>
        </div>
        <div style="padding:24px; color:#1e293b; font-size:14px; line-height:1.7;">
          <p style="margin-top:0;">${escapeHtml(greeting)}</p>
          <p>เราได้รับคำขอตั้งรหัสผ่านใหม่สำหรับบัญชีของคุณ กรุณากดปุ่มด้านล่างภายใน <strong>15 นาที</strong> เพื่อกำหนดรหัสผ่านใหม่:</p>
          <p style="margin:24px 0; text-align:center;">
            <a href="${safeUrl}" style="display:inline-block; background:#00C864; color:#022C22; font-weight:700; text-decoration:none; padding:12px 24px; border-radius:10px;">
              ตั้งรหัสผ่านใหม่
            </a>
          </p>
          <p style="font-size:12px; color:#64748b; word-break:break-all;">
            หากปุ่มใช้งานไม่ได้ สามารถคัดลอกลิงก์นี้ไปวางในเบราว์เซอร์:<br>${safeUrl}
          </p>
          <hr style="border:none; border-top:1px solid #e2e8f0; margin:20px 0;">
          <p style="font-size:12px; color:#64748b; margin-bottom:0;">
            หากคุณไม่ได้เป็นผู้ส่งคำขอนี้ สามารถละเว้นอีเมลฉบับนี้ได้ รหัสผ่านเดิมของคุณจะยังคงปลอดภัย
          </p>
        </div>
      </div>
    </div>
  `
  return { text, html }
}
