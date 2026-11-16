# IGENCO Site — Execution scope (read first)

> ตัดสินใจโดย devmix 2026-11-16 · เลือก "ทางเลือก 1" — ทำเป็น **prototype** ก่อน แล้วน้องในทีมทำส่วนที่เหลือต่อ

**Branch:** `feat/igenco-corporate-cms` · **Spec:** `docs/superpowers/specs/2026-11-16-igenco-site-cms-design.md` · **Prototype UI:** `docs/prototype/index.html`

**วิธีทำ:** `superpowers:subagent-driven-development` — 1 implementer + 1 task reviewer ต่อ task, review ทั้ง branch ตอนจบ
ใช้ model ระดับกลางเป็นขั้นต่ำสำหรับ reviewer, ระดับถูกสำหรับ task กลไก (ตาม skill) — devmix ขอให้คุมค่าใช้จ่าย

## รอบนี้ทำ (11 tasks ตามลำดับ)

| # | Plan | Task |
|---|---|---|
| 1 | `2026-11-16-igenco-01-cms-and-migration.md` | Task 1 — Scaffold Strapi in `cms/` |
| 2 | 〃 | Task 2 — Content model |
| 3 | 〃 | Task 5 — Migration transforms (tested) |
| 4 | 〃 | Task 6 — Migration load into Strapi (idempotent) |
| 5 | `2026-11-16-igenco-02-public-site.md` | Task 1 — SSR runtime, CMS client, media proxy |
| 6 | 〃 | Task 2 — Cached content API + sanitizer |
| 7 | 〃 | Task 3 — Move IGEN Platform AI under `/igen-platform-ai` |
| 8 | 〃 | Task 4 — Corporate header/footer |
| 9 | 〃 | Task 5 — Home page |
| 10 | 〃 | Task 6 — Products pages |
| 11 | 〃 | Task 7 — News, customers, company pages, contact |

## ข้ามไว้ให้น้องในทีมทำต่อ (plan เขียนไว้ครบแล้ว)

- Plan 1 Task 3 (SSO sso.igenco.dev — รอ realm/client จาก IT), Task 4 (preview/webhook ฝั่ง CMS)
- Plan 2 Task 8 (SEO/JSON-LD/sitemap), Task 9 (redirects 301), Task 10 (preview + revalidate)
- Plan 3 ทั้งหมด (deploy Virtualmin, CSP nonce, backup, เขียน CLAUDE.md ใหม่)

## ผลกระทบจากการข้าม (ruling สำหรับรอบ prototype)

- **Plan 2 Task 1 Step:** `isPreview` และ env preview/revalidate ยังสร้างไว้ตาม interface (Task 2 ใช้) แต่ไม่มี endpoint `/api/preview` จนกว่าจะทำ Task 10 — `isPreview` คืน `false` เสมอเมื่อไม่มี cookie
- **Sitemap/robots เดิม** ยังชี้ route เก่า (`/government` ฯลฯ) → หลัง Plan 2 Task 3 ให้แก้ path ใน `server/routes/sitemap.xml.ts` ให้ตรง `/igen-platform-ai/...` แบบขั้นต่ำ (เต็มรูปแบบอยู่ใน Task 8)
- **หน้าเว็บยังใช้ `useSeoMeta` ธรรมดา** (title/description) ต่อหน้า — `usePageSeo` มาใน Task 8
- **Contact form** ใช้ `/api/contact` เดิม — ยังไม่มี CSP nonce (Plan 3 Task 2) ดังนั้น `npm run dev`/`build` ไม่ต้องรัน `gen-csp.mjs` อีก (ลบออกจาก script `generate` ได้ใน Plan 2 Task 1)
- **Admin login** ใช้ Super Admin แบบรหัสผ่านไปก่อน (break-glass account จาก Plan 1 Task 1)

## ก่อนเริ่ม session ใหม่

1. `git checkout feat/igenco-corporate-cms`
2. ไม่ต้องพึ่ง igen-infra — Postgres dev อยู่ใน repo นี้ (`docker-compose.dev.yml`, port 5437) สร้างใน Plan 1 Task 1 Step 0 · เครื่องต้องมี Docker เท่านั้น
3. โหลด skill `superpowers:subagent-driven-development` แล้วชี้ไปที่ไฟล์นี้ + plan 01/02
