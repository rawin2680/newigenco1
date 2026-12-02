# แผนเลิกใช้ Strapi (ฉบับที่ 2 · ตามที่ RAWIN เลือก)

เขียนเมื่อ 2 ธันวาคม 2569 · แทนฉบับแรก (ฉบับแรกเก็บไว้ที่ `docs/migration-plan-v1.md`)
อ่านจากโค้ดใน `/Users/m2/Downloads/newigenco1-main` (branch `merge-friend-2026-11-30`)

> **เอกสารนี้เป็นแผนอย่างเดียว** ยังไม่ได้แก้โค้ด ไม่ได้แตะฐานข้อมูล และไม่ได้ push อะไร

---

## 0. สิ่งที่ RAWIN เลือกแล้ว

| เรื่อง | ที่เลือก |
|---|---|
| ตัวเชื่อมฐานข้อมูล | **Prisma** |
| ฐานข้อมูล | **PostgreSQL** (ตัวเดียว เก็บทุกอย่าง) |
| รูปภาพ | **เก็บในฐานข้อมูลเลย** (คอลัมน์ `bytea`) ย่อรูปอัตโนมัติให้ไม่เกินประมาณ 1.5MB |
| วิดีโอ | **ไม่อัปโหลดแล้ว** ใช้ลิงก์ YouTube หรือลิงก์ภายนอกแทน |
| ล็อกอินแอดมิน | **แบบเดิม** อีเมล + รหัสผ่าน (ใช้รหัสผ่านเดิมของแต่ละคนได้ต่อ) ยังไม่ทำ Google login |
| บริการเสริม | **ไม่ใช้เลย** (ไม่มี Vercel Blob, ไม่มี MinIO, ไม่มี R2) |
| ทดสอบ | บน Vercel ผ่าน **branch แยก `no-strapi`** + **Preview URL** + **PostgreSQL ทดสอบแยกบน Railway** ไม่แตะ `main` และไม่แตะเว็บจริง |
| ที่อยู่สุดท้าย | **เซิร์ฟเวอร์ของ RAWIN เอง** (Node + PostgreSQL + Nginx ใน Docker) ย้ายด้วย `pg_dump` / `pg_restore` ครั้งเดียว ได้ทั้งข้อมูลและรูป |

**ทำไมเก็บรูปในฐานข้อมูลถึงเหมาะกับงานนี้:** ตอนย้ายไปเซิร์ฟเวอร์ของตัวเอง สำรองไฟล์ฐานข้อมูลไฟล์เดียวก็ได้ครบทั้งข้อความและรูป ไม่ต้องย้ายโฟลเดอร์รูปแยก และไม่ต้องจ่ายค่าที่เก็บไฟล์

**ข้อจำกัดที่ต้องรู้:** Vercel รับคำขอได้ไม่เกิน 4.5MB และส่งคำตอบได้ไม่เกิน 4.5MB ต่อครั้ง จึงต้องย่อรูปในเบราว์เซอร์ก่อนส่ง และเก็บรูปไม่เกินราว 1.5MB ต่อรูป (เมื่อย้ายไปเซิร์ฟเวอร์ของตัวเองแล้ว ข้อจำกัดนี้หายไป แต่รูปเล็กก็ยังทำให้เว็บเร็วกว่า)

---

## 1. ภาพรวมก่อนและหลัง

**ตอนนี้**
```
เบราว์เซอร์ → Nuxt (Vercel) → Strapi (Railway) → PostgreSQL (Railway)
                                   └→ โฟลเดอร์รูป public/uploads ในเครื่อง Strapi
```

**ช่วงทดสอบ (branch `no-strapi`)**
```
เบราว์เซอร์ → Nuxt Preview URL (Vercel) → server/api ของ Nuxt + Prisma → PostgreSQL ทดสอบ (Railway)
                                                                    (ข้อมูล + รูป อยู่ในนี้ทั้งหมด)
```

**ปลายทาง (เซิร์ฟเวอร์ของตัวเอง)**
```
เบราว์เซอร์ → Nginx (HTTPS) → Nuxt (Node, Docker) → PostgreSQL (Docker)
```

เว็บจริงตอนนี้ (`https://newigenco1.vercel.app` + Strapi บน Railway) **ทำงานต่อตามเดิม** ตลอดช่วงทดสอบ จนถึงวันย้ายจริง

---

## 2. สิ่งที่ Strapi ทำอยู่ ซึ่งต้องสร้างใหม่

