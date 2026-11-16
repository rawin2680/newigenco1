# IGENCO corporate site + CMS — design

> สถานะ: **อนุมัติแล้ว** (devmix 2026-11-16 "ทำตามที่คุณแนะนำได้เลย") · 2026-11-16
> ขยาย `igen-web` จาก "เว็บโปรโมต IGEN Platform AI" → "เว็บบริษัท IGENCO ที่ present ทุกผลิตภัณฑ์" + หลังบ้านจัดการเนื้อหา

## 1. Intent

IGENCO มีผลิตภัณฑ์ 13 ตัว (12 ตัวบน igenco.dev + IGEN Platform AI) แต่เว็บเดิม (WordPress ธีม Liquid Hub)
เต็มไปด้วยข้อความ demo ของธีม ลิงก์ตาย และชื่อสินค้าไม่สอดคล้องกัน ต้องการเว็บใหม่ที่:

- present ผลิตภัณฑ์**ทุกตัว** (ทุกตัวยังขายอยู่) + ข่าว + ลูกค้า + ข้อมูลบริษัท
- มี **หลังบ้านแบบ WordPress แต่เรียบง่าย** — admin ที่ไม่ใช่ developer ลงข่าว แก้หน้าสินค้า อัปโหลดรูป/โลโก้ได้เอง
- **SEO ดี** — HTML ครบตั้งแต่ server, meta/OG/JSON-LD/sitemap, และไม่เสียอันดับจาก URL เดิมของ igenco.dev

## 2. Goals / Non-goals / Anti-goals

**Goals**
- หน้าเว็บ public ทั้งหมด render ฝั่ง server (HTML ครบ) — Lighthouse SEO ≥ 95, ทุกหน้ามี title/description/canonical/OG
- Admin แก้เนื้อหา → เห็นบนเว็บภายใน ≤ 60 วินาที โดยไม่ต้อง build/deploy
- ย้ายเนื้อหาจริงจาก igenco.dev ครบ: ข่าว 6, สินค้า 12, หน้าบริษัท, รูปที่ใช้จริง, โลโก้ลูกค้า
- 301 redirect จาก URL เดิมของ igenco.dev และของ igen-web ปัจจุบันทุกตัว
- คง design system เดิมของ igen-web (token, light/dark, a11y, ไม่มี third-party request)

**Non-goals**
- ไม่ทำหลายภาษาในรอบนี้ (ไทยเท่านั้น — โครง CMS เปิด i18n ไว้ทีหลังได้)
- ไม่ทำระบบสมาชิก/ลูกค้า login ฝั่งหน้าเว็บ
- ไม่ทำ page builder ลากวาง (แบบ Elementor) — admin แก้ "ช่องข้อมูล" ไม่ใช่จัดเลย์เอาต์

**Anti-goals** (ทำได้แต่ถือว่าล้มเหลว)
- admin ต้องรู้ Git / ต้องรอ CI rebuild ถึงจะเห็นข่าว
- เบราว์เซอร์ของผู้เข้าชมยิง request ไปโดเมน CMS หรือบริการภายนอก (ขัดกฎข้อ 4)
- admin แก้หน้า IGEN Platform AI ได้อิสระจนกฎ horizon badge / ตัวเลข pilot / ห้ามอ้างตัวเลขพิสูจน์ไม่ได้ พัง
- ยกข้อความ demo ของธีมเดิมมา (ดู §8)

## 3. Constraints

- repo เดิม: Nuxt 4 + Tailwind v4, กฎใน `CLAUDE.md` (semantic token, `border-control`, contrast ทั้งสองธีม, reduced-motion, single-root page)
- Port: igen-web block 8200–8299 (`../PORTS.md`) · dev ใช้ postgres container ของ repo นี้เอง (`docker-compose.dev.yml`, `127.0.0.1:5437`) ไม่พึ่ง igen-infra · production มี postgres container ของตัวเอง · bind `127.0.0.1`
- Deploy: Apache/Virtualmin reverse proxy + TLS อยู่หน้า docker (เครื่องเดียว) — K8S (`deploy/k8s/base`) ไม่อยู่ในขอบเขตรอบนี้ (ปล่อยไฟล์เดิมไว้ ใส่หมายเหตุว่าล้าสมัย)
- ห้าม third-party request จากหน้าเว็บ — ฟอนต์ self-host, ไม่มี Google Site Kit/analytics
- Dockerfile มี target `ssr` อยู่แล้ว (Node) → ใช้ต่อ

## 4. Approaches

