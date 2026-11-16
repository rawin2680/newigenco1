# คู่มือนักพัฒนา — igen-web (IGENCO corporate site + CMS)

> สำหรับคนที่จะพัฒนาต่อบนเครื่องตัวเอง · อ่าน `CLAUDE.md` (กฎของ repo) ควบคู่กันเสมอ
> สถานะ: **prototype** บน branch `feat/igenco-corporate-cms` — งานที่เหลือดู [§10](#10-งานที่เหลือ)

---

## 1. ภาพรวม

เว็บบริษัท IGENCO ที่ present ผลิตภัณฑ์ทุกตัว + ข่าว + ลูกค้า + หน้าบริษัท โดย admin แก้เนื้อหาเองผ่านหลังบ้าน

```
เบราว์เซอร์ ──▶ web (Nuxt 4 SSR) ──▶ /api/content/** (cache SWR 60s) ──▶ cms (Strapi 5) ──▶ postgres
                    │
                    └── /media/** ── proxy ──▶ cms /uploads   (รูปทุกรูปเสิร์ฟจากโดเมนเว็บเอง)
```

| ส่วน | อยู่ที่ | หมายเหตุ |
|---|---|---|
| **web** | root ของ repo (`app/`, `server/`, `shared/`) | Nuxt 4 + Tailwind v4, render ฝั่ง server |
| **cms** | `cms/` (package.json แยก) | Strapi 5.62 Community, schema ของ content type commit ใน git |
| **postgres (dev)** | `docker-compose.dev.yml` | container ของ repo นี้เอง ไม่พึ่ง igen-infra |
| **migration** | `scripts/migrate-wp/` | ดึงข้อมูลจริงจาก igenco.dev (WordPress REST) เข้า Strapi ครั้งเดียว |

**อะไรมาจาก CMS / อะไรอยู่ในโค้ด**

| มาจาก CMS (admin แก้ได้) | อยู่ในโค้ด (`app/data/*.ts`) |
|---|---|
| สินค้า, หมวดสินค้า, ข่าว, ลูกค้า, หน้าบริษัท (about/careers/privacy), ข้อมูลบริษัท (ที่อยู่/เบอร์/อีเมล/เลขภาษี/โลโก้), hero + บริการ 4 ด้านของหน้าแรก | ชื่อเมนู, label ปุ่ม, หัวข้อ section, ข้อความ empty/error, ฟอร์มติดต่อ และ**ทุกอย่างของ IGEN Platform AI** (หน้า `/igen-platform-ai/**` + การ์ดสินค้า `app/data/igen-card.ts`) |

> IGEN Platform AI ตั้งใจไม่ใส่ใน CMS เพราะผูกกฎ horizon badge / ตัวเลข pilot (CLAUDE.md ข้อ 2, 3, 5) — admin แก้ข้ามกฎไม่ได้

---

## 2. สิ่งที่ต้องมี

- **Node 22+** (ทดสอบแล้วกับ 22 และ 24) · npm
- **Docker** (สำหรับ postgres เท่านั้น)
- Port ว่าง: `5437` (postgres), `1337` (Strapi), `3000` หรือ port อื่นสำหรับเว็บ

| Port | ใช้กับ | bind |
|---|---|---|
| 5437 | postgres dev → 5432 | `127.0.0.1` |
| 1337 | Strapi (`npm run develop` บนเครื่อง) | localhost |
| 8201 | Strapi ผ่าน compose service `cms` (ทางเลือก) | `127.0.0.1` |
| 8200 | เว็บ production (container) | `127.0.0.1` — ดู `../PORTS.md` |

---

## 3. ติดตั้งครั้งแรก (เครื่องใหม่)

### 3.1 Postgres

```bash
docker compose -f docker-compose.dev.yml up -d postgres
docker compose -f docker-compose.dev.yml ps        # รอจน STATUS = healthy
```

### 3.2 Strapi (CMS)

```bash
cp cms/.env.example cms/.env
```

เติมค่าใน `cms/.env`:

- `APP_KEYS` = 4 ค่าคั่นด้วย comma · `API_TOKEN_SALT`, `ADMIN_JWT_SECRET`, `JWT_SECRET`, `TRANSFER_TOKEN_SALT`, `ENCRYPTION_KEY` = ค่าละ 1 ตัว
  สร้างค่าสุ่มด้วย `openssl rand -base64 32` (ห้ามใช้ค่าซ้ำกับเครื่องอื่น/production)
- `DATABASE_PASSWORD=igenweb-dev` (ต้องตรงกับ `DEV_DB_PASSWORD` ใน compose — ค่า default คือ `igenweb-dev`)

```bash
cd cms
npm install
npm run develop            # http://localhost:1337/admin
```

ครั้งแรกหน้า `/admin` จะให้สร้าง **Super Admin** — ใช้อีเมล/รหัสผ่านของตัวเอง (บัญชี dev บนเครื่องตัวเองเท่านั้น)
หรือสร้างจาก CLI: `npx strapi admin:create-user --firstname=Dev --lastname=Admin --email=<อีเมล> --password=<รหัส>`

### 3.3 Token ให้เว็บอ่านข้อมูล

Strapi admin → **Settings → API Tokens → Create new API Token**
- ชื่อ `web-read` · Duration: Unlimited · Type: **Read-only**
- คัดลอกค่า token (แสดงครั้งเดียว)

```bash
cp .env.example .env       # ที่ root ของ repo
```

แก้ใน `.env`:

```
NUXT_CMS_URL=http://localhost:1337
NUXT_CMS_TOKEN=<token web-read>
```

> `.env` และ `cms/.env` ถูก gitignore — **ห้าม commit token/รหัสผ่าน** และห้ามส่งในแชท
> Role **Public** ของ Strapi ต้องไม่มีสิทธิ์ใดๆ (เว็บอ่านผ่าน token เท่านั้น)

### 3.4 ใส่ข้อมูล (ฐานข้อมูลใหม่จะว่าง)

ดึงข้อมูลจริงจาก igenco.dev ด้วยสคริปต์ migration — ดู [§7](#7-ย้ายข้อมูลจาก-igencodev)

### 3.5 เว็บ

```bash
npm install                # ที่ root
npm run dev                # http://localhost:3000
```

ถ้า port 3000 ไม่ว่าง: `npm run dev -- --port 3010`

---

## 4. รันทุกวัน

เปิด 3 อย่างตามลำดับ (postgres → cms → web):

```bash
docker compose -f docker-compose.dev.yml up -d postgres
```

```bash
cd cms && npm run develop
```

```bash
npm run dev
```

หน้าที่ควรเปิดดู: `/` · `/products` · `/products/i-huris` · `/products/category/enterprise-software` · `/news` · `/customers` · `/about/history` · `/careers` · `/contact?product=i-huris` · `/igen-platform-ai`

**ลองแบบ production** (SSR + cache จริง):

```bash
npm run build
PORT=3010 node --env-file=.env .output/server/index.mjs
```

---

## 5. โครงสร้างโค้ด

```
igen-web/
├── app/
│   ├── assets/css/main.css        ← design token + ธีม light/dark (แก้สีที่นี่ที่เดียว)
│   ├── components/
│   │   ├── corp/                  ← คอมโพเนนต์หน้าเว็บบริษัท (HomeHero, ProductCard, PostCard,
│   │   │                             ClientLogos, ProductTabs, RichText, PageHeader, CmsPageView …)
│   │   ├── home/                  ← section ของหน้า IGEN Platform AI
│   │   ├── IgMegaMenu.vue         ← เมนูผลิตภัณฑ์ (คีย์บอร์ด: Enter/Space/↓ เปิด, Esc ปิด)
│   │   ├── IgSubNav.vue           ← เมนูรองของ /igen-platform-ai/**
│   │   └── App*.vue, Ig*.vue      ← header/footer/primitive ใช้ซ้ำ
│   ├── composables/
│   │   ├── useSiteData.ts         ← settings + categories + products (header/footer ใช้ร่วมกัน)
│   │   └── useContent.ts          ← ดึง /api/content/** สำหรับหน้า: 404 → หน้า 404, อื่นๆ → 503
│   ├── data/                      ← copy ที่อยู่ในโค้ด (site.ts, corporate.ts, igen-card.ts, contact.ts …)
│   └── pages/
│       ├── index.vue              ← หน้าแรก IGENCO
│       ├── products/              ← index · category/[slug] · [slug]
│       ├── news/                  ← index (?page=) · [slug]
│       ├── about/                 ← [slug] (history|policy|values|organization) · index → 301
│       ├── customers.vue · careers.vue · privacy.vue · contact.vue
│       └── igen-platform-ai/      ← index · [solution] · pricing (เนื้อหาจาก app/data)
├── server/
│   ├── api/content/**             ← ⭐ จุดเดียวที่คุยกับ Strapi (home, settings, categories,
│   │                                 clients, products, products/[slug], posts, posts/[slug], pages/[slug])
│   ├── api/contact.post.ts        ← ฟอร์มติดต่อ (รับ product slug ที่มีจริงเท่านั้น)
│   ├── routes/media/[...path].ts  ← proxy รูปจาก Strapi /uploads
│   └── utils/
│       ├── cms.ts                 ← cmsFetch, toMedia, isPreview
│       ├── normalize.ts           ← แปลง JSON ของ Strapi → type ใน shared/types/cms.ts
│       ├── html.ts                ← sanitizeBody (กรอง HTML จาก CKEditor ก่อนแสดง)
│       └── content-cache.ts       ← defineContentHandler (SWR 60s), clearContentCache
├── shared/types/cms.ts            ← type ของเนื้อหา (ใช้ได้ทั้ง app และ server)
├── cms/
│   ├── config/                    ← database, admin, plugins (CKEditor), middlewares
│   └── src/api/*/content-types/   ← schema ของ product, product-category, post, client, page,
│                                     site-setting, home · components ใน src/components/
├── scripts/migrate-wp/            ← migration จาก WordPress (transform, mapping, strapi, index)
├── docker-compose.dev.yml         ← postgres dev (+ cms ทางเลือก)
└── vitest.config.ts
```

### การไหลของข้อมูล

1. หน้าเว็บเรียก `useContent('/api/content/...')` หรือ `useSiteData()`
2. handler ใน `server/api/content/` เรียก `cmsFetch()` ไป Strapi ด้วย token (ฝั่ง server เท่านั้น)
3. ผลลัพธ์ผ่าน `normalize*()` → รูปถูกเปลี่ยนเป็น `/media/...` · body ผ่าน `sanitizeBody()`
4. Nitro cache 60 วินาทีแบบ SWR:
   - Strapi ล่ม แต่มี cache → เสิร์ฟของเดิม (200)
   - Strapi ล่ม และไม่มี cache → **503** (หน้า error state ไม่ใช่หน้าว่าง)
   - slug ไม่มีจริง → **404**

> ⚠️ เบราว์เซอร์ของผู้เข้าชม**ห้าม**เรียกโดเมน CMS หรือโดเมนภายนอกใดๆ (CLAUDE.md ข้อ 4)
> รูปใน body ที่ไม่ได้อยู่ใน `/uploads` ของ Strapi จะถูกตัดทิ้งโดย `sanitizeBody`

---

## 6. งานที่ทำบ่อย

### แก้เนื้อหา
- สินค้า/ข่าว/ลูกค้า/หน้าบริษัท/ข้อมูลบริษัท → Strapi admin (Content Manager) แล้ว **Publish** — เว็บเห็นภายใน ~60 วินาที (รอ cache หมดอายุ; ยังไม่มี webhook ล้าง cache ทันที)
- label/เมนู/หัวข้อ → `app/data/*.ts` (ห้าม hardcode ข้อความในคอมโพเนนต์)

### เพิ่มฟิลด์ใน content type
1. แก้ `cms/src/api/<type>/content-types/<type>/schema.json` (หรือใช้ Content-Type Builder ตอน `npm run develop` — มันจะเขียนไฟล์ให้) แล้ว commit
2. เพิ่ม field ใน type ที่ `shared/types/cms.ts`
3. map ใน `server/utils/normalize.ts` (+ เพิ่ม `populate` ใน handler ถ้าเป็น relation/media/component)
4. อัปเดต fixture ใน `server/utils/__fixtures__/` ถ้า test อ้างถึง

### เพิ่มหน้าใหม่
1. สร้าง `app/pages/<name>.vue` — **ต้องมี root element เดียว** (คอมเมนต์ก็ต้องอยู่ข้างใน)
2. ถ้าดึงข้อมูลจาก CMS: เพิ่ม handler ใน `server/api/content/` ด้วย `defineContentHandler` แล้วเรียกจากหน้าด้วย `useContent`
3. เพิ่มลิงก์ใน `app/data/site.ts` (`mainNav` / `footerLinks`)
4. เพิ่ม path ใน `server/routes/sitemap.xml.ts` (ตอนนี้มีแค่ route คงที่ — sitemap จาก CMS อยู่ใน Plan 2 Task 8)

### สี / ธีม
- ใช้ semantic token เท่านั้น (`bg-surface`, `text-fg-muted`, `border-line`, `text-accent-fg` …) — ห้าม `bg-ink-*`/`text-ink-*`
- ขอบของปุ่ม/ช่องกรอก = `border-control` · แผงพื้นเข้ม = `bg-surface-inverse` + `text-on-inverse*`
- ตัวอักษรบนแผ่นขาวคงที่ (โลโก้ลูกค้า/สินค้า) = `text-on-tile`
- เพิ่มสีใหม่ = แก้ 3 ที่ใน `main.css`: palette → `:root` + `.dark` → `@theme inline`

---

## 7. ย้ายข้อมูลจาก igenco.dev

```bash
npm run migrate:wp
```

1. postgres + Strapi ต้องรันอยู่
2. Strapi admin → Settings → API Tokens → สร้าง token **Full access** ชื่อ `migration`
3. ใส่ใน root `.env`: `CMS_URL=http://localhost:1337`, `CMS_ADMIN_TOKEN=<token>`, `WP_URL=https://igenco.dev`
4. รัน `npm run migrate:wp` — ท้ายสคริปต์พิมพ์ SUMMARY (created/updated ต่อ collection, จำนวนรูป) และ `demo-text guard: clean`
5. **ลบ token `migration` ทันทีหลังรันเสร็จ** และลบค่าออกจาก `.env`

ข้อควรรู้:
- รันซ้ำได้ (ไม่สร้างข้อมูล/รูปซ้ำ) แต่**จะเขียนทับ**ฟิลด์ที่สคริปต์ดูแลถ้า editor แก้ไปแล้ว → รันก่อน editor เริ่มทำงานเท่านั้น (ยกเว้น iGenQ ที่สร้างครั้งเดียว)
- กันรูปซ้ำด้วย `caption` ของไฟล์ = URL ต้นทาง — อย่าแก้ caption ใน Media Library
- ไม่ย้ายข้อความ demo ของธีมเดิม (ดู spec §8) — ถ้าเจอ สคริปต์จะ exit 1 พร้อมชื่อ slug

ผลลัพธ์ที่ควรได้: 3 หมวด · 27 ลูกค้า · 13 สินค้า (12 publish + iGenQ draft) · 6 ข่าว · 6 หน้า · ~84 รูป

---

## 8. ทดสอบ / ก่อน commit

```bash
npm test && npm run typecheck && npm run build
```

ทั้งสามต้องผ่าน · ถ้าแก้ `cms/` ให้รัน `cd cms && npm run build` ด้วย

| test | ครอบคลุม |
|---|---|
| `scripts/migrate-wp/*.test.mjs` | transform HTML ของ WordPress, slug ไทย → ASCII, upsert/upload แบบ idempotent, guard ข้อความ demo |
| `server/utils/cms.test.ts` | toMedia, cookie preview (HMAC), cmsFetch (404/503, query แบบ bracket) |
| `server/utils/html.test.ts` | sanitizer: ตัด script/onclick/javascript:/iframe, รูปนอกโดเมน |
| `server/utils/normalize.test.ts` | แปลง JSON จริงของ Strapi (fixture) |
| `server/utils/content-cache.test.ts` | cache key ไม่ชนกัน (`a-b` ≠ `ab`) |

ตรวจด้วยมือก่อนส่งงานหน้าเว็บ: ทั้งธีมสว่าง/มืด · กว้าง 375px และ 1280px · ใช้คีย์บอร์ดได้ทุกจุด (Tab ผ่าน mega-menu, Esc ปิด) · `prefers-reduced-motion`

---

## 9. แก้ปัญหา

| อาการ | สาเหตุ / วิธีแก้ |
|---|---|
| ทุกหน้าขึ้น 503 "ระบบขัดข้องชั่วคราว" | Strapi ไม่ได้รัน หรือ `NUXT_CMS_URL`/`NUXT_CMS_TOKEN` ใน `.env` ผิด · ทดสอบ: `curl -H "Authorization: Bearer $NUXT_CMS_TOKEN" localhost:1337/api/products` ต้องได้ 200 |
| `/api/products` ได้ 403 | token ไม่มีสิทธิ์ read หรือพิมพ์ผิด |
| หน้าแรกไม่มี hero / footer ไม่มีที่อยู่ | single type `home` / `site-setting` ยังไม่ได้ save + publish ใน admin |
| Strapi ต่อ DB ไม่ได้ | postgres ยังไม่ healthy หรือ `DATABASE_PASSWORD` ไม่ตรงกับ `DEV_DB_PASSWORD` |
| แก้ใน admin แล้วเว็บยังเป็นของเก่า | cache 60 วินาที — รอ หรือรีสตาร์ท dev server |
| รูปไม่ขึ้น | ต้องเรียกผ่าน `/media/...` เท่านั้น · ไฟล์ต้องอยู่ใน `cms/public/uploads/` |
| `/government`, `/pricing` ได้ 404 | ย้ายไป `/igen-platform-ai/...` แล้ว — redirect 301 ยังไม่ได้ทำ (Plan 2 Task 9) |
| ล้างฐานข้อมูลเริ่มใหม่ | `docker compose -f docker-compose.dev.yml down -v` ⚠️ **ลบข้อมูลทั้งหมด** แล้วรัน migration ใหม่ |

---

## 10. งานที่เหลือ

แผนเต็มอยู่ใน `docs/superpowers/plans/` (spec: `docs/superpowers/specs/2026-11-16-igenco-site-cms-design.md`, UI อ้างอิง: `docs/prototype/index.html`)

| งาน | plan |
|---|---|
| SSO ผ่าน sso.igenco.dev (รอ realm/client จาก IT) | Plan 1 Task 3 |
| ปุ่ม preview + webhook ฝั่ง CMS | Plan 1 Task 4 |
| SEO: meta/OG, JSON-LD, sitemap จาก CMS | Plan 2 Task 8 |
| Redirect 301 จาก igenco.dev และ URL เดิม | Plan 2 Task 9 |
| Draft preview + ล้าง cache ทันทีเมื่อ publish | Plan 2 Task 10 |
| Deploy Virtualmin, CSP, backup, เขียน CLAUDE.md/README ใหม่ (ยังอ้าง `npm run generate` ที่ลบแล้ว) | Plan 3 |

เรื่องที่ต้องตัดสินใจ / เติมข้อมูล:
- CKEditor ตั้ง `licenseKey: 'GPL'` — ต้องยืนยันว่าบริษัทใช้ GPL ได้ หรือซื้อ key · หน้า admin โหลดไฟล์จาก `cdn.ckeditor.com`
- Editor: ติ๊ก `showOnHome` ลูกค้าเพิ่ม (ตอนนี้ 10/12) · ตรวจ tagline สินค้า · เติมเนื้อหา iGenQ · อัปโหลดโลโก้บริษัทใน site-setting
- ยังไม่ได้ทดสอบละเอียด: คีย์บอร์ดใน mega-menu, จอ 375px, contrast ทุกหน้า, webhook ของฟอร์มติดต่อ