| # | สิ่งที่ Strapi ทำ | อยู่ที่ไหนตอนนี้ | ระบบใหม่ทำอย่างไร |
|---|---|---|---|
| 1 | ตารางเนื้อหา 8 ตาราง: `products`, `news_articles`, `portfolio_cases`, `inquiries`, `contact_pages`, `activity_logs`, `capabilities`, `cases` | `backend/src/api/*/content-types/*/schema.json` | เขียนเป็น model ใน `frontend/prisma/schema.prisma` |
| 2 | **ฉบับร่าง / เผยแพร่**: Strapi 5 เก็บ 1 รายการเป็น 2 แถว (แถวร่าง `published_at` ว่าง, แถวเผยแพร่ `published_at` มีค่า) ใช้ `document_id` เดียวกัน | publish/unpublish ใน `server/api/admin/collection/[uid]/[id]/publish.post.ts` | **1 แถวต่อ 1 รายการ** มี `status` (`draft` / `published`), `published_at` และ `draft_data` (เก็บการแก้ไขที่ยังไม่กดเผยแพร่) หน้าแอดมินทำงานเหมือนเดิม คือบันทึกแล้วกดเผยแพร่ |
| 3 | `document_id` ใช้ใน URL ข่าว `/news/doc-<documentId>` | `useNews.ts`, `pages/admin/index.vue` | เก็บค่าเดิมในคอลัมน์ `document_id` เพื่อให้ **ลิงก์ข่าวเก่ายังเปิดได้** รายการใหม่สร้างรหัสแบบเดียวกัน |
| 4 | คลังรูป: ตาราง `files` (ข้อมูลไฟล์) + `files_related_mph` (บอกว่ารูปไหนเป็นของรายการไหน) ไฟล์จริงอยู่ในโฟลเดอร์ `public/uploads` ของ Strapi | `server/api/admin/upload.post.ts`, `server/api/admin/news/upload.post.ts` | ตาราง `media` เก็บตัวรูปเป็น `bytea` + คอลัมน์ `image_id` / `cover_image_id` ชี้ตรงไปที่รูป เปิดรูปผ่าน `/api/media/<id>` |
| 5 | ล็อกอินแอดมิน: ตรวจอีเมล/รหัสผ่านกับ `admin_users` (รหัสผ่านเก็บแบบ bcrypt) แล้วให้ token เก็บในคุกกี้ `igenco_admin_token` | `server/api/admin/login.post.ts`, `me.get.ts`, `logout.post.ts`, `server/utils/strapiAdmin.ts` | ตรวจรหัสผ่านเองด้วย `bcryptjs` กับค่า hash เดิมที่คัดลอกมา **รหัสผ่านเดิมใช้ได้เลย** เก็บ session ในคุกกี้ที่เซ็นด้วยกุญแจลับ |
| 6 | สิทธิ์: คนทั่วไปอ่านได้เฉพาะของที่เผยแพร่ + ส่งฟอร์มติดต่อได้; แอดมินแก้ได้ทั้งหมด | `bootstrap()` ใน `backend/src/index.ts`, `ALLOWED_COLLECTION_UIDS` | middleware กันทุก `/api/admin/**`; API สาธารณะเลือกเฉพาะ `status = 'published'` และยังไม่ถูกลบ |
| 7 | ซ่อนบล็อกข่าวที่ `visible` ไม่ใช่ `true` ก่อนส่งให้หน้าเว็บ | `backend/src/api/news-article/controllers/news-article.ts` | ทำแบบเดียวกันใน API ข่าวสาธารณะ |
| 8 | Activity log: บันทึก create / update / delete / publish / login / logout พร้อมส่วนที่เปลี่ยน, IP, อีเมล; ห้ามแก้/ลบ log; ตัดคำลับ (password, token) ทิ้ง | `backend/src/utils/activityLog.ts`, `components/ActivityLogViewer.vue` | ย้ายฟังก์ชันเดิม (`diff`, `snapshot`, `clean`) มาไว้ `server/utils/audit.ts` เขียน log ใน transaction เดียวกับการแก้ข้อมูล + trigger ในฐานข้อมูลห้าม UPDATE/DELETE ตาราง log |
| 9 | Seed ข้อมูลตัวอย่างทุกครั้งที่ Strapi เริ่ม (ข่าว 3, portfolio, สินค้า 11, หน้าติดต่อว่าง, กู้รายละเอียดจาก JSON) | `backend/src/index.ts` (~31KB), `restorePublished*.ts`, `*-details-import.json` | `prisma/seed.ts` รันเองครั้งเดียวสำหรับเครื่องใหม่ ไม่รันอัตโนมัติ |
| 10 | ตรวจข้อมูล (ความยาว, ช่องบังคับ, enum, ค่าไม่ซ้ำ) | schema.json + `server/utils/validate*Payload.ts` | ใช้ validator เดิมต่อ + ข้อจำกัดในตาราง |
| 11 | `created_by_id`, `updated_by_id`, `created_at`, `updated_at` | ทุกตาราง | เก็บต่อ + เพิ่ม `deleted_at`, `deleted_by_id` ตามที่เสนอใน `docs/schema.svg` v7 (ลบแบบซ่อน กู้คืนได้) |
| 12 | API สาธารณะ `/api/products`, `/api/news-articles`, `/api/portfolio-cases`, `/api/contact-page`, `/api/inquiries` | `composables/useStrapiContent.ts` | `server/api/public/*` ส่งข้อมูล **รูปแบบเดิม** (`{ data: [...] }`, มี `documentId`, `image.url`) หน้าเว็บแทบไม่ต้องแก้ |

ไม่ต้องย้าย: `up_*` (users-permissions), `strapi_*` (ระบบภายใน), `admin_roles`, `admin_permissions`, `i18n_locale`, ตาราง `*_lnk`

---

## 3. ตารางใหม่

ตารางใหม่ทั้งหมดอยู่ใน **schema ชื่อ `cms`** (เหมือนโฟลเดอร์แยกในฐานข้อมูล) ตารางเดิมของ Strapi อยู่ใน `public` ต่อไป **ไม่ถูกแก้** จึงย้อนกลับได้เสมอ
วิธีบอก Prisma: ใส่ `?schema=cms` ต่อท้าย `DATABASE_URL`

| ตาราง | คัดลอกมาจาก | คอลัมน์สำคัญ |
|---|---|---|
| `cms.admin_users` | `public.admin_users` | `email` (ไม่ซ้ำ), `firstname`, `lastname`, `password` (hash เดิม), `is_active`, `last_login_at` |
| `cms.products` | `public.products` | `document_id`, `status`, `published_at`, `draft_data`, `image_id`, `sort_order`, `slug`, `features`, `blocks`, `seo_*` |
| `cms.news_articles` | `public.news_articles` | `document_id`, `status`, `published_at`, `draft_data`, `cover_image_id`, `detail`, `blocks`, `legacy_id`, `slug`, `sort_order` |
| `cms.portfolio_cases` | `public.portfolio_cases` | `document_id`, `status`, `published_at`, `draft_data`, `image_id`, `results`, `tags` |
| `cms.contact_page` | `public.contact_pages` | มีแถวเดียวเสมอ **แก้ปัญหาเดิม:** `map_url`, `directions_url` เป็น `varchar(500)` ให้ตรงกับที่หน้าแอดมินอนุญาต (เดิม DB เป็น 255) |
| `cms.inquiries` | `public.inquiries` | `follow_up_status`, `admin_note` |
| `cms.media` | `public.files` + ไฟล์จริงใน `public/uploads` | `data` (**bytea ตัวรูป**), `mime`, `size`, `width`, `height`, `original_name`, `alt`, `sha256`, `old_url` (URL เดิมของ Strapi ไว้เปลี่ยนลิงก์ใน JSON) |
| `cms.activity_logs` | `public.activity_logs` | เหมือนเดิม + trigger ห้ามแก้/ลบ |
| `cms.capabilities`, `cms.cases` | `public.capabilities`, `public.cases` | **รอ RAWIN ตัดสิน** ตอนนี้ไม่มี API และหน้าเว็บใช้ข้อมูลจำลอง (คำถามข้อ 4) |

ทุกตารางเนื้อหามี `id`, `created_at`, `updated_at`, `created_by_id`, `updated_by_id`, `deleted_at`, `deleted_by_id`
ไม่มีตาราง `files_related_mph` แล้ว เพราะมีแค่ 3 ตารางที่มีรูป (products, news_articles, portfolio_cases) ใช้คอลัมน์ชี้ตรง ๆ ง่ายกว่า