| | แนวทาง | ได้ | เสีย |
|---|---|---|---|
| A | **Git-based CMS** (เนื้อหาเป็น markdown ใน repo + editor ที่ `/admin`) คง prerender 100% | ไม่มี DB, ไม่มี runtime | publish = commit + rebuild หลายนาที, รูปอยู่ใน git, admin เจอ error ของ Git เมื่อพลาด — ขัด "admin ใช้ง่าย" |
| **B** ✅ | **Headless CMS self-host (Strapi v5 + Postgres)** + Nuxt เปลี่ยนเป็น SSR ดึงข้อมูลฝั่ง server + cache | หลังบ้านสำเร็จรูป: content manager, media library, draft/publish, roles — ใกล้ WordPress ที่สุดโดยไม่ต้องเขียนเอง; publish เห็นทันที | เพิ่ม 1 container (CMS) + postgres container; หน้าเว็บต้องมี Node runtime |
| C | เขียนหลังบ้านเองใน Nuxt (server routes + DB + auth) | คุมทุกอย่าง | rich-text editor, media library, สิทธิ์ผู้ใช้ ต้องสร้างเองทั้งหมด — แพงสุด เสี่ยงสุด |

**เลือก B (การตัดสินใจของผม — devmix มอบให้เลือก)** เหตุผล: เป็นทางเดียวที่ admin ที่ไม่ใช่ dev ได้ "เขียน → preview → publish" แบบ WordPress โดยไม่ต้องรอ build และยัง SEO ได้ครบเพราะ HTML render ฝั่ง server

**ทำไม Strapi ไม่ใช่ Directus:** Directus หน้าหลังบ้านสวยกว่าเล็กน้อย แต่ license เป็น BSL — ใช้ฟรีเชิงพาณิชย์ได้เฉพาะองค์กรรายได้ < $5M **และ** พนักงาน < 50 คน ต้องสมัคร license key; Strapi v5 Community เป็น MIT ไม่มีเงื่อนไข · Payload ผูกกับ Next.js ซ้อนอีก framework

## 5. Architecture

```
ผู้เข้าชม ──TLS──▶ Apache ──▶ web (Nuxt SSR, :8200→3000) ──compose net──▶ cms (Strapi, :1337)
                                    │  cache (Nitro SWR)                         │
                                    └─ /media/** proxy ─────────────────────────▶ cms /uploads (volume)
Admin ──TLS──▶ Apache (admin.igenco.co.th) ──▶ cms (127.0.0.1:8201→1337) ──▶ postgres (container, ไม่ publish)
                         login ⇄ sso.igenco.dev (Keycloak OIDC)
Strapi webhook (publish/unpublish/update) ──▶ web POST /api/_revalidate (shared secret) → ล้าง cache
```

- **web**: Nuxt 4 SSR (`node .output/server/index.mjs`) — ดึงข้อมูลจาก Strapi REST ฝั่ง server เท่านั้น (`$fetch` ใน server route `/api/content/**` ที่ Nuxt page เรียก) ด้วย read-only API token
  - `routeRules`: หน้า public เป็น `swr: 60` · webhook ล้าง cache ทันทีเมื่อ publish
  - Strapi ล่ม → เสิร์ฟ cache เดิม (stale) ไม่ใช่ 500
- **รูปทั้งหมดเสิร์ฟผ่าน origin เดียวกัน** `/media/**` (Nitro proxy ไป `/uploads` ของ Strapi) → ไม่มี request ข้ามโดเมน, CSP เดิม `img-src 'self'` ใช้ได้
- **cms**: Strapi v5, provider upload = `local` (docker volume), DB = postgres (dev: container ใน `docker-compose.dev.yml` port 5437; prod: container ใน `docker-compose.yml`); admin เข้าทาง subdomain แยก ไม่ผ่าน web
- **CSP**: เลิกใช้ `gen-csp.mjs` (hash จาก HTML static) → ส่ง header จาก Nitro แทน; inline theme script คงที่ → hash คงที่คำนวณตอน build
- **Ports**: web 8200 (คงเดิม, container port เปลี่ยน 8080→3000) · cms admin **8201** `127.0.0.1` · อัปเดต `PORTS.md`

## 6. Content model (Strapi)

ทุก collection ที่มีหน้าเว็บของตัวเองมี component **`seo`**: `metaTitle`, `metaDescription` (≤160), `ogImage`, `canonicalUrl?`, `noindex` — ถ้าว่างใช้ค่า fallback จาก title/excerpt/cover

