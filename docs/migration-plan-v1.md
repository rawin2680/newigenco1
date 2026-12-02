# แผนย้ายระบบจาก Strapi ไปเป็น Nuxt API + PostgreSQL

เขียนเมื่อ 2 ธันวาคม 2569 · อ่านจากโค้ดใน `/Users/m2/Downloads/newigenco1-main` (branch `merge-friend-2026-11-30`) · **เป็นแผนอย่างเดียว ยังไม่ได้แก้โค้ด ฐานข้อมูล หรือ push อะไร**

## สรุปสั้นที่สุด

- วันนี้: หน้าเว็บ Nuxt (Vercel) → Strapi (Railway) → PostgreSQL (Railway)
- เป้าหมาย: หน้าเว็บและหน้าแอดมิน Nuxt (Vercel) → `server/api` ของ Nuxt เอง → PostgreSQL (Railway) โดยตรง
- เข้าสู่ระบบแอดมินด้วย Google และอนุญาตเฉพาะอีเมลที่อยู่ในตาราง `admins`
- วิธีย้าย: สร้าง **ตารางใหม่แยกไว้ใน schema `cms`** ในฐานข้อมูลเดิม แล้วคัดลอกข้อมูลจากตาราง Strapi มา **ตาราง Strapi ไม่ถูกแก้เลย** ถ้ามีปัญหาก็สลับกลับไปใช้ Strapi ได้ทันที
- ระยะเวลาโดยประมาณ: 11–16 วันทำงาน (ทำทีละเฟส แต่ละเฟสตรวจได้ก่อนไปต่อ)

---

## 1. ตอนนี้ Strapi ทำอะไรให้เราบ้าง (ต้องสร้างใหม่ทั้งหมด)

| # | สิ่งที่ Strapi ทำ | อยู่ที่ไหนในโค้ดตอนนี้ | ต้องทำอะไรในระบบใหม่ |
|---|---|---|---|
| 1 | **Content types 8 ตัว**: `products`, `news_articles`, `portfolio_cases`, `inquiries`, `contact_pages` (single type), `activity_logs`, `capabilities`, `cases` | `backend/src/api/*/content-types/*/schema.json` | สร้างตารางเองด้วย Drizzle (ดูข้อ 2) |
| 2 | **ฉบับร่าง / เผยแพร่** Strapi 5 เก็บ 1 รายการเป็น **2 แถว** (แถวร่าง `published_at = NULL` กับแถวเผยแพร่ `published_at` มีค่า) ที่มี `document_id` เดียวกัน | `draftAndPublish: true` ใน products, news, portfolio, capability, case; ปุ่ม publish/unpublish ใน `server/api/admin/collection/[uid]/[id]/publish.post.ts` | ใช้ **1 แถวต่อ 1 รายการ** มีคอลัมน์ `status` (`draft`/`published`) + `published_at` และ `draft_data` (jsonb) สำหรับแก้ไขรายการที่เผยแพร่แล้วโดยยังไม่ขึ้นเว็บ (ดูคำถามข้อ 8.1) |
| 3 | **`document_id`** รหัสข้อความที่ใช้ใน API และใน URL ข่าว `/news/doc-<documentId>` | ทุกจุดใน `pages/admin/index.vue`, `useNews.ts` | เก็บไว้เป็นคอลัมน์ `public_id` (ค่าเดิม) เพื่อให้ลิงก์ข่าวเดิมยังเปิดได้ รายการใหม่สร้างรหัสด้วย `nanoid` ความยาวเท่าเดิม |
| 4 | **Media library**: ตาราง `files` + `files_related_mph` (ตารางเชื่อมแบบ polymorphic) เก็บรูปปกของ products / news / portfolio; ไฟล์จริงอยู่ในดิสก์ของ Strapi (`public/uploads`) | `server/api/admin/upload.post.ts`, `server/api/admin/news/upload.post.ts` (ตรวจชนิดไฟล์ + ขนาด: รูป 8MB, วิดีโอ 25MB, เอกสาร 10MB) | ตาราง `media` ของเราเอง + คอลัมน์ FK ตรง ๆ เช่น `products.image_id` (ไม่ต้องมีตารางเชื่อมแบบ polymorphic) ไฟล์จริงย้ายไปที่เก็บไฟล์ภายนอก (ดูข้อ 6) |
| 5 | **ล็อกอินแอดมิน** ด้วยอีเมล/รหัสผ่านของ `admin_users` ผ่าน `/admin/login` ของ Strapi แล้วเก็บ token ใน cookie `igenco_admin_token` | `server/api/admin/login.post.ts`, `me.get.ts`, `logout.post.ts`, `server/utils/strapiAdmin.ts` | Google login ด้วย `nuxt-auth-utils` + ตาราง `admins` (ดูข้อ 4) |
| 6 | **สิทธิ์ (permissions)**: บุคคลทั่วไปอ่านได้เฉพาะข้อมูลที่เผยแพร่ และส่งฟอร์ม `inquiries` ได้; แอดมินจัดการได้ทุกอย่าง | `bootstrap()` ใน `backend/src/index.ts` เปิดสิทธิ์ public 12 รายการ; `ALLOWED_COLLECTION_UIDS` ใน `strapiAdmin.ts` | middleware `requireAdmin` ครอบทุก route ใต้ `/api/admin/**`; route สาธารณะ query เฉพาะ `status = 'published' AND deleted_at IS NULL` |
| 7 | **กรองบล็อกข่าวที่ซ่อน** เวลาส่งข่าวให้หน้าเว็บ (เอาเฉพาะ `blocks` ที่ `visible === true`) | `backend/src/api/news-article/controllers/news-article.ts` | ทำซ้ำใน route สาธารณะของข่าว |
| 8 | **Activity log** บันทึก create/update/delete/publish/login/logout พร้อม diff, IP, อีเมลผู้ทำ; ห้ามแก้หรือลบ log; ตัดคีย์ลับ (password/token ฯลฯ) ออก | `backend/src/utils/activityLog.ts` (document middleware), `api/activity-log/*`, `components/ActivityLogViewer.vue` | ย้ายฟังก์ชัน `diff`/`snapshot`/`clean` มาไว้ `server/utils/audit.ts` เรียกในทุก route ที่แก้ข้อมูล (ใน transaction เดียวกัน) และกันการแก้/ลบ log ที่ระดับฐานข้อมูล |
| 9 | **Seed ข้อมูลเริ่มต้น** ทุกครั้งที่ Strapi เริ่ม: สร้างข่าว 3 ข่าว, portfolio, products 11 ตัว, contact page ว่าง, กู้รายละเอียดข่าว/สินค้าจากไฟล์ JSON; ใช้ธงใน `strapi_core_store_settings` กันทำซ้ำ | `backend/src/index.ts` (~31KB), `restorePublished*.ts`, `*-details-import.json` | สคริปต์ `scripts/seed.ts` ที่รันเองครั้งเดียวสำหรับฐานข้อมูลใหม่ (ไม่รันอัตโนมัติตอนเว็บเริ่ม) |
| 10 | **Validation** เช่น `maxLength`, `required`, enum, `unique` | schema.json + `server/utils/validate*Payload.ts` (ของเราเองอยู่แล้ว) | ใช้ validator เดิมต่อ + เพิ่ม `zod` ให้ตรงกับ schema ฐานข้อมูล |
| 11 | **`created_by_id` / `updated_by_id`** (FK ไป `admin_users`) และ `created_at` / `updated_at` / `locale` | ทุกตารางของ Strapi | เก็บ `created_by` / `updated_by` เป็น FK ไป `admins` ทิ้ง `locale` (ไม่ได้ใช้หลายภาษา) |
| 12 | **REST API สาธารณะ** `/api/products`, `/api/news-articles`, `/api/portfolio-cases`, `/api/contact-page`, `/api/inquiries`, `/api/capabilities`, `/api/cases` พร้อม `populate` / `sort` / `pagination` | `composables/useStrapiContent.ts` | `server/api/public/*` ของ Nuxt ส่งข้อมูลรูปแบบเดิม (`{ data: [...] }`) เพื่อให้แก้ฝั่งหน้าเว็บน้อยที่สุด |