**ไฟล์ใหม่ใน `frontend/`**
```
prisma/schema.prisma          ← โครงตารางทั้งหมด
prisma/migrations/            ← ไฟล์ SQL สร้างตาราง (เก็บใน git)
prisma/seed.ts                ← ข้อมูลตัวอย่างสำหรับเครื่องใหม่
scripts/copy-from-strapi.ts   ← คัดลอกข้อมูล + รูป จาก Strapi มา cms
server/utils/db.ts            ← สร้าง PrismaClient ครั้งเดียว
server/utils/session.ts       ← ล็อกอิน / คุกกี้
server/utils/audit.ts         ← activity log
server/utils/image.ts         ← ตรวจและย่อรูป
server/middleware/admin.ts    ← กันทุก /api/admin/**
server/api/public/*.ts        ← API ให้หน้าเว็บ
server/api/media/[id].get.ts  ← ส่งรูปจากฐานข้อมูล
server/api/admin/*            ← API แอดมิน (เขียนใหม่ ชื่อ path เดิม)
```

---

## 4. เฟสการทำงาน (ทำตามลำดับ)

> **กฎเหล็ก:** ทุกอย่างทำบน branch `no-strapi` เท่านั้น ห้าม merge เข้า `main` เพราะ Vercel และ Railway build จาก `main` อัตโนมัติ (push ขึ้น `main` = เว็บจริงเปลี่ยนทันที)

### เฟส 0 · เตรียมตัวและสำรองข้อมูล (ครึ่งวัน)
1. ปิดเรื่องรวมโค้ดเพื่อนให้จบก่อน (ตอนนี้ branch `merge-friend-2026-11-30` ยังรอ RAWIN ยืนยัน และมีไฟล์ที่ยังไม่ commit)
2. แตก branch ใหม่ชื่อ `no-strapi` จากโค้ดที่ตกลงแล้ว
3. สำรองฐานข้อมูล Railway จริงด้วย `pg_dump -Fc` เก็บไฟล์ไว้นอก git (เช่น `~/igenco-backups/railway-2026-12-xx.dump`)
4. สำรองฐานข้อมูลในเครื่อง Mac (พอร์ต 5433) แบบเดียวกัน
5. ตรวจว่า Strapi บน Railway มีรูปที่อัปโหลดหรือไม่: `SELECT count(*) FROM files;` (ผลตรวจ 1 ธ.ค. พบ 0 รูป) ถ้ามี ให้ลองเปิด URL รูปสัก 2–3 รูปว่ายังเปิดได้ (Railway ไม่มี volume รูปอาจหายเมื่อ redeploy)
6. **ตกลงว่าข้อมูลบน Railway คือของจริง** (ข้อมูลในเครื่องต่างจาก Railway เช่น ข่าวทดสอบ "I-SERFF Training Day ...กไฟกฟไ" มีแค่ในเครื่อง)

✅ ตรวจ: `pg_restore --list ไฟล์.dump` อ่านได้ และลอง restore ลงฐานข้อมูลว่างในเครื่องได้
↩️ ย้อนกลับ: ไม่มีอะไรเปลี่ยน

### เฟส 1 · สร้าง PostgreSQL ทดสอบบน Railway (ครึ่งวัน)
1. ใน Railway สร้าง **Project ใหม่** ชื่อ `igenco-test` (แยกจาก project จริงทั้งก้อน กดผิดก็ไม่โดนของจริง)
2. เพิ่ม PostgreSQL หนึ่งตัวใน project นั้น
3. คัดลอก **Public URL** ของฐานข้อมูลทดสอบ (หน้า Variables → `DATABASE_PUBLIC_URL`)
4. restore ไฟล์สำรองจากเฟส 0 เข้าไป: `pg_restore --no-owner --no-acl -d "<URL ทดสอบ>" railway-xxxx.dump`

✅ ตรวจ: นับแถวในฐานข้อมูลทดสอบเทียบกับของจริง ต้องเท่ากันทุกตาราง (ใช้ SQL ในภาคผนวก ก)
↩️ ย้อนกลับ: ลบ project `igenco-test`

### เฟส 2 · ติดตั้ง Prisma และสร้างตาราง `cms` (1 วัน)
1. เพิ่มแพ็กเกจใน `frontend/`: `prisma`, `@prisma/client`, `bcryptjs`, `sharp`
2. เพิ่ม `"postinstall": "prisma generate && nuxt prepare"` ใน `package.json` (Vercel จะสร้าง Prisma Client ให้ตอน build)
3. เขียน `prisma/schema.prisma` ตามข้อ 3
4. `npx prisma migrate dev --name init` กับ Postgres **ในเครื่อง** ก่อน (ได้ schema `cms` ใหม่ ไม่แตะ `public`)
5. รัน `npx prisma migrate deploy` กับฐานข้อมูล **ทดสอบ** บน Railway

✅ ตรวจ: เปิดดูด้วย `npx prisma studio` เห็นตาราง `cms` ครบและว่าง; Strapi ในเครื่องยังเปิดได้ปกติ
↩️ ย้อนกลับ: `DROP SCHEMA cms CASCADE;` (ลบแค่ตารางใหม่)

### เฟส 3 · สคริปต์คัดลอกข้อมูลและรูปจาก Strapi (1.5–2 วัน)
`scripts/copy-from-strapi.ts` **อ่านอย่างเดียว** จากตาราง Strapi (`public.*`) แล้วเขียนลง `cms.*` ทั้งหมดใน transaction เดียว (พังกลางทาง = ไม่มีอะไรเปลี่ยน) รันซ้ำได้ (ล้าง `cms.*` แล้วเติมใหม่ทุกครั้ง)

ลำดับที่สคริปต์ทำ:
1. **แอดมิน** `public.admin_users` → `cms.admin_users` (คัดลอก hash รหัสผ่านตรง ๆ) จำคู่ id เก่า → id ใหม่ไว้ใช้กับ `created_by_id`
2. **รูป** (ดูรายละเอียดข้อ 6) อ่าน `public.files` ทีละแถว → ดาวน์โหลดไฟล์จริงจาก `<STRAPI_PUBLIC_URL><files.url>` → ย่อถ้าใหญ่เกิน → เก็บลง `cms.media.data` → จำคู่ `files.id` → `media.id` และ `files.url` → `/api/media/<id>`
3. **สินค้า / ข่าว / portfolio** จัดกลุ่มตาม `document_id`:
   - มีแถวเผยแพร่ → ใช้เป็นข้อมูลหลัก `status = 'published'`
   - แถวร่างต่างจากแถวเผยแพร่ → เก็บช่องที่ต่างลง `draft_data`
   - มีแต่แถวร่าง → `status = 'draft'`
   - หารูปจาก `public.files_related_mph` ที่ `related_type` เป็น `api::product.product` / `api::news-article.news-article` / `api::portfolio-case.portfolio-case` และ `field` เป็น `image` หรือ `coverImage` และ `related_id` = id ของแถวนั้น → ใส่ `image_id` / `cover_image_id`