| Type | ฟิลด์หลัก |
|---|---|
| `product` (collection) | `name` (เช่น "HR.ai"), `altName` (เช่น "i-Huris") — **แสดงทั้งสองชื่อตาม igenco.dev**, `slug`, `tagline`, `summary`, `category` →, `cover`, `logo?`, `body` (rich text/blocks), `features[]` (หัวข้อ+คำอธิบาย), `gallery[]`, `customers[]` →, `order`, `featured`, `seo` |
| `product-category` | `name` (Enterprise Software / Service Development / E-Commerce), `slug`, `description`, `order` |
| `post` (ข่าว) | `title`, `slug`, `publishedDate`, `excerpt`, `cover`, `body`, `legacyPath` (URL เดิมบน igenco.dev), `seo` |
| `client` | `name`, `logo`, `sector` (ราชการ/รัฐวิสาหกิจ/การศึกษา/เอกชน/สมาคม), `products[]` →, `showOnHome` |
| `page` (หน้าบริษัท) | `title`, `slug`, `body`, `seo` — ใช้กับ ประวัติ, นโยบาย, ค่านิยม, แผนผังองค์กร, สมัครงาน, นโยบายความเป็นส่วนตัว |
| `site-setting` (single) | ชื่อบริษัท, เลขผู้เสียภาษี, ที่อยู่, โทร, อีเมลแต่ละฝ่าย, social links, โลโก้, default OG image |
| `home` (single) | hero (eyebrow/title/subtitle/CTA), บริการ 4 ด้าน, featured products → |

**IGEN Platform AI ไม่อยู่ใน CMS เลย** — หน้าเดิม (home/solution/pricing) คงเป็น code ใน `app/data/*.ts` เพราะผูกกฎ horizon/PLAN.md/ตัวเลข pilot
และ**การ์ดสินค้า**ของ IGEN Platform AI ในรายการสินค้า/หน้าแรกก็มาจาก code (`app/data/igen-card.ts`) แล้ว merge เข้ากับรายการจาก CMS ฝั่ง server
→ Editor แก้ tagline ข้ามกฎไม่ได้ *(การตัดสินใจของผม — builder check)*

**Draft preview** *(การตัดสินใจของผม)*: ใช้ฟีเจอร์ Preview ของ Strapi v5 ชี้ไป `/api/preview?secret=…&type=…&slug=…` ของ web → ตั้ง cookie preview (httpOnly, 30 นาที) → หน้าที่มี cookie ดึง `status=draft` ด้วย token แยก (อ่าน draft ได้) ข้าม SWR cache ใส่ `noindex` และแถบ "โหมดตัวอย่าง" · ไม่มี cookie = ทำงานปกติ

**Roles**: `Super Admin` (IT) · `Editor` (ลงข่าว/แก้สินค้า/ลูกค้า/หน้า, publish ได้) · `Author` (ร่างข่าว publish ไม่ได้) — ใช้ระบบ role ของ Strapi เอง, admin UI ภาษาไทยถ้า Strapi มี locale `th` ไม่งั้นอังกฤษ

## 7. Information architecture (URL ใหม่)

| URL | ที่มา |
|---|---|
| `/` | หน้าแรก IGENCO: hero → บริการ 4 ด้าน → สินค้าตามหมวด → IGEN Platform AI (featured) → โลโก้ลูกค้า → ข่าวล่าสุด → CTA ติดต่อ |
| `/products` · `/products/category/[slug]` · `/products/[slug]` | CMS |
| `/igen-platform-ai` · `/igen-platform-ai/[solution]` · `/igen-platform-ai/pricing` | code (ย้ายจาก `/`, `/government`…, `/pricing`) |
| `/customers` | CMS (จัดกลุ่มตามสินค้า แบบหน้า customer-2 เดิม) |
| `/about`, `/about/history`, `/about/policy`, `/about/values`, `/about/organization` | CMS `page` |
| `/careers` · `/privacy` | CMS `page` |
| `/news` · `/news/[slug]` | CMS |
| `/contact` | code layout + ข้อมูลจาก `site-setting` · ฟอร์มใช้ `/api/contact` เดิม (ตอนนี้ทำงานจริงเพราะมี runtime) |

Nav: หน้าหลัก · ผลิตภัณฑ์ (mega-menu 3 หมวด + IGEN Platform AI) · ลูกค้า · ข่าวสาร · เกี่ยวกับเรา (dropdown) · ติดต่อเรา
Sitemap/robots สร้างจาก CMS แบบ dynamic · JSON-LD: `Organization` (ทุกหน้า), `SoftwareApplication`/`Product` (หน้าสินค้า), `NewsArticle` (ข่าว), `BreadcrumbList`