ไม่ต้องย้าย: ตาราง `up_*` (users-permissions plugin), `strapi_*` (ระบบภายใน), `admin_roles`/`admin_permissions`, `i18n_locale`, ตาราง `*_lnk` ของ Strapi

---

## 2. สถาปัตยกรรมใหม่และรายชื่อตาราง

```
เบราว์เซอร์ ──▶ Nuxt บน Vercel
                 ├─ หน้าเว็บ (SSR)          ─┐
                 ├─ หน้าแอดมิน /admin        │
                 └─ server/api/**  ──────────┴─▶ PostgreSQL บน Railway (schema cms)
                        │
                        └─▶ ที่เก็บไฟล์ (Vercel Blob หรือ Cloudflare R2)
Google OAuth ◀── /auth/google (nuxt-auth-utils)
```

**เครื่องมือที่แนะนำ: Drizzle ORM + ไดรเวอร์ `postgres` (postgres.js)**
เหตุผล: เบา เหมาะกับ serverless ของ Vercel ไม่มี engine แยกแบบ Prisma, เขียนคล้าย SQL อ่านง่าย, `drizzle-kit pull` อ่านโครงสร้างตาราง Strapi เดิมออกมาเป็นโค้ดได้ ช่วยเขียนสคริปต์ย้ายข้อมูล

**ตารางใหม่ (schema `cms`)** ทุกตารางเนื้อหามี `id` (serial), `public_id` (text unique), `created_at`, `updated_at`, `created_by`, `updated_by`, `deleted_at`, `deleted_by` ตามที่เสนอไว้ใน `docs/schema.svg` v7

| ตาราง | มาจาก | หมายเหตุ |
|---|---|---|
| `cms.admins` | `admin_users` (เฉพาะอีเมล) | `email` unique, `name`, `role` (`owner`/`editor`), `is_active`, `last_login_at`, `google_sub` ไม่มีรหัสผ่าน |
| `cms.products` | `products` | + `status`, `published_at`, `draft_data`, `image_id` FK, `sort_order`, `blocks` jsonb, `slug` unique |
| `cms.news_articles` | `news_articles` | + `status`, `published_at`, `draft_data`, `cover_image_id` FK, `detail` jsonb, `blocks` jsonb, `legacy_id` unique, `slug` unique |
| `cms.portfolio_cases` | `portfolio_cases` | + `status`, `published_at`, `draft_data`, `image_id` FK |
| `cms.contact_page` | `contact_pages` | 1 แถวเสมอ (`id = 1`) **แก้ปัญหาเดิม**: `map_url`, `directions_url` ใช้ `varchar(500)` ให้ตรงกับ validation |
| `cms.inquiries` | `inquiries` | `follow_up_status` enum, `admin_note` ไม่มี draft |
| `cms.media` | `files` | `url`, `storage_key`, `mime`, `size`, `width`, `height`, `alt`, `original_name` |
| `cms.activity_logs` | `activity_logs` | append-only: trigger ปฏิเสธ UPDATE/DELETE + ผู้ใช้ DB ของแอปไม่มีสิทธิ์ UPDATE/DELETE ตารางนี้ |
| `cms.capabilities`, `cms.cases` | `capabilities`, `cases` | **รอตัดสินใจ** ตอนนี้ไม่มี route ใน Strapi หน้าเว็บใช้ข้อมูลจำลองแทน อาจไม่ต้องย้าย (คำถามข้อ 8.4) |