4. **หน้าติดต่อ** แถวล่าสุดของ `public.contact_pages` → `cms.contact_page`
5. **ฟอร์มติดต่อ** `public.inquiries` → `cms.inquiries`
6. **Activity log** `public.activity_logs` → `cms.activity_logs`
7. **เปลี่ยนลิงก์รูปใน JSON** ค้นข้อความ `/uploads/` ใน `detail`, `blocks`, `fallback_image_url` แล้วเปลี่ยนเป็น `/api/media/<id>` ตามคู่ในข้อ 2
8. **พิมพ์ตารางเทียบจำนวน** ทุกตาราง (ดูภาคผนวก ก) ถ้าไม่ตรง สคริปต์หยุดและไม่บันทึก

ทำกับฐานข้อมูลในเครื่องก่อน แล้วจึงทำกับฐานข้อมูลทดสอบ

✅ ตรวจ:
- ตารางเทียบ เช่น `products: Strapi เผยแพร่ 11 → cms published 11`, `files 0 → media 0`
- สุ่มเปิด 3 ข่าว 3 สินค้า เทียบทุกช่องกับใน Strapi
- `document_id` ของข่าวใน `cms` ตรงกับของเดิมทุกข่าว
- รายละเอียด 3 ข่าวที่เคยแก้ในฐานข้อมูลบน Mac มีครบบน Railway หรือไม่ (ถ้าไม่มีต้องเติม ดูคำถามข้อ 5)

↩️ ย้อนกลับ: `TRUNCATE` ตาราง `cms.*` (ตาราง Strapi ไม่ถูกแตะ)

### เฟส 4 · API สาธารณะ + ส่งรูปจากฐานข้อมูล (1.5 วัน)
1. เขียน `server/api/public/products.get.ts`, `news.get.ts`, `portfolio.get.ts`, `contact-page.get.ts` ส่งข้อมูลรูปแบบเดียวกับ Strapi
2. `server/api/public/inquiries.post.ts` รับฟอร์มติดต่อ + ตรวจข้อมูล + จำกัดความถี่ (เช่น 5 ครั้ง/นาที/IP) + ช่องกับดักบอท (Strapi เดิมไม่มี)
3. `server/api/media/[id].get.ts` อ่าน `media.data` แล้วส่งพร้อม `Content-Type` และ `Cache-Control: public, max-age=31536000, immutable` (เบราว์เซอร์และ CDN ของ Vercel เก็บไว้ ฐานข้อมูลไม่ถูกเรียกซ้ำ)
4. เพิ่มตัวแปร `NUXT_PUBLIC_CONTENT_SOURCE` = `strapi` หรือ `nuxt` ใน `useStrapiContent.ts` เลือกแหล่งข้อมูล (ค่าเริ่มต้น `strapi` เผื่อสลับกลับ)
5. ใส่ cache สั้น ๆ ด้วย `routeRules` (เช่น 30 วินาที) เพราะหน้าเว็บถามข้อมูลใหม่ทุก 15 วินาที (`useLiveRefresh.ts`)

✅ ตรวจ (ในเครื่อง ตั้ง `nuxt`):
- เปิดครบ 28 หน้าแบบที่ตรวจเมื่อ 1 ธ.ค. ได้ HTTP 200 และหน้าตาเหมือนตอนใช้ Strapi
- **ลิงก์ข่าวเก่า** `/news/doc-<documentId เดิม>` เปิดได้ทุกข่าว
- ข่าวร่างไม่โผล่บนหน้าเว็บ; บล็อกที่ซ่อนไม่โผล่
- ส่งฟอร์มติดต่อแล้วมีแถวใหม่ใน `cms.inquiries`

↩️ ย้อนกลับ: ตั้ง `NUXT_PUBLIC_CONTENT_SOURCE=strapi`

### เฟส 5 · ล็อกอินแบบเดิมโดยไม่มี Strapi (1 วัน)
1. `POST /api/admin/login` หาอีเมลใน `cms.admin_users` (`is_active = true`, ยังไม่ถูกลบ) แล้ว `bcrypt.compare(รหัสที่กรอก, password)`
2. ผ่าน → สร้าง session `{ adminId, email }` เซ็นด้วย `NUXT_SESSION_SECRET` เก็บในคุกกี้ชื่อเดิม `igenco_admin_token` (`httpOnly`, `secure`, `sameSite: lax`, อายุ 7 วันเท่าเดิม) + log `login`
3. ไม่ผ่าน → ตอบ 401 "อีเมลหรือรหัสผ่านไม่ถูกต้อง" + log `login` สถานะ `failed` + จำกัด 5 ครั้งผิด/15 นาที/IP
4. `GET /api/admin/me` อ่านคุกกี้ + ตรวจว่าแอดมินยังใช้งานได้ (ปิดบัญชีแล้วหลุดทันที)
5. `POST /api/admin/logout` ลบคุกกี้ + log `logout`
6. สคริปต์ `npm run admin:password -- อีเมล` ไว้ตั้งรหัสผ่านใหม่ เผื่อมีคนลืม (ไม่มีหน้า Strapi ให้รีเซ็ตแล้ว)

หน้าแอดมิน (`pages/admin/index.vue`) ส่วนล็อกอิน **ไม่ต้องแก้** เพราะ path และรูปแบบคำตอบเหมือนเดิม

✅ ตรวจ: ล็อกอินด้วยรหัสผ่านเดิมได้; รหัสผิดเข้าไม่ได้; ไม่ล็อกอินแล้วเรียก `/api/admin/*` ด้วย curl ได้ 401 ทุกอัน; log มี login/logout
↩️ ย้อนกลับ: สลับ `CONTENT_SOURCE` กลับ (ระบบล็อกอินเดิมยังอยู่ในโค้ดจนถึงเฟส 10)