**301 redirects** (ตาราง redirect ใน Nitro `routeRules` + ฟิลด์ `legacyPath` ของข่าว):
- igenco.dev: `/product/<slug>/` → `/products/<slug>` · `/product-category/<c>/` → `/products/category/<c>` · `/product` → `/products` · `/customer-2/` → `/customers` · `/contact-us/` → `/contact` · `/history/` → `/about/history` · `/profile/` → `/about/policy` · `/value-and-corporate-culture/` → `/about/values` · `/organization/` → `/about/organization` · `/apply/` → `/careers` · `/news/`, `/blog/` → `/news` · `/<thai-encoded-slug>/` ของข่าว → `/news/<new-slug>` · `/privacy-policy-2/` → `/privacy`
- igen-web เดิม: `/government`, `/state-enterprise`, `/enterprise`, `/pricing` → ภายใต้ `/igen-platform-ai/…`

## 8. Migration (สคริปต์ครั้งเดียว `scripts/migrate-wp.mjs`)

แหล่ง (ยืนยันแล้วว่า REST เปิดอยู่):
- ข่าว: `/wp-json/wp/v2/posts` (6 ชิ้น) + featured media
- สินค้า: `/wp-json/wp/v2/wpt-product` (12 ชิ้น) — map หมวดจาก `product-category`
- หน้าบริษัท: `/wp-json/wp/v2/pages` (history, profile, value-and-corporate-culture, organization, apply, privacy-policy-2)
- ลูกค้า: ขูดจาก HTML `/customer-2/` (รายชื่อตามกลุ่มสินค้า) + โลโก้ `wp-content/uploads/2022/12/*` จากหน้าแรก
- รูป: ดาวน์โหลด**เฉพาะรูปที่ถูกอ้างถึง**ในเนื้อหาที่ย้าย (ไม่ใช่ media ทั้ง 283 ไฟล์) → อัปโหลดเข้า Strapi media library, เขียน URL ใน body ใหม่
- HTML จาก Elementor/WPBakery → แปลงเป็น rich text สะอาด (ตัด shortcode/class/inline style)

**ไม่ย้าย** (ข้อความ demo/ผิดของธีมเดิม): สถิติ "2.6x / 88.6% / 302M / 287+", testimonial Lorem ipsum "John Doe", ที่อยู่ "Maryam Springs, Courbevoie, Paris", ข้อความ NEWS ของธีม, เบอร์ใน `tel:02 532-5151` ของ footer (ใช้ 02-523-3559 / 02-523-3560 ตามที่แสดง), © 2022, หน้า `cri_demo`, `home2`, `business-startup-homepage`, `pricing` ของ WP, post type `products_igenco`/`clients_igenco` (ข้อมูลทดลอง 3+1 รายการ)

IGEN Platform AI: สร้าง entry การ์ดเองใน seed

## 9. Repo / deploy changes

- `docker-compose.yml`: service `web` (target `ssr`, 127.0.0.1:8200→3000) + `cms` (Strapi image จาก `cms/Dockerfile`, 127.0.0.1:8201→1337) + `postgres` (ไม่ publish port) + volume `cms-uploads`, `pg-data` · ไฟล์ `docker-compose.dev.yml` สำหรับ dev: postgres ของตัวเอง (`127.0.0.1:5437`, db `igen_web`) + cms (ตัวเลือก)
- โครง repo: Strapi อยู่ใน `cms/` (monorepo โฟลเดอร์เดียวกัน, package.json แยก) — schema ของ content type commit ใน git
- K8S: นอกขอบเขตรอบนี้
- Apache: vhost หลัก proxy → 8200, vhost `admin.` proxy → 8201
- เลิกใช้ `deploy/nginx` + `deploy/apache/csp.conf` ที่ gen จาก static (เก็บ redirect ไว้ใน Nitro แทน)
- Rate limit `/api/contact` ยัง in-memory — ยอมรับใน phase นี้ (หมายเหตุใน CLAUDE.md เดิมยังใช้)
- **เขียน `CLAUDE.md` ใหม่** เป็นส่วนหนึ่งของงาน: เลิกประโยค "ไม่ใช่แอป ไม่มี auth ไม่มี DB" และ "copy ทั้งหมดอยู่ใน `app/data`" → แยกชัดว่าอะไร CMS อะไร code; ขั้นตอนเพิ่มหน้าใหม่, รัน local (postgres dev ใน repo + cms + web)
- `README.md`, `CHANGELOG.md` (v0.3.0), `../PORTS.md`, `../igen-docs/WEB-DESIGN-SPEC.md` (เพิ่ม IA ใหม่)