ไม่มี `files_related_mph` แล้ว เพราะเหลือแค่ 3 ตารางที่มีรูป ใช้ FK ตรง ๆ ง่ายกว่าและฐานข้อมูลตรวจความถูกต้องให้ได้

**โครงไฟล์ใหม่ใน `frontend/`**

```
server/
  db/schema.ts          ← นิยามตาราง Drizzle
  db/client.ts          ← สร้างการเชื่อมต่อ (pool เล็ก สำหรับ serverless)
  utils/auth.ts         ← requireAdmin()
  utils/audit.ts        ← เขียน activity log
  utils/storage.ts      ← อัปโหลด/ลบไฟล์
  middleware/admin.ts   ← กัน /api/admin/** ทั้งหมด
  routes/auth/google.get.ts
  api/public/{products,news,portfolio,contact-page}.get.ts
  api/public/inquiries.post.ts
  api/admin/...         ← เขียน route เดิมใหม่ ให้คุยกับ DB แทน Strapi
drizzle/                ← ไฟล์ migration SQL (เก็บใน git)
scripts/migrate-from-strapi.ts
scripts/seed.ts
```

---

## 3. เฟสการทำงาน (ทำตามลำดับ)

> หลักการ: ทุกเฟสต้อง **ตรวจผ่านก่อน** จึงไปเฟสถัดไป และทุกเฟสก่อนเฟส 8 **ไม่แตะเว็บจริงเลย** เพราะ Vercel/Railway build จาก GitHub `main` จึงทำทุกอย่างบน branch ใหม่และไม่ push ขึ้น `main` จนกว่า RAWIN สั่ง

### เฟส 0 · เตรียมตัวและสำรองข้อมูล (0.5 วัน)
- จัดการเรื่อง git ให้เรียบร้อยก่อน: ตอนนี้งานรวมโค้ดเพื่อน (branch `merge-friend-2026-11-30`) ยังรอ RAWIN ยืนยัน และมีไฟล์ที่ยังไม่ commit ควรให้เรื่องนี้จบก่อน แล้วแตก branch ใหม่ `migrate-off-strapi`
- สำรองฐานข้อมูล **ทั้ง 2 ที่** ด้วย `pg_dump -Fc`: Railway (ของจริง) และเครื่อง Mac (พอร์ต 5433) เก็บไฟล์ไว้นอก git
- สำรองโฟลเดอร์รูป `public/uploads` ของ Strapi บน Railway (ผลตรวจ 1 ธ.ค. พบว่ายังไม่มีรูปที่อัปโหลด แต่ต้องตรวจซ้ำก่อนย้าย)
- **ตกลงกันว่าข้อมูลที่ Railway คือของจริง** เพราะข้อมูลในเครื่องกับ Railway ไม่เหมือนกัน (เช่น ข่าวทดสอบ "I-SERFF Training Day ...กไฟกฟไ" มีเฉพาะในเครื่อง ลำดับสินค้า/ข่าวต่างกัน ข่าวเผยแพร่ 5 vs 4)
- ✅ ตรวจ: เปิดไฟล์ dump ด้วย `pg_restore --list` ได้ และลอง restore ลงฐานข้อมูลว่างในเครื่องได้
- ↩️ ย้อนกลับ: ไม่มีอะไรเปลี่ยน

### เฟส 1 · ติดตั้ง Drizzle และสร้างตารางใหม่ในเครื่อง (1 วัน)
- เพิ่ม `drizzle-orm`, `postgres`, `drizzle-kit`, `zod` ใน `frontend/package.json`
- เขียน `server/db/schema.ts` ตามข้อ 2 แล้ว `drizzle-kit generate` → ได้ไฟล์ SQL ใน `drizzle/`
- รัน migration กับ Postgres ในเครื่องเท่านั้น (สร้าง schema `cms` แยก ไม่แตะตาราง Strapi ใน `public`)
- ✅ ตรวจ: ใน DBeaver/psql เห็น schema `cms` มีตารางครบ; Strapi ในเครื่องยังเปิดและใช้ได้ปกติ
- ↩️ ย้อนกลับ: `DROP SCHEMA cms CASCADE` (กระทบแค่ตารางใหม่)

### เฟส 2 · สคริปต์คัดลอกข้อมูลจาก Strapi (1–2 วัน)
`scripts/migrate-from-strapi.ts` อ่านจากตาราง Strapi แล้วเขียนลง `cms.*` **อ่านอย่างเดียวจากตารางเก่า**:
1. `admin_users` → `cms.admins` (เฉพาะอีเมล ชื่อ) และเก็บตารางจับคู่ id เก่า → id ใหม่ สำหรับ `created_by`
2. `files` → `cms.media` (และอัปโหลดไฟล์จริงไปที่เก็บไฟล์ใหม่ ถ้ามี)
3. สำหรับแต่ละ `document_id` ใน products / news / portfolio:
   - มีแถวเผยแพร่ → ใช้แถวเผยแพร่เป็นข้อมูลหลัก `status = 'published'`
   - ถ้าแถวร่างต่างจากแถวเผยแพร่ → เก็บส่วนที่ต่างลง `draft_data`
   - มีแค่แถวร่าง → `status = 'draft'`
   - รูป: หา `files_related_mph` ที่ `related_type` ตรงกันและ `field = 'image'` / `'coverImage'` → ใส่ `image_id`