### เฟส 6 · API แอดมิน (3–5 วัน · เฟสใหญ่ที่สุด)
เขียน route ใต้ `server/api/admin/` ใหม่ทั้งหมดให้คุยกับ Prisma แต่ **ใช้ path และรูปแบบข้อมูลเดิม** เพื่อแก้หน้าแอดมิน (2,228 บรรทัด) ให้น้อยที่สุด:
1. `collection/[uid].get` รายการ (แบ่งหน้า เรียงลำดับ)
2. `collection/[uid].post` สร้าง
3. `collection/[uid]/[id].put` แก้ (ถ้ารายการเผยแพร่อยู่ บันทึกลง `draft_data` ก่อน)
4. `collection/[uid]/[id]/publish.post` เผยแพร่ (ย้าย `draft_data` ลงคอลัมน์จริง) / ถอนเผยแพร่ (`status = 'draft'`)
5. `collection/[uid]/[id].delete` ลบแบบซ่อน (`deleted_at`, `deleted_by_id`)
6. จัดลำดับ ↑/↓ (`sort_order`) ใน transaction เดียว
7. `contact-page.get` / `.put`, `activity-logs.get`, เปลี่ยนสถานะ inquiry + บันทึกแอดมิน
8. ทุก route ที่แก้ข้อมูลเขียน activity log ใน transaction เดียวกัน

✅ ตรวจ (เช็กลิสต์ทุกปุ่มในหน้าแอดมิน):
- เพิ่ม / แก้ / ลบ สินค้า ข่าว portfolio แล้วดูบนหน้าเว็บ
- บันทึกร่าง → หน้าเว็บยังไม่เปลี่ยน; กดเผยแพร่ → หน้าเว็บเปลี่ยน; ถอน → หายจากหน้าเว็บ
- เรียงลำดับ ↑/↓ แล้วหน้าเว็บเรียงตาม
- แก้หน้าติดต่อ (ลอง map URL ยาว 400 ตัวอักษร ต้องบันทึกได้)
- เปลี่ยนสถานะ inquiry
- ดู activity log มีครบทุกการกระทำ

↩️ ย้อนกลับ: สลับ `CONTENT_SOURCE` กลับ

### เฟส 7 · อัปโหลดรูปลงฐานข้อมูล + เปลี่ยนวิดีโอเป็นลิงก์ (1.5 วัน)
รายละเอียดในข้อ 6
1. หน้าแอดมินย่อรูปในเบราว์เซอร์ก่อนส่ง
2. `upload.post.ts` และ `news/upload.post.ts` ตรวจ → ย่อซ้ำด้วย `sharp` → เก็บ `cms.media` → ตอบ `{ id, url: '/api/media/<id>' }` (รูปแบบเดิม)
3. เปลี่ยนช่องอัปโหลดวิดีโอในตัวแก้ข่าว (`NewsBlockEditor.vue`) เป็นช่องใส่ลิงก์ YouTube และแสดงด้วย YouTube embed
4. ไฟล์เอกสารแนบ (PDF, DOCX ฯลฯ ตอนนี้อนุญาต 10MB) **รอ RAWIN ตัดสิน** (คำถามข้อ 3)

✅ ตรวจ: อัปโหลดรูปจากมือถือ 12MB → ถูกย่อเหลือไม่เกิน 1.5MB และแสดงบนหน้าเว็บ; ไฟล์ปลอมนามสกุล `.jpg` ถูกปฏิเสธ; ลิงก์ YouTube เล่นได้ในหน้าข่าว
↩️ ย้อนกลับ: ลบแถวทดสอบใน `cms.media`

### เฟส 8 · ทดสอบบน Vercel Preview (1 วัน)
1. ใน Vercel → Project → Settings → Environment Variables เพิ่มตัวแปรของข้อ 7 โดยเลือก **Preview** และใส่ช่อง branch เป็น `no-strapi` เท่านั้น (Production ไม่เปลี่ยน)
2. `DATABASE_URL` ของ Preview = **ฐานข้อมูลทดสอบ** (ไม่ใช่ของจริง) ตรวจซ้ำสองรอบก่อนกดบันทึก
3. push branch `no-strapi` ขึ้น GitHub (ต้องให้ RAWIN สั่งก่อน) → Vercel สร้าง Preview URL ให้เอง เว็บจริงไม่เปลี่ยน
4. ไล่ตรวจแบบเดียวกับเฟส 4–7 บน Preview URL
5. จับเวลาว่าสคริปต์เฟส 3 ใช้กี่นาที (ใช้วางแผนเวลาหยุดแก้เนื้อหาวันย้ายจริง)

✅ ตรวจ (เช็กลิสต์ผ่านก่อนไปต่อ):
- [ ] จำนวนแถวทุกตารางตรงกับ Strapi (ภาคผนวก ก)
- [ ] ลิงก์ข่าวเก่าเปิดได้ทุกข่าว
- [ ] ล็อกอินด้วยรหัสเดิมได้
- [ ] เพิ่ม / แก้ / ลบ / เผยแพร่ / ถอน ได้ทุกประเภท
- [ ] อัปโหลดรูปได้และแสดงบนหน้าเว็บ
- [ ] ส่งฟอร์มติดต่อได้
- [ ] activity log บันทึกครบ
- [ ] เว็บจริง `newigenco1.vercel.app` ยังเหมือนเดิมทุกอย่าง

↩️ ย้อนกลับ: ลบ Preview deployment และตัวแปรของ branch `no-strapi`

### เฟส 9 · ย้ายขึ้นเซิร์ฟเวอร์ของตัวเอง (1–2 วัน · ทำเมื่อ RAWIN สั่ง)
ดูเช็กลิสต์เต็มในข้อ 5 สรุปขั้นตอนวันย้าย:
1. เตรียมเซิร์ฟเวอร์ล่วงหน้า (Docker, Nginx, HTTPS, firewall) และทดสอบด้วยข้อมูลจากฐานข้อมูลทดสอบก่อน
2. วันย้าย: แจ้งทีม **หยุดแก้เนื้อหาในแอดมิน** ประมาณ 30–60 นาที
3. `pg_dump -Fc` Railway จริง (สำรองล่าสุด)
4. restore ลง PostgreSQL บนเซิร์ฟเวอร์ → `prisma migrate deploy` → รัน `copy-from-strapi.ts` (ดึงรูปจาก Strapi จริงตอนนี้)
5. ตรวจตามเช็กลิสต์เฟส 8 บนเซิร์ฟเวอร์
6. ชี้โดเมนมาที่เซิร์ฟเวอร์ใหม่
7. เว็บเดิมบน Vercel + Strapi บน Railway **เปิดทิ้งไว้ 2–4 สัปดาห์** เผื่อต้องถอยกลับ

