#!/usr/bin/env node
/**
 * สร้าง CSP header จาก build จริง
 *
 * ทำไมต้อง generate: Nuxt ฝัง inline <script> หลายตัวใน HTML (importmap, runtime config,
 * payload ของแต่ละหน้า) และสคริปต์กัน FOUC ของธีมก็เป็น inline เช่นกัน
 * ถ้าตั้ง `script-src 'self'` เฉยๆ เบราว์เซอร์จะบล็อกทั้งหมด → หน้าเว็บพัง
 * ทางเลือกคือ `'unsafe-inline'` (หลวม) หรือ **ไล่ hash ทุกตัว** — สคริปต์นี้เลือกอย่างหลัง
 *
 * hash เปลี่ยนทุกครั้งที่เนื้อหาเปลี่ยน จึงต้องรันหลัง `nuxt generate` เสมอ
 * (ผูกไว้ใน npm script `generate` แล้ว — อย่ารันแยกมือ)
 *
 * ผลลัพธ์: deploy/nginx/csp.conf  (nginx include เข้าไปใน server block)
 *          deploy/apache/csp.conf (สำหรับโหมด Apache docroot)
 */
import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DIST = join(ROOT, '.output', 'public')

/** <script> ที่ไม่มี src = inline → ต้องมี hash ใน CSP */
const INLINE_SCRIPT = /<script(?![^>]*\ssrc=)[^>]*>([\s\S]+?)<\/script>/g

async function* htmlFiles(dir) {
  let entries
  try {
    entries = await readdir(dir, { withFileTypes: true })
  }
  catch {
    throw new Error(`ไม่พบ ${DIST} — รัน \`nuxt generate\` ก่อน`)
  }
  for (const e of entries) {
    const p = join(dir, e.name)
    if (e.isDirectory()) yield * htmlFiles(p)
    else if (e.name.endsWith('.html')) yield p
  }
}

const hashes = new Set()
let files = 0

for await (const file of htmlFiles(DIST)) {
  files++
  const html = await readFile(file, 'utf8')
  for (const [, body] of html.matchAll(INLINE_SCRIPT)) {
    // ต้อง hash เนื้อหาดิบ ไม่ trim — เบราว์เซอร์คิดจากไบต์ระหว่างแท็บพอดี
    hashes.add(`'sha256-${createHash('sha256').update(body, 'utf8').digest('base64')}'`)
  }
}

if (!files) throw new Error(`ไม่เจอไฟล์ .html ใน ${DIST}`)

const scriptSrc = ["'self'", ...[...hashes].sort()].join(' ')

const policy = [
  `default-src 'self'`,
  `script-src ${scriptSrc}`,
  // Nuxt inline critical CSS → style-src เลี่ยง 'unsafe-inline' ไม่ได้
  // (ถ้าจะตัดออกต้องปิด features.inlineStyles แลกกับ LCP แย่ลง)
  `style-src 'self' 'unsafe-inline'`,
  `img-src 'self' data:`,
  `font-src 'self'`,
  `connect-src 'self'`,
  `frame-ancestors 'none'`,
  `base-uri 'self'`,
  `form-action 'self'`,
  `object-src 'none'`,
].join('; ')

const banner = `# สร้างโดย scripts/gen-csp.mjs — ห้ามแก้มือ (ถูกเขียนทับทุก build)\n`
  + `# ${files} ไฟล์ HTML · ${hashes.size} inline script\n`

await mkdir(join(ROOT, 'deploy', 'nginx'), { recursive: true })
await mkdir(join(ROOT, 'deploy', 'apache'), { recursive: true })

await writeFile(
  join(ROOT, 'deploy', 'nginx', 'csp.conf'),
  `${banner}add_header Content-Security-Policy "${policy}" always;\n`,
)

await writeFile(
  join(ROOT, 'deploy', 'apache', 'csp.conf'),
  `${banner}<IfModule mod_headers.c>\n  Header always set Content-Security-Policy "${policy}"\n</IfModule>\n`,
)

console.info(`[csp] ${files} ไฟล์ HTML · ${hashes.size} inline script → deploy/{nginx,apache}/csp.conf`)