4. `contact_pages` (แถวเผยแพร่/แถวล่าสุด) → `cms.contact_page`
5. `inquiries`, `activity_logs` → คัดลอกตรง ๆ (`activity_logs.user_id` เดิมเป็นข้อความ เก็บตามเดิม)
6. ค้นหา `/uploads/` ใน JSON (`detail`, `blocks`) แล้วเปลี่ยนเป็น URL ใหม่ของไฟล์
- สคริปต์ต้องรันซ้ำได้ (ลบ `cms.*` แล้วเติมใหม่ทุกครั้ง) และทำใน transaction เดียว พังกลางทางก็ไม่มีข้อมูลครึ่ง ๆ
- ✅ ตรวจ: สคริปต์พิมพ์ตารางเทียบจำนวน เช่น "products: Strapi เผยแพร่ 11 / cms published 11"; สุ่มเปิด 3 ข่าวเทียบทุกช่อง; `public_id` ของข่าวตรงกับ `document_id` เดิม
- ↩️ ย้อนกลับ: ล้าง `cms.*` (ตาราง Strapi ไม่ถูกแตะ)

### เฟส 3 · API สาธารณะใหม่ + สวิตช์เลือกแหล่งข้อมูล (1–2 วัน)
- เขียน `server/api/public/*` ส่งข้อมูลรูปแบบ `{ data: [...] }` เหมือน Strapi (มี `documentId`, `image.url` ฯลฯ) เพื่อไม่ต้องรื้อ `useNews.ts` (11KB) และคอมโพเนนต์
- เพิ่มตัวแปร `NUXT_PUBLIC_CONTENT_SOURCE = strapi | nuxt` ใน `useStrapiContent.ts` เลือกว่าจะเรียก Strapi หรือ API ใหม่ ค่าเริ่มต้นยังเป็น `strapi`
- ฟอร์มติดต่อ `POST /api/public/inquiries`: validate + จำกัดอัตรา (เช่น 5 ครั้ง/นาที/IP) + honeypot กันสแปม (Strapi เดิมไม่มี)
- ใส่ cache สั้น ๆ ด้วย `routeRules` (เช่น `swr: 30`) เพราะหน้าเว็บ poll ทุก 15 วินาที (`useLiveRefresh.ts`) จะได้ไม่ยิงฐานข้อมูลถี่เกินไป
- ✅ ตรวจ: ตั้ง `nuxt` ในเครื่อง เปิดครบ 28 หน้าแบบที่เคยตรวจเมื่อ 1 ธ.ค. หน้าตาเหมือนตอนใช้ Strapi; `/news/doc-<เดิม>` ยังเปิดได้; ข่าวร่างไม่โผล่
- ↩️ ย้อนกลับ: เปลี่ยนตัวแปรกลับเป็น `strapi`

### เฟส 4 · Google login (1 วัน)
- รายละเอียดในข้อ 4
- ✅ ตรวจ: อีเมลที่อยู่ใน `cms.admins` เข้าได้; อีเมลอื่นเข้าไม่ได้และเห็นข้อความภาษาไทยชัดเจน; ทุก `/api/admin/**` ตอบ 401 ถ้าไม่ล็อกอิน (ทดสอบด้วย curl); log `login`/`logout` ถูกบันทึก
- ↩️ ย้อนกลับ: ยังไม่เปิดใช้จริง ระบบเดิมยังอยู่

### เฟส 5 · เขียน API แอดมินใหม่ (3–5 วัน · งานใหญ่ที่สุด)
- เขียน route ใต้ `server/api/admin/` ใหม่ทั้งหมด ให้รับ/ส่งรูปแบบเดิม เพื่อแก้ `pages/admin/index.vue` (2,228 บรรทัด) ให้น้อยที่สุด:
  - `collection/[uid].get|post`, `[id].put|delete`, `[id]/publish.post` (publish = คัดลอก `draft_data` ลงคอลัมน์จริง, unpublish = `status = 'draft'`)
  - ลบ = soft delete (`deleted_at`, `deleted_by`) ตามที่เสนอใน schema v7
  - `contact-page.get|put`, `activity-logs.get`, inquiries (เปลี่ยนสถานะ/บันทึก)
  - จัดลำดับ ↑/↓ (`sort_order`) ในคำสั่งเดียวแบบ transaction
- ทุก route ที่แก้ข้อมูลเขียน activity log ใน transaction เดียวกับการแก้
- ✅ ตรวจ: ไล่ทำทุกปุ่มในหน้าแอดมินในเครื่อง (สร้าง/แก้/เผยแพร่/ถอน/ลบ/เรียงลำดับ/แก้หน้าติดต่อ/ดู log) แล้วดูผลบนหน้าเว็บ; log ครบทุกการกระทำ
- ↩️ ย้อนกลับ: สวิตช์ `CONTENT_SOURCE` กลับเป็น `strapi` (โค้ดแอดมินเดิมเก็บไว้ถึงเฟส 9)