✅ ตรวจ: เช็กลิสต์เฟส 8 ครบบนโดเมนจริง; HTTPS ใช้ได้; backup อัตโนมัติคืนแรกทำงาน
↩️ ย้อนกลับ: ชี้โดเมนกลับไป Vercel (เนื้อหาที่แก้บนเซิร์ฟเวอร์ใหม่หลังย้ายจะไม่อยู่ใน Strapi ต้องคัดลอกกลับเอง จึงควรตัดสินใจถอยภายในวันแรก)

### เฟส 10 · ปิด Strapi (ครึ่งวัน · หลังใช้จริง 2–4 สัปดาห์)
1. หยุด Strapi และ Postgres บน Railway หลังทำ `pg_dump` ครั้งสุดท้ายเก็บไว้
2. ลบ `backend/`, `server/utils/strapiAdmin.ts`, ตัวแปร `NUXT_PUBLIC_STRAPI_URL`, `NUXT_PUBLIC_CONTENT_SOURCE`, ส่วน Strapi ใน `docker-compose*.yml`
3. เปลี่ยนชื่อ `useStrapiContent.ts` → `useContent.ts`, `types/strapi.ts` → `types/content.ts`
4. บนเซิร์ฟเวอร์ใหม่ ตาราง Strapi ใน `public` เก็บไว้ก่อน ค่อยลบทีหลังเมื่อมั่นใจ (dump เก็บไว้ก่อนลบ)

---

## 5. เช็กลิสต์ย้ายขึ้นเซิร์ฟเวอร์ของตัวเอง

**สเปกขั้นต่ำที่แนะนำ:** 2 vCPU, RAM 2–4GB, ดิสก์ SSD 40GB, Ubuntu 24.04 LTS

**ติดตั้งครั้งแรก**
1. สร้างผู้ใช้ที่ไม่ใช่ root, ล็อกอิน SSH ด้วยกุญแจ, ปิดล็อกอิน root ด้วยรหัสผ่าน
2. เปิด firewall (`ufw`) แค่พอร์ต 22, 80, 443 **ห้ามเปิดพอร์ต 5432 ออกอินเทอร์เน็ต**
3. ติดตั้ง Docker + Docker Compose
4. สร้าง `docker-compose.server.yml` มี 3 service:
   - `db`: `postgres:16-alpine` มี volume ถาวร ไม่ map พอร์ตออกนอก
   - `web`: Nuxt build ด้วย `NITRO_PRESET=node-server` รัน `node .output/server/index.mjs` พอร์ต 3000 ภายใน
   - `nginx`: รับ 80/443 ส่งต่อไป `web:3000`, ตั้ง `client_max_body_size 10m`
5. HTTPS ฟรีด้วย Let's Encrypt (`certbot`) ต่ออายุอัตโนมัติ
6. ไฟล์ `.env` บนเซิร์ฟเวอร์ (ไม่ commit) ใส่ตัวแปรในข้อ 7

**ย้ายข้อมูล**
7. `pg_dump -Fc` จาก Railway → `scp` ไฟล์ขึ้นเซิร์ฟเวอร์ → `docker compose exec -T db pg_restore --no-owner -d igenco < ไฟล์.dump`
8. `npx prisma migrate deploy` แล้วรันสคริปต์คัดลอก (เฟส 3)
9. ตรวจจำนวนแถว (ภาคผนวก ก)

**ดูแลหลังย้าย**
10. backup อัตโนมัติทุกคืน: cron รัน `pg_dump -Fc` เก็บ 14 วันล่าสุด **และคัดลอกออกไปเก็บนอกเซิร์ฟเวอร์** (เช่นดาวน์โหลดมาเครื่อง Mac สัปดาห์ละครั้ง) เพราะรูปทั้งหมดอยู่ในฐานข้อมูล ถ้าเซิร์ฟเวอร์เสียโดยไม่มีสำเนาข้างนอก จะเสียทุกอย่าง
11. ซ้อม restore จาก backup เดือนละครั้ง
12. ตั้ง `restart: unless-stopped` ทุก service ให้เปิดเองหลังเครื่องรีบูต
13. อัปเดตระบบ: `apt upgrade` เดือนละครั้ง, อัปเดต image Postgres รุ่นย่อย
14. ดูพื้นที่ดิสก์ (`df -h`) เพราะรูปทำให้ฐานข้อมูลโตขึ้นเรื่อย ๆ

---

## 6. รูปภาพในฐานข้อมูล ทำงานอย่างไร

**ตอนอัปโหลดรูปใหม่**
1. แอดมินเลือกรูปในหน้าแอดมิน
2. เบราว์เซอร์ย่อรูปก่อนส่ง: ด้านยาวสุดไม่เกิน 2000px, แปลงเป็น WebP คุณภาพ 82% (รูปมือถือ 8–12MB มักเหลือ 300–800KB) ทำให้คำขอไม่เกิน 4.5MB ของ Vercel
3. Server ตรวจชนิดไฟล์จาก 16 ไบต์แรก (โค้ดเดิมใน `news/upload.post.ts`) + ตรวจขนาด
4. Server ย่อซ้ำด้วย `sharp` ถ้ายังเกิน 1.5MB, ตัดข้อมูล EXIF (เช่นพิกัด GPS) ออก, เก็บความกว้าง/สูง
5. เก็บลง `cms.media` (`data` = ตัวรูป, `sha256` = ลายนิ้วมือ ถ้ารูปซ้ำกันใช้แถวเดิม)
6. ตอบ `{ id, url: '/api/media/<id>' }` หน้าแอดมินใช้ URL นี้เหมือน URL เดิมของ Strapi

**ตอนหน้าเว็บแสดงรูป**
- `<img src="/api/media/123">` → server อ่านจากฐานข้อมูลแล้วส่งพร้อม cache 1 ปี
- รูปไม่เคยแก้ทับ (แก้รูป = แถวใหม่ id ใหม่) จึง cache นานได้ปลอดภัย

