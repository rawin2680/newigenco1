# CLAUDE.md — igen-web

> อ่านไฟล์นี้ก่อนแตะโค้ดใน repo นี้ทุกครั้ง
> อ่าน `../README.md` (ภาพรวม platform) และ `../PORTS.md` ก่อนแก้ docker-compose

## repo นี้คืออะไร

เว็บโปรโมต (marketing site) ของ IGEN Platform AI — **ไม่ใช่แอปพลิเคชัน** ไม่มี auth ไม่มี DB
Nuxt 4 + Tailwind v4 · prerender เป็น static ทั้งหมด · deploy บน Apache/Virtualmin และ K8S

Source of truth ของเนื้อหา: `../igen-docs/WEB-DESIGN-SPEC.md` + `../igen-docs/IGEN-Platform.md`

**โครงเว็บลอกจาก `hectosphere.hectocornlabs.com`** ตามคำสั่ง devmix — เหมือน IA, ลำดับ section,
เลย์เอาต์, ระบบสี · **ห้ามนำ asset / copy คำต่อคำ / ฟอนต์ dbHeaven ของเขามาใช้** (ดู WEB-DESIGN-SPEC §1)

## กฎเฉพาะ repo นี้

1. **ห้าม hardcode ข้อความในคอมโพเนนต์** — copy ทั้งหมดอยู่ใน `app/data/*.ts` มี type ที่ `app/types/content.ts`
2. **naming ≠ building** — ความสามารถที่ยังไม่ ship ต้องมี `<IgHorizonBadge>` และห้ามมี CTA "ทดลองใช้"
   horizon ต้องตรงกับ `../igen-docs/PLAN.md` เสมอ
3. **ตัวเลข pilot ในหน้า Solution = "เป้าหมายที่ตกลงร่วมกัน" ไม่ใช่ผลลัพธ์** — ห้ามเปลี่ยนกรอบ
4. **ห้ามเพิ่ม third-party request** (Google Fonts CDN, analytics, pixel, icon CDN)
   ฟอนต์ self-host ผ่าน `@fontsource` · ไอคอนเป็น inline SVG ใน `IgIcon.vue`
   ถ้าจะเพิ่ม analytics ต้อง self-host + consent banner
5. **ห้ามอ้างตัวเลขที่พิสูจน์ไม่ได้** — ไม่มีตัวเลขความแม่นยำกลาง ไม่อ้างชื่อรุ่นโมเดลที่ยังไม่มีจริง
6. **สีต้องใช้ semantic token เท่านั้น** — `bg-surface` · `text-fg-muted` · `border-line` · `text-accent` ฯลฯ
   **ห้ามใช้ `bg-ink-*` / `text-ink-*` / `bg-paper-*` ในคอมโพเนนต์** (พังทันทีในโหมดสว่าง)
   ยกเว้นที่ตั้งใจให้คงที่: `bg-accent-solid` (ปุ่ม/CTA band) · แผงเข้มใช้ `bg-surface-inverse`
   ⚠️ `#B6FF00` contrast กับพื้นขาว ~1.3:1 → เป็น **พื้นหลัง** เท่านั้น ข้อความเขียวใช้ `text-accent-fg`
7. **ขอบของสิ่งที่คลิก/กรอกได้ต้องใช้ `border-control`** (≥3:1 ตาม WCAG 1.4.11)
   `border-line` / `border-line-strong` เป็นเส้นตกแต่ง contrast ไม่ถึงเกณฑ์ ห้ามเอาไปใช้กับ input/ปุ่ม
8. **Accessibility ไม่ใช่ optional** — contrast ≥ 4.5:1 **ทั้งสองธีม** · ทุก interactive ใช้คีย์บอร์ดได้ ·
   ทุก animation ต้องเคารพ `prefers-reduced-motion`
9. **Host port 8200 เท่านั้น** — เปลี่ยนต้องอัปเดต `../PORTS.md` พร้อมกัน

## ระบบธีม (light / dark)