### เฟส 6 · อัปโหลดรูปและไฟล์ (1–2 วัน)
- รายละเอียดในข้อ 6 ใช้การตรวจชนิดไฟล์จาก `news/upload.post.ts` เดิมต่อ (ดู magic bytes)
- ✅ ตรวจ: อัปโหลดรูป 8MB และวิดีโอ 25MB ได้บน Vercel Preview; ไฟล์ปลอมนามสกุลถูกปฏิเสธ; รูปแสดงบนหน้าเว็บ
- ↩️ ย้อนกลับ: ลบไฟล์ทดสอบในที่เก็บไฟล์

### เฟส 7 · ซ้อมบนระบบทดสอบ (1 วัน)
- สร้างฐานข้อมูลทดสอบบน Railway (Environment ใหม่ หรือ Postgres ตัวใหม่) แล้ว restore dump ของ Railway จริงเข้าไป
- push branch → Vercel สร้าง **Preview URL** ให้เอง (ไม่กระทบเว็บจริง) ตั้ง env ของ Preview ให้ชี้ฐานข้อมูลทดสอบ
- รันสคริปต์เฟส 2 กับฐานข้อมูลทดสอบ แล้วตรวจแบบเดียวกับเฟส 3–6 บน Preview URL
- จับเวลาว่าสคริปต์ใช้กี่นาที (ใช้วางแผนเวลาหยุดแก้ไขในเฟส 8)
- ↩️ ย้อนกลับ: ลบฐานข้อมูลทดสอบ

### เฟส 8 · ย้ายของจริง (0.5 วัน · ต้องให้ RAWIN สั่งก่อน)
1. แจ้งทีมงาน **ห้ามแก้เนื้อหาในแอดมิน** ช่วงย้าย (ประมาณ 30 นาที) ฟอร์มติดต่อของลูกค้ายังใช้ได้
2. `pg_dump` Railway จริงอีกครั้ง (สำรองล่าสุด)
3. รัน migration สร้าง schema `cms` + สคริปต์คัดลอกข้อมูล กับ Railway จริง
4. ตั้ง env บน Vercel Production (ข้อ 5) แล้ว merge เข้า `main` → Vercel deploy
5. ตรวจหน้าเว็บจริงครบ 28 หน้า + ล็อกอิน Google + แก้ข่าวทดสอบ 1 ข่าวแล้วถอนออก
6. คัดลอก inquiries ที่เข้ามาระหว่างข้อ 2–4 (ถ้ามี) ด้วยสคริปต์เล็ก ๆ
- **Strapi บน Railway ยังเปิดอยู่แบบไม่มีใครใช้ 2–4 สัปดาห์** เผื่อต้องถอยกลับ
- ↩️ ย้อนกลับ: Vercel → Deployments → Promote deployment ก่อนหน้า (1 คลิก) หรือเปลี่ยน `NUXT_PUBLIC_CONTENT_SOURCE=strapi` แล้ว redeploy ระวัง: เนื้อหาที่แก้ในระบบใหม่หลังย้ายจะไม่อยู่ใน Strapi ถ้าถอยหลังจากแก้ไปแล้ว ต้องคัดลอกกลับเอง

### เฟส 9 · ปิด Strapi (0.5 วัน · หลังใช้จริงได้ 2–4 สัปดาห์)
- หยุด service Strapi บน Railway (ไม่ลบฐานข้อมูล)
- ลบ `backend/`, `server/utils/strapiAdmin.ts`, สวิตช์ `CONTENT_SOURCE`, ตัวแปร `NUXT_PUBLIC_STRAPI_URL`, ส่วน Strapi ใน `docker-compose*.yml`, `deploy/Caddyfile` ที่เกี่ยวข้อง
- เปลี่ยนชื่อ `useStrapiContent.ts` → `useContent.ts`, `types/strapi.ts` → `types/content.ts`
- **ยังไม่ลบตาราง Strapi** ทำ dump เก็บไว้ก่อน ค่อย `DROP` ภายหลังเมื่อมั่นใจ (แยกเป็นงานต่างหาก)
- ✅ ตรวจ: เว็บยังทำงานหลังปิด Strapi 1 สัปดาห์; ค่า Railway ลดลง

### วิธีย้ายข้อมูล Railway โดยไม่ให้หาย (สรุป)
- ตาราง Strapi **ไม่ถูกแก้หรือลบ** จนจบเฟส 9 ข้อมูลใหม่อยู่ใน schema `cms` แยกออกไป
- มี dump 3 ชุด: ก่อนเริ่ม (เฟส 0), ก่อนย้ายจริง (เฟส 8 ข้อ 2), ก่อนลบตาราง Strapi (เฟส 9)
- สคริปต์ย้ายถูกซ้อมกับสำเนาข้อมูลจริงมาแล้ว (เฟส 7) และพิมพ์ตารางเทียบจำนวนทุกครั้ง
- Railway Postgres แผนเสียเงินมี backup อัตโนมัติ ให้ตรวจว่าเปิดอยู่ (คำถามข้อ 8.6)

---

## 4. ออกแบบ Google login

- ใช้ `nuxt-auth-utils` (โมดูลทางการของทีม Nuxt) มี `defineOAuthGoogleEventHandler` ในตัว เก็บ session ในคุกกี้ที่เข้ารหัส (sealed cookie) ไม่ต้องมีตาราง session
- ขั้นตอน:
  1. แอดมินกดปุ่ม "เข้าสู่ระบบด้วย Google" → `/auth/google`
  2. Google ส่งกลับมาพร้อมโปรไฟล์ เราตรวจ **`email_verified === true`**
  3. ค้น `cms.admins` ด้วยอีเมล (ตัวพิมพ์เล็ก) และ `is_active = true` และ `deleted_at IS NULL`
  4. เจอ → `setUserSession({ user: { id, email, name, role } })`, อัปเดต `last_login_at` และ `google_sub`, เขียน log `login`
  5. ไม่เจอ → ไม่สร้าง session, เขียน log `login` สถานะ `failed`, พาไปหน้า `/admin?error=not-allowed` แสดง "อีเมลนี้ไม่มีสิทธิ์เข้าหน้าแอดมิน"