**ย้ายรูปเก่าจาก Strapi** (`files` + `files_related_mph`)
1. แต่ละแถวใน `public.files` มี `url` เช่น `/uploads/abc_123.jpg` และ `formats` (รูปย่อ ไม่ต้องย้าย สร้างใหม่ได้)
2. สคริปต์ดาวน์โหลดจาก `<STRAPI_PUBLIC_URL>/uploads/abc_123.jpg` (Strapi ยังเปิดอยู่ ไม่ต้องเข้าถึงดิสก์ของ Railway)
3. ย่อถ้าเกิน 1.5MB → เก็บ `cms.media` พร้อม `old_url`
4. `files_related_mph` บอกว่ารูปเป็นของรายการไหน: `file_id`, `related_id` (id แถวในตารางเนื้อหา), `related_type` (เช่น `api::news-article.news-article`), `field` (เช่น `coverImage`) → สคริปต์ใช้ใส่ `cover_image_id` / `image_id`
5. ลิงก์ `/uploads/...` ที่ฝังอยู่ใน JSON (`detail`, `blocks`) เปลี่ยนเป็น `/api/media/<id>`
6. ถ้าไฟล์ไหนดาวน์โหลดไม่ได้ (เช่นหายไปตอน Railway redeploy) สคริปต์ **รายงานชื่อไฟล์** และใช้ `fallback_image_url` เดิมแทน ไม่หยุดทั้งหมด

**วิดีโอ:** เปลี่ยนเป็นช่องใส่ลิงก์ YouTube (หรือลิงก์อื่น) แสดงด้วย iframe ไม่เก็บในฐานข้อมูล

---

## 7. ตัวแปรสภาพแวดล้อม

| ตัวแปร | ใช้ทำอะไร | Vercel Preview (`no-strapi`) | เซิร์ฟเวอร์ตัวเอง |
|---|---|---|---|
| `DATABASE_URL` | Prisma เชื่อมฐานข้อมูล | Public URL ของ Railway **ทดสอบ** + `?schema=cms&sslmode=require&connection_limit=1` | `postgresql://igenco:<รหัส>@db:5432/igenco?schema=cms` |
| `NUXT_SESSION_SECRET` | เซ็นคุกกี้ล็อกอิน (สุ่ม 32 ตัวขึ้นไป) | สุ่มใหม่ | สุ่มใหม่ (คนละค่ากับ Preview) |
| `NUXT_PUBLIC_CONTENT_SOURCE` | สลับ `strapi` / `nuxt` ช่วงเปลี่ยนผ่าน | `nuxt` | `nuxt` (ลบทิ้งในเฟส 10) |
| `NUXT_PUBLIC_SITE_URL` | URL ของเว็บ | Preview URL | `https://โดเมนจริง` |
| `STRAPI_PUBLIC_URL` | ให้สคริปต์เฟส 3 ดาวน์โหลดรูปเก่า (ใช้ตอนรันสคริปต์เท่านั้น) | — | `https://newigenco1-production.up.railway.app` |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | สร้างฐานข้อมูลใน Docker | — | ตั้งเอง รหัสยาว |

ห้ามใส่ค่าสำรองของความลับในโค้ด (ไม่มีค่า = เว็บไม่ยอมเริ่ม ดีกว่าใช้ค่าที่ทุกคนเดาได้)

**`connection_limit=1` บน Vercel:** ทุกคำขออาจเปิด function ใหม่ ถ้าแต่ละตัวเปิดหลาย connection ฐานข้อมูลจะเต็ม จึงจำกัดไว้ 1 ต่อ function บนเซิร์ฟเวอร์ตัวเองไม่ต้องจำกัด (Nuxt เป็นโปรเซสเดียว ใช้ค่าเริ่มต้นได้)

---

## 8. ความเสี่ยงและเวลาโดยประมาณ

| เฟส | เวลา | ความเสี่ยงหลัก | วิธีลด |
|---|---|---|---|
| 0 เตรียม / สำรอง | 0.5 วัน | git ค้างเรื่องรวมโค้ดเพื่อน | ปิดเรื่องนั้นก่อน |
| 1 ฐานข้อมูลทดสอบ | 0.5 วัน | restore ผิดที่ไปทับของจริง | ใช้ Railway project แยก, ตรวจ URL ก่อนรัน |
| 2 Prisma + ตาราง | 1 วัน | ชนกับตาราง Strapi | schema `cms` แยก |
| 3 คัดลอกข้อมูล + รูป | 1.5–2 วัน | ร่าง/เผยแพร่ 2 แถวของ Strapi 5, รูปหายจากดิสก์ Railway, ลิงก์รูปใน JSON | ตารางเทียบจำนวน, รายงานไฟล์ที่หาย, รันซ้ำได้ |
| 4 API สาธารณะ | 1.5 วัน | รูปแบบข้อมูลไม่ตรงที่หน้าเว็บคาด | ส่งรูปแบบเดิม + สวิตช์สลับกลับ |
| 5 ล็อกอิน | 1 วัน | hash รหัสผ่านไม่เข้ากัน, ลืมรหัสแล้วไม่มีหน้ารีเซ็ต | ทดสอบรหัสเดิมในเครื่องก่อน, สคริปต์ตั้งรหัสใหม่ |
| 6 API แอดมิน | 3–5 วัน | หน้าแอดมินใหญ่ หลายปุ่ม | คง path/รูปแบบเดิม, เช็กลิสต์ทุกปุ่ม |
| 7 อัปโหลดรูป | 1.5 วัน | ขีดจำกัด 4.5MB ของ Vercel | ย่อในเบราว์เซอร์ก่อนส่ง |
| 8 Vercel Preview | 1 วัน | Preview ชี้ฐานข้อมูลจริงโดยไม่ตั้งใจ | ตัวแปรผูกกับ branch, ตรวจสองรอบ |
| 9 ย้ายเซิร์ฟเวอร์ | 1–2 วัน | ตั้งเซิร์ฟเวอร์ไม่ปลอดภัย, ข้อมูลระหว่างย้ายหาย | เช็กลิสต์ข้อ 5, หยุดแก้เนื้อหาช่วงย้าย, เว็บเดิมเปิดทิ้งไว้ |
| 10 ปิด Strapi | 0.5 วัน | ลบเร็วเกินไป | รอ 2–4 สัปดาห์, dump ก่อนลบ |
| **รวม** | **13–17 วันทำงาน** | | |

**ความเสี่ยงที่มาจากการเลือกเก็บรูปในฐานข้อมูล**
- ฐานข้อมูลโตตามจำนวนรูป (100 รูป × 0.5MB ≈ 50MB ยังเล็กมาก) แต่ backup ใหญ่และช้าลงตามไป
- Railway ทดสอบคิดเงินตามพื้นที่และการใช้งาน ควรลบ project `igenco-test` เมื่อย้ายเสร็จ
- ถ้าวันหนึ่งรูปเยอะมาก (หลายพันรูป) ค่อยพิจารณาย้ายรูปออกไปเก็บเป็นไฟล์ ออกแบบให้ URL `/api/media/<id>` เหมือนเดิม จึงย้ายได้โดยหน้าเว็บไม่ต้องแก้

