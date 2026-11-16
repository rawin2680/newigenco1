# Changelog

บันทึกการเปลี่ยนแปลงของ igen-web — รูปแบบตาม [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
และใช้ [Semantic Versioning](https://semver.org/) (ก่อน 1.0: ฟีเจอร์ใหม่ = minor, แก้บั๊ก = patch)

## [0.2.0] — 2026-11-16

อัปเดตตามการสำรวจ stylesheet ของเว็บต้นแบบ `hectosphere.hectocornlabs.com` รอบ 2026-11-16
(รายละเอียด token ทั้งหมดอยู่ที่ `../igen-docs/WEB-DESIGN-SPEC.md` §3)

### Added

- **สีเน้นประจำหน้า Solution** — field `tone` ใน `app/data/solutions.ts` + class `.tone-*` ใน `main.css`
  - `/government` = เขียวมะนาว · `/state-enterprise` = teal · `/enterprise` = ม่วง
  - ปรับค่าจากต้นแบบให้ผ่าน contrast ≥ 4.5:1 ทั้งสองธีม · ปุ่มและ CTA band ยังเป็นเขียวมะนาว
  - semantic token ใหม่: `tone-fg` · `tone-solid` · `tone-on` · `tone-tint` · `tone-border`
- **ข้อความไล่สี** `.ig-text-gradient` ใน H1 หน้าแรก (ต่ำสุด 4.77:1 ทุกจุดของ gradient · forced-colors ถอดเป็นสีทึบ)
- **Motion** — ปิดทั้งหมดเมื่อ `prefers-reduced-motion`
  - `ig-float` การ์ดใน hero ลอยขึ้นลง
  - `ig-pop` + `ig-item` เนื้อหาแผง use case ไล่เข้าทีละชิ้น เล่นใหม่ทุกครั้งที่สลับแท็บ
  - `ig-glow-enter` แสงเขียวด้านบนหน้า Pricing
- **หน้า Contact** — eyebrow แบบ chip (`IgSectionHeading` prop ใหม่ `eyebrowStyle`, ค่าเริ่มต้น `text` หน้าอื่นไม่เปลี่ยน)
  และวงกลมไอคอน 64px สำหรับช่องทางติดต่อ (เบอร์โทรเป็นลิงก์ `tel:` เมื่อกรอก `contact.phone`)
- utility `bg-accent-tint`

### Changed

- ย้าย copy ทั้งหมดของหน้า Contact ไป `app/data/contact.ts` (type `ContactPageContent`) ตามกฎข้อ 1
- `[solution].vue` ใช้ semantic token แทนค่าดิบ `lime-500/*`

### Fixed

- **หน้า Solution ว่างเปล่าเมื่อเปลี่ยน route ฝั่ง client** (ต้อง reload ถึงจะแสดง) — template มี comment อยู่เหนือ root `<div>`
  ทำให้เป็น 2 root node แล้ว page transition `out-in` render ไม่ได้ (`NUXT_E4004`)
- **ขอบช่องกรอกตอน focus มองแทบไม่เห็น** — เดิม `lime-600` ได้ 1.93:1 → `accent-fg` 2px (5.13:1 สว่าง / 15.53:1 มืด)

### Removed

- ไฟล์ใน `.claude/autoharness/` ออกจาก git (ถูก commit ไปก่อนตั้งกฎ ignore) · กฎเปลี่ยนเป็น `.claude/autoharness/`

## [0.1.0] — 2026-11-16

### Added

- เว็บโปรโมต IGEN Platform AI (Nuxt 4 + Tailwind v4, prerender เป็น static ทั้งหมด)
  โครง IA / ลำดับ section / เลย์เอาต์อ้างอิง `hectosphere.hectocornlabs.com`
- หน้า `/` · `/pricing` · `/government` · `/state-enterprise` · `/enterprise` · `/contact` · 404
- ระบบธีม light / dark ด้วย semantic token (`@theme inline`) + inline script กัน FOUC
- ฟอร์มติดต่อ (`/api/contact`) พร้อม fallback เป็น `mailto:` เมื่อ deploy แบบ static
- สร้าง CSP config สำหรับ nginx / Apache ตอน `generate`

[0.2.0]: https://gitlab.igenco.dev/devmix/igen-web/-/compare/v0.1.0...v0.2.0
[0.1.0]: https://gitlab.igenco.dev/devmix/igen-web/-/tags/v0.1.0