- `server/middleware/admin.ts` เรียก `requireUserSession` สำหรับทุก `/api/admin/**` และ **ตรวจ `cms.admins` ซ้ำทุกครั้ง** (query สั้น ๆ) เพื่อให้ถอดสิทธิ์ใครได้ทันทีโดยไม่ต้องรอคุกกี้หมดอายุ
- อายุ session 7 วัน (เท่าเดิม), คุกกี้ `httpOnly`, `secure`, `sameSite: lax`
- ตั้งค่าใน Google Cloud Console: สร้าง OAuth Client (Web application) ใส่ Authorized redirect URI:
  - `https://newigenco1.vercel.app/auth/google`
  - `http://localhost:3001/auth/google` (สำหรับเครื่อง Mac)
  - URL ของ Preview ใช้ไม่ได้เพราะเปลี่ยนทุกครั้ง แนะนำตั้งโดเมน Preview คงที่ใน Vercel (เช่น branch alias) แล้วเพิ่มลงไป
- เพิ่มแอดมินคนแรก: สคริปต์เฟส 2 คัดลอกอีเมลจาก `admin_users`; ถ้าอีเมลนั้นไม่ใช่ Gmail/Google Workspace ต้องเพิ่มอีเมล Google ของ RAWIN ด้วยคำสั่ง `npm run admin:add -- you@gmail.com`
- หน้าแอดมิน (ในตัวแอดมินเอง) มีเมนู "จัดการผู้ดูแล" ให้ `owner` เพิ่ม/ปิดอีเมลได้ (ทำทีหลังได้)
- ปุ่มออกจากระบบ → `clearUserSession()` + log `logout`

---

## 5. Hosting, ตัวแปรสภาพแวดล้อม และการเชื่อมต่อฐานข้อมูลบน Vercel

**ตัวแปรที่ต้องตั้ง (Vercel → Project → Settings → Environment Variables)**

| ตัวแปร | ใช้ทำอะไร | ตัวอย่าง |
|---|---|---|
| `DATABASE_URL` | เชื่อมต่อ Postgres บน Railway (ใช้ **Public URL** ของ Railway เพราะ Vercel อยู่นอกเครือข่าย Railway) ต้องมี SSL | `postgresql://user:pass@xxx.proxy.rlwy.net:12345/railway?sslmode=require` |
| `NUXT_SESSION_PASSWORD` | กุญแจเข้ารหัสคุกกี้ session ยาว 32 ตัวอักษรขึ้นไป | สุ่มใหม่ ห้ามใช้ซ้ำกับที่อื่น |
| `NUXT_OAUTH_GOOGLE_CLIENT_ID` | จาก Google Cloud Console | |
| `NUXT_OAUTH_GOOGLE_CLIENT_SECRET` | จาก Google Cloud Console | ความลับ |
| `BLOB_READ_WRITE_TOKEN` | ถ้าใช้ Vercel Blob (สร้างให้อัตโนมัติเมื่อผูก Blob store) | |
| `NUXT_PUBLIC_CONTENT_SOURCE` | สวิตช์ช่วงเปลี่ยนผ่าน (`strapi`/`nuxt`) ลบทิ้งในเฟส 9 | `nuxt` |
| `NUXT_PUBLIC_SITE_URL` | URL เว็บ สำหรับ redirect | `https://newigenco1.vercel.app` |

ตั้งแยก Production / Preview / Development ให้ Preview ชี้ฐานข้อมูลทดสอบ ห้ามชี้ฐานข้อมูลจริง ในเครื่อง Mac ใส่ไว้ใน `frontend/.env` (อยู่ใน `.gitignore`)

**การเชื่อมต่อแบบ serverless (สำคัญ)**
- บน Vercel แต่ละคำขออาจเปิด function ใหม่ ถ้าแต่ละตัวเปิด connection ไว้ 10 อัน ฐานข้อมูลจะเต็ม (Postgres รับได้ราว 100)
- ตั้ง pool เล็ก: `postgres(DATABASE_URL, { max: 1, idle_timeout: 20, prepare: false })` และสร้าง client ครั้งเดียวต่อ function instance (เก็บในตัวแปรระดับโมดูล)
- ถ้าเว็บคนเข้าเยอะขึ้น: เพิ่ม service **PgBouncer** บน Railway (มี template ให้) แล้วชี้ `DATABASE_URL` ไปที่ PgBouncer แทน
- cache หน้าสาธารณะด้วย `routeRules` (`swr`) ลดการเรียกฐานข้อมูล
- **วาง region ให้ใกล้กัน**: ตั้ง Vercel Functions เป็น `sin1` (สิงคโปร์) และ Railway Postgres เป็น region เอเชียตะวันออกเฉียงใต้ ถ้าอยู่คนละทวีป ทุกคำขอจะช้าเพิ่ม ~200ms ต่อการ query
- Railway คิดค่า egress เมื่อออกทาง Public URL ข้อมูลเว็บนี้เล็ก จึงไม่น่าเป็นปัญหา แต่ควรดูบิลเดือนแรก