**ความเสี่ยงอื่น**
- ไม่มีหน้าจัดการของ Strapi (`:1337/admin`) แล้ว ถ้าต้องแก้ข้อมูลดิบ ใช้ `npx prisma studio` หรือ DBeaver
- ความปลอดภัยเป็นหน้าที่เราทั้งหมด: ตรวจสิทธิ์ทุก route, จำกัดการเดารหัส, ไม่ส่งข้อมูลร่างออกหน้าเว็บ (Prisma กัน SQL injection ให้)
- เพื่อนในทีมที่ตั้งเครื่องใหม่ต้องรัน `npx prisma migrate dev` และ `npx prisma db seed` เอง (จะเขียนไว้ใน README)
- Prisma บน Vercel อาจตื่นช้ากว่า (cold start) ครั้งแรกหลังเงียบนาน ๆ ประมาณ 1–2 วินาที บนเซิร์ฟเวอร์ตัวเองไม่มีปัญหานี้

---

## 9. คำถามที่ต้องให้ RAWIN ตอบ

1. **ตอนนี้สั่ง "เริ่ม" เฟส 0–2 ได้เลยไหม** (สำรองข้อมูล, สร้าง Railway project ทดสอบ, ติดตั้ง Prisma บน branch `no-strapi` ในเครื่อง ยังไม่ push) การ push branch ขึ้น GitHub ในเฟส 8 จะถามอีกครั้ง
2. **เรื่องรวมโค้ดเพื่อน** ที่ค้างอยู่ จะให้ `no-strapi` แตกจาก branch ไหน (`main` ปัจจุบัน หรือ `merge-friend-2026-11-30`)?
3. **ไฟล์เอกสารแนบในข่าว/สินค้า** (PDF, Word, Excel ตอนนี้อนุญาต 10MB) จะ (ก) เก็บในฐานข้อมูลแต่จำกัดไม่เกิน 3MB หรือ (ข) เปลี่ยนเป็นลิงก์ Google Drive เหมือนวิดีโอ?
4. **`capabilities` และ `cases`** ตอนนี้ไม่มีหน้าแอดมินและไม่มี API ย้ายไปด้วย หรือทิ้ง?
5. **ข้อมูลที่มีแค่ในเครื่อง Mac** (เช่นรายละเอียด 3 ข่าวที่แก้ในเครื่อง) ต้องการเติมเข้าไปด้วยไหม หรือใช้ Railway ล้วน?
6. **เซิร์ฟเวอร์ของตัวเอง** มีแล้วหรือยัง (ผู้ให้บริการไหน, สเปก, ระบบปฏิบัติการ) และจะใช้ **โดเมน** อะไร? (`newigenco1.vercel.app` ใช้กับเซิร์ฟเวอร์อื่นไม่ได้ ต้องมีโดเมนของตัวเอง)
7. **เวลาที่สะดวกให้หยุดแก้เนื้อหา 30–60 นาที** สำหรับวันย้ายจริง
8. **แอดมินมีกี่คน** และทุกคนจำรหัสผ่านเดิมได้ไหม (ถ้าไม่ จะตั้งรหัสใหม่ให้ในเฟส 5)
9. **เพื่อนในทีม** จะทำงานบนโค้ดชุดใหม่ด้วยไหม ต้องบอกให้หยุดแก้ส่วน Strapi ช่วงย้าย

---

## ภาคผนวก ก · SQL นับแถวก่อน/หลังย้าย

**ฝั่ง Strapi** (นับเฉพาะแถวเผยแพร่ และนับรายการไม่ซ้ำ)
```sql
SELECT 'products' t, count(*) FILTER (WHERE published_at IS NOT NULL) published,
       count(DISTINCT document_id) items FROM public.products
UNION ALL SELECT 'news_articles', count(*) FILTER (WHERE published_at IS NOT NULL), count(DISTINCT document_id) FROM public.news_articles
UNION ALL SELECT 'portfolio_cases', count(*) FILTER (WHERE published_at IS NOT NULL), count(DISTINCT document_id) FROM public.portfolio_cases
UNION ALL SELECT 'inquiries', count(*), count(*) FROM public.inquiries
UNION ALL SELECT 'activity_logs', count(*), count(*) FROM public.activity_logs
UNION ALL SELECT 'files', count(*), count(*) FROM public.files
UNION ALL SELECT 'admin_users', count(*), count(*) FROM public.admin_users;
```

**ฝั่งใหม่**
```sql
SELECT 'products' t, count(*) FILTER (WHERE status = 'published') published, count(*) items FROM cms.products
UNION ALL SELECT 'news_articles', count(*) FILTER (WHERE status = 'published'), count(*) FROM cms.news_articles
UNION ALL SELECT 'portfolio_cases', count(*) FILTER (WHERE status = 'published'), count(*) FROM cms.portfolio_cases
UNION ALL SELECT 'inquiries', count(*), count(*) FROM cms.inquiries
UNION ALL SELECT 'activity_logs', count(*), count(*) FROM cms.activity_logs
UNION ALL SELECT 'media', count(*), count(*) FROM cms.media
UNION ALL SELECT 'admin_users', count(*), count(*) FROM cms.admin_users;
```
ตัวเลขสองฝั่งต้องตรงกันทุกแถว (`activity_logs` ฝั่งใหม่อาจมากกว่าเล็กน้อยถ้ามีการล็อกอินทดสอบหลังคัดลอก)

## ภาคผนวก ข · ปัญหาเดิมที่แก้ไปพร้อมกัน

- `contact_pages.map_url` / `directions_url`: หน้าแอดมินอนุญาต 500 ตัวอักษร แต่คอลัมน์จริงเป็น `varchar(255)` → ตารางใหม่ใช้ `varchar(500)`
- ข้อมูลในเครื่องกับ Railway ไม่ตรงกัน → ใช้ Railway เป็นหลัก (เฟส 0)
- `login.post.ts` แปลง error ทุกแบบเป็น 503 "เชื่อมต่อไม่ได้" → เขียนใหม่ในเฟส 5 ให้บอกสาเหตุถูกต้อง
- `backend/Dockerfile` อ้างโฟลเดอร์ `database/migrations` ที่ว่าง, secret สำรองที่ hardcode ใน `backend/config/*.ts`, ไฟล์ `.js` เก่าข้าง `.ts` → หายไปเองเมื่อลบ `backend/` ในเฟส 10