- แหล่งความจริง = class `light` / `dark` บน `<html>` · ค่าเริ่มต้น = ตาม `prefers-color-scheme`
- ตัวแปรธีมอยู่ใน `:root` (light) และ `.dark` (dark) ใน `main.css` → ผูกเข้า utility ผ่าน `@theme inline`
  **ถ้าลบคำว่า `inline` ออก ธีมจะพังทันที** (ค่าถูก freeze ตอน build แล้ว `.dark` ไม่มีผล)
- **inline script ใน `nuxt.config.ts` (`app.head.script`) ต้องอยู่ใน `<head>` และ blocking**
  เป็นตัวใส่ class ก่อน paint — ย้ายไป plugin หรือใส่ `defer` = เห็นหน้าสว่างวาบก่อน (FOUC)
  ตรรกะในสคริปต์ต้องตรงกับ `app/composables/useTheme.ts` เสมอ ถ้าแก้ที่หนึ่งต้องแก้อีกที่
- `IgThemeToggle` ห่อด้วย `<ClientOnly>` — ถอดออกจะเกิด hydration mismatch เพราะ SSR ไม่รู้ค่าใน localStorage

เพิ่มสีใหม่ = แก้ 3 ที่ใน `main.css`: raw palette (ถ้าจำเป็น) → `:root` + `.dark` → `@theme inline`

## ก่อน commit

```bash
npm run typecheck && npm run generate
```

ทั้งสองคำสั่งต้องผ่าน · `nitro.prerender.failOnError` เปิดอยู่ ถ้าหน้าไหนพัง build จะ fail ทันที

เพิ่มหน้าใหม่ = ต้องแก้ 4 ที่: `app/pages/` · `nuxt.config.ts` (prerender.routes) ·
`server/routes/sitemap.xml.ts` · `app/data/site.ts` (nav)

## สิ่งที่พังบ่อย

- **route ที่ไม่รู้จัก** — `app/pages/[solution].vue` เป็น catch-all ระดับบน ต้อง `throw createError(404)` เมื่อ slug ไม่ตรง ไม่งั้นจะ render หน้าว่างแทน 404
- **`/api/contact` ไม่มีในโหมด static** — ฝั่ง client ต้องจับ 404/405 แล้ว fallback เป็น `mailto:` (ทำไว้แล้ว อย่าถอดออก)
- **Rate limit ใน `contact.post.ts` เป็น in-memory** — scale หลาย replica แล้ว limit หย่อน ต้องย้ายไป Redis ก่อน
- **`:root` ตรงกับ `<html>` เสมอ** แม้จะมี class `dark` → `:root .foo {}` จะรั่วเข้าโหมดมืด
  ต้อง scope ด้วย `html:not(.dark) .foo {}` (เคยพลาดกับเงาของ `.ig-card` มาแล้ว)
- **แผงพื้นเข้ม (footer, กล่อง AI ACTION, ปุ่มวงกลม hero) ต้องใช้ `bg-surface-inverse`**
  ห้ามใช้ค่าดิบ `bg-ink-900` — ในโหมดมืดค่านั้นเท่ากับ `--surface` เป๊ะ แผงจะกลืนหายไปทั้งก้อน
  และในโหมดมืด `--surface-inverse` ต้อง **สว่างกว่า** พื้น ไม่ใช่เข้มกว่า (พื้นเกือบดำอยู่แล้ว)
  ข้อความข้างในใช้ `text-on-inverse` / `text-on-inverse-muted` เท่านั้น ห้ามใช้ `text-fg-*`
- **สลับธีมต้องปิด transition ก่อนสลับ class** (`theme-switching` → toggle → reflow → rAF ปลด)
  ถ้าปิดทีหลัง transition จะเริ่มไปแล้วโดนตัดกลางคัน = สีกระตุกค้างครึ่งทาง
- **subset ฟอนต์ `thai` ไม่มี glyph ละติน** — มีผลกับ `scripts/make-og-image.py` (ข้อความไทยผสมอังกฤษจะเป็นกล่องว่าง)
- **`pages/pricing.vue` / `pages/contact.vue` ต้องมาก่อน `[solution].vue`** — Nuxt ให้ static route ชนะ dynamic อยู่แล้ว อย่าเปลี่ยนเป็น slug