**Migration ตาราง:** ไม่รัน migration อัตโนมัติตอน build (ถ้าพังจะพังทั้งเว็บ) ให้รัน `npx drizzle-kit migrate` เองจากเครื่องก่อน deploy ทุกครั้งที่เปลี่ยนตาราง

---

## 6. ตัวเลือกที่เก็บรูปและไฟล์

ข้อจำกัดสำคัญ: **Vercel Function รับ body ได้สูงสุด 4.5MB** แต่ระบบเดิมยอมรูป 8MB และวิดีโอ 25MB จึงต้องให้เบราว์เซอร์อัปโหลดตรงไปที่เก็บไฟล์ (direct upload) โดย server ของเราออก "ตั๋ว" อนุญาตให้ทีละไฟล์ และ Vercel ไม่มีดิสก์ถาวรให้เก็บไฟล์

| ตัวเลือก | ข้อดี | ข้อเสีย | ค่าใช้จ่ายโดยประมาณ |
|---|---|---|---|
| **Vercel Blob** (แนะนำ) | ตั้งค่าน้อยที่สุด อยู่ใน Vercel เดียวกัน มี `handleUpload` สำหรับอัปโหลดตรงจากเบราว์เซอร์ได้ถึงหลายร้อย MB มี CDN | ผูกกับ Vercel; แผนฟรีมีโควตาจำกัด | แผน Hobby มีโควตาฟรีเล็กน้อย เกินแล้วจ่ายตามใช้ |
| Cloudflare R2 | ถูก ไม่คิดค่าดาวน์โหลด ใช้ S3 API (presigned URL) ย้ายผู้ให้บริการได้ง่าย | ต้องสมัคร Cloudflare ตั้งค่า bucket, CORS, โดเมนเอง ยากกว่าสำหรับมือใหม่ | ฟรี 10GB แรก |
| Railway Volume | อยู่ที่เดียวกับฐานข้อมูล | ต้องมี service อีกตัวบน Railway คอยรับไฟล์ (Nuxt บน Vercel เขียนลง volume ตรง ๆ ไม่ได้) เท่ากับกลับไปมี backend แยกอีก | ค่าเครื่อง + volume |
| เก็บใน Postgres (`bytea`) | ไม่ต้องมีบริการเพิ่ม | ฐานข้อมูลบวม backup ช้า ทุกการโหลดรูปเปลือง function และ egress | ไม่แนะนำ |

ขั้นตอนอัปโหลดแบบใหม่ (Vercel Blob):
1. หน้าแอดมินเรียก `upload()` ของ `@vercel/blob/client` พร้อมชนิดไฟล์
2. `server/api/admin/upload.post.ts` ตรวจว่าเป็นแอดมิน + ชนิด/ขนาดอนุญาต แล้วออก token
3. เบราว์เซอร์ส่งไฟล์ตรงไป Blob
4. Blob เรียกกลับ `onUploadCompleted` → บันทึกแถวใน `cms.media` + log
5. การตรวจ magic bytes ทำใน `onUploadCompleted` (อ่าน 16 ไบต์แรก) ถ้าไม่ผ่านให้ลบไฟล์ทิ้ง

รูปเดิมของ Strapi: ผลตรวจ 1 ธ.ค. พบว่ายังไม่มีรูปที่อัปโหลด (ใช้ `fallbackImageUrl` จาก `/public/images` ใน Nuxt) ถ้าตรวจซ้ำแล้วยังไม่มี การย้ายไฟล์ก็ไม่ต้องทำ

---

## 7. ความเสี่ยงและเวลาโดยประมาณ

| เฟส | เวลา | ความเสี่ยงหลัก | วิธีลดความเสี่ยง |
|---|---|---|---|
| 0 เตรียม/สำรอง | 0.5 วัน | git ยังค้างเรื่องรวมโค้ดเพื่อน ทำให้ branch ปนกัน | ปิดเรื่อง git ให้จบก่อนเริ่ม |
| 1 Drizzle + ตาราง | 1 วัน | ชื่อชนกับตาราง Strapi | ใช้ schema `cms` แยก |
| 2 สคริปต์ย้ายข้อมูล | 1–2 วัน | แถวร่าง/เผยแพร่ของ Strapi 5 ซับซ้อน, JSON (`detail`, `blocks`) มีลิงก์ไฟล์ | ตารางเทียบจำนวน + สุ่มเทียบทีละช่อง + รันซ้ำได้ |
| 3 API สาธารณะ | 1–2 วัน | รูปแบบข้อมูลไม่ตรงกับที่หน้าเว็บคาด (เช่น `documentId`, `image.url`) ทำให้หน้าแตก | ส่งรูปแบบเดิม + สวิตช์ย้อนกลับ |
| 4 Google login | 1 วัน | ตั้ง redirect URI ผิด, ลืมใส่อีเมล Google ของตัวเองแล้วล็อกตัวเองออก | สคริปต์ `admin:add`, ทดสอบในเครื่องก่อน |
| 5 API แอดมิน | 3–5 วัน | หน้าแอดมินใหญ่ 2,228 บรรทัด มีหลายปุ่มที่ต้องไล่ทดสอบ | คงรูปแบบ request/response เดิม, เช็กลิสต์ทดสอบทุกปุ่ม |
| 6 อัปโหลด | 1–2 วัน | ขีดจำกัด 4.5MB ของ Vercel | อัปโหลดตรงจากเบราว์เซอร์ |
| 7 ซ้อม | 1 วัน | Preview ชี้ฐานข้อมูลจริงโดยไม่ตั้งใจ | env แยกตาม environment, ตรวจก่อนรัน |
| 8 ย้ายจริง | 0.5 วัน | ข้อมูลระหว่างย้ายหาย, เว็บล่ม | หยุดแก้ไขชั่วคราว, dump ล่าสุด, Promote deploy เก่าได้ 1 คลิก |
| 9 ปิด Strapi | 0.5 วัน | ลบเร็วเกินไป | รอ 2–4 สัปดาห์, ไม่ drop ตารางทันที |
| **รวม** | **11–16 วันทำงาน** | | |