## 10. Phasing

1. **CMS + content model + migration** — Strapi รันได้ local, ข้อมูล igenco.dev อยู่ใน CMS ครบ
2. **Nuxt SSR + หน้า public ใหม่** — home/products/news/customers/about/contact ดึงจาก CMS, ย้าย IGEN Platform AI ไป `/igen-platform-ai`
3. **SEO** — meta/OG/JSON-LD/sitemap/robots/redirects, cache + webhook revalidate
4. **Deploy** — compose (web + cms + postgres), Apache vhost (igenco.co.th, igenco.dev→301, admin.igenco.co.th), SSO, backup, CSP header, docs

## 11. เหลือให้ builder ตัดสินใจ

- Strapi rich text แบบ Blocks (JSON) หรือ Markdown/CKEditor plugin — เลือกตัวที่ render เป็น HTML สะอาดใน Nuxt ได้ง่ายและ admin ใช้ง่าย
- ขนาด/ฟอร์แมตรูปที่ proxy `/media/**` (ใช้ Strapi responsive formats หรือ resize ใน Nitro)
- รายละเอียดคอมโพเนนต์หน้าใหม่ ตามระบบ design เดิม (`Ig*` components, token)
- ชื่อ env/secret
- ใช้ `ctx7` ตรวจ API จริงของ Strapi v5 / Nuxt routeRules ก่อนเขียน — ห้ามสเปกจากความจำ

## 12. เปิดค้าง (รอ devmix)

1. ✅ **โดเมน (devmix 2026-11-16)**: production = **igenco.co.th** · **igenco.dev → 301 → igenco.co.th**
   → ให้ igenco.dev ชี้มาที่ web ตัวเดียวกัน แล้ว Nitro ทำ 301 ทั้ง host + path map ใน §7 ในขั้นเดียว (ไม่ต้อง 2 hop)
   → canonical/sitemap/`NUXT_PUBLIC_SITE_URL` = `https://igenco.co.th` · admin = `admin.igenco.co.th`
   → ยังเปิด: `igen.igenco.co.th` เดิม redirect มาที่ `/igen-platform-ai` หรือไม่ (ผมเสนอ: ใช่)
2. ✅ **production (devmix 2026-11-16)**: Apache/Virtualmin เครื่องเดียว — K8S ไม่อยู่ในขอบเขตรอบนี้
   → *(การตัดสินใจของผม)* production เตรียมใหม่ใน compose บนเครื่อง Virtualmin: container `postgres` (ไม่ publish port) + uploads ของ Strapi เก็บใน docker volume (provider `local`) แทน MinIO — เครื่องเดียวไม่จำเป็นต้องมี object storage
   → backup: `scripts/backup.sh` (pg_dump + tar volume uploads) รันผ่าน cron ของ Virtualmin ทุกคืน เก็บ 14 วัน + ขั้นตอน restore ใน README
   → dev ใช้ postgres container ใน repo นี้ (devmix 2026-11-16: ให้น้องฝึกงานรันได้ด้วย Docker อย่างเดียว ไม่ต้องพึ่ง igen-infra)
3. ✅ **การเปิดหลังบ้าน (devmix 2026-11-16)**: ไม่จำกัด IP · login ผ่าน **sso.igenco.dev** (Keycloak — ยืนยันจาก `kc_locale`)
   → SSO ของ Strapi ตัวทางการต้องใช้แผน Enterprise หรือ Growth + SSO add-on (เสียเงิน)
   → แนวทางที่ผมเสนอ: plugin ชุมชน `strapi-plugin-sso` (v1.0.9, รองรับ Strapi ^5.48, ฟรี) เชื่อม OIDC กับ Keycloak · ปิด login ด้วยรหัสผ่านสำหรับทุกคนยกเว้น Super Admin สำรอง 1 บัญชี
   → ✅ เลือกทางเลือก A (plugin ชุมชน) · realm/client/secret เป็น env (`SSO_ISSUER`, `SSO_CLIENT_ID`, `SSO_CLIENT_SECRET`) — ค่าจริงใส่ตอน deploy, client ชื่อ `igenco-cms`
   → Keycloak group `igenco-cms-editor` → Editor, `igenco-cms-author` → Author (ถ้า plugin map group ไม่ได้ → สร้าง user เป็น Author แล้ว Super Admin ยกสิทธิ์เอง)