ความเสี่ยงอื่นที่ควรรู้
- **เสียความสามารถของ Strapi admin panel** (`:1337/admin`) ทุกอย่างต้องทำผ่านหน้าแอดมินของเราเอง ถ้าอยากแก้ข้อมูลดิบ ใช้ DBeaver หรือ Drizzle Studio แทน
- **ความปลอดภัยเป็นความรับผิดชอบของเราเองทั้งหมด** (Strapi เคยทำให้บางส่วน) ต้องมี: ตรวจสิทธิ์ทุก route, กัน SQL injection (Drizzle ช่วย), จำกัดอัตราฟอร์ม, ไม่ส่งข้อมูลร่างออกหน้าเว็บ
- ระบบเดิมใน `backend/src/index.ts` สร้างข้อมูลตัวอย่างให้ทุกครั้งที่ฐานข้อมูลว่าง ระบบใหม่ต้องรัน `scripts/seed.ts` เองเมื่อเพื่อนในทีมตั้งเครื่องใหม่ (เขียนวิธีใน README)
- ข้อมูลรายละเอียดข่าว 3 ข่าวที่เคยแก้ตรงในฐานข้อมูลบน Mac เท่านั้น ไม่อยู่ใน seed ถ้า Railway ไม่มี ข่าวเหล่านี้จะไม่ครบหลังย้าย (ตรวจในเฟส 2)

---

## 8. คำถามที่ต้องให้ RAWIN ตอบ

1. **แก้ข่าว/สินค้าที่เผยแพร่แล้ว** อยากให้ (ก) กดบันทึกแล้วขึ้นเว็บทันที (ง่ายที่สุด) หรือ (ข) บันทึกเป็นร่างก่อน แล้วกด "เผยแพร่" อีกครั้งเหมือน Strapi ตอนนี้ (แผนนี้เขียนแบบ ข ไว้ ทำงานเพิ่มราว 1 วัน)
2. **อีเมลแอดมิน** มีใครบ้าง และเป็น Gmail หรือ Google Workspace ของ igenco? ถ้าเป็น Workspace ทั้งหมด จำกัดโดเมน `@igenco...` เพิ่มอีกชั้นได้
3. **ที่เก็บรูป** เลือก Vercel Blob (แนะนำ ง่ายสุด) หรือ Cloudflare R2 (ถูกกว่าเมื่อไฟล์เยอะ)?
4. **`capabilities` และ `cases`** ตอนนี้ไม่มีหน้าแอดมินและไม่มี API หน้าเว็บใช้ข้อมูลจำลอง จะย้ายไปด้วย หรือทิ้งไปเลย?
5. **ข้อมูลในเครื่องที่ไม่มีบน Railway** (เช่น รายละเอียดข่าวที่แก้ในเครื่อง ลำดับสินค้า) ต้องการให้รวมเข้าไปด้วยไหม หรือใช้ Railway ล้วน?
6. **Railway แผนที่ใช้อยู่** เปิด backup อัตโนมัติไว้หรือไม่ และ region ของ Postgres คือที่ไหน?
7. **เวลาที่สะดวกให้หยุดแก้เนื้อหา ~30 นาที** สำหรับวันย้ายจริง
8. **Activity log เก่า** ต้องการคัดลอกมาด้วยไหม (แผนนี้คัดลอก) และต้องการลบ log ที่เก่ากว่า X เดือนอัตโนมัติหรือไม่?
9. **โดเมนจริง** จะยังใช้ `newigenco1.vercel.app` หรือจะมีโดเมนบริษัท? (กระทบ redirect URI ของ Google)
10. **เพื่อนในทีม** (repo `txnpon2/newigenco1`) จะทำงานต่อบนโค้ดชุดใหม่ด้วยไหม ต้องบอกให้หยุดแก้ส่วน Strapi ระหว่างย้าย

---

## ภาคผนวก: ปัญหาเดิมที่พบระหว่างอ่านโค้ด (แก้ไปพร้อมการย้าย)

- `contact_pages.map_url` / `directions_url`: Strapi อนุญาต 500 ตัวอักษร แต่คอลัมน์จริงเป็น `varchar(255)` → ตารางใหม่ใช้ `varchar(500)`
- ฐานข้อมูลในเครื่องกับ Railway มีเนื้อหาต่างกัน → ใช้ Railway เป็นหลัก (เฟส 0)
- `login.post.ts` แปลง error อื่นทุกแบบเป็น 503 "เชื่อมต่อไม่ได้" → หายไปเองเพราะเปลี่ยนเป็น Google login
- `backend/Dockerfile` อ้างโฟลเดอร์ `database/migrations` ที่ว่าง → หายไปเองในเฟส 9
- ค่า secret สำรองที่ hardcode ใน `backend/config/*.ts` → หายไปเองในเฟส 9; ระบบใหม่ไม่ใส่ค่าสำรองให้ secret ใด ๆ (ไม่มีค่า = เว็บไม่ start)
- ไฟล์ `.js` เก่าข้าง `.ts` ใน `backend/src/api` → หายไปเองในเฟส 9
