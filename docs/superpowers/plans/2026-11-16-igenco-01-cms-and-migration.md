# IGENCO Site — Plan 1/3: CMS, content model, SSO, WordPress migration

> **Execution scope (devmix 2026-11-16):** อ่าน `2026-11-16-igenco-00-execution-scope.md` ก่อน — รอบ prototype ทำเฉพาะบาง task

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Strapi 5 runs locally in `cms/`, models every content type in the spec, signs editors in through sso.igenco.dev, and holds all real content migrated from igenco.dev.

**Architecture:** Strapi 5 (TypeScript) lives in `cms/` with its own `package.json`, alongside the existing Nuxt app. Content-type schemas are committed JSON. Dev runs its **own Postgres container from this repo** (`docker-compose.dev.yml`, host port 5437) — no dependency on igen-infra, so a new team member only needs Docker (devmix 2026-11-16). A one-shot Node script pulls content from the WordPress REST API and writes it into Strapi through its REST API.

**Tech Stack:** Strapi 5.62 · Postgres 16 · `@ckeditor/strapi-plugin-ckeditor` 1.1.x · `strapi-plugin-sso` 1.0.9 · Node 22 · Vitest (migration script tests) · `sanitize-html`

**Spec:** `docs/superpowers/specs/2026-11-16-igenco-site-cms-design.md` (§4, §6, §8, §12)

**Plans in this series:** 1 (this) → 2 `2026-11-16-igenco-02-public-site.md` → 3 `2026-11-16-igenco-03-deploy.md`. Plan 2 consumes the API shapes fixed here.

## Global Constraints

- Strapi Community (MIT) only — no paid features (spec §4).
- Rich text = CKEditor plugin (HTML output). *Builder call recorded:* chosen over Blocks because WordPress content is HTML and admins expect a WordPress-like editor; Plan 2 sanitizes on render.
- Every content type with its own page has the `shared.seo` component (spec §6).
- `draftAndPublish: true` on `product`, `post`, `page`, `client`; single types `site-setting`, `home` also draft/publish.
- IGEN Platform AI is **not** stored in the CMS (spec §6) — no product entry for it.
- Ports: cms admin host port **8201** bound `127.0.0.1` (spec §5). Update `../PORTS.md` in the same commit that adds it.
- Do not migrate the excluded items listed in spec §8.
- Secrets only via env (`cms/.env`, git-ignored); commit `cms/.env.example`.
- Thai content; admin UI locale `th` if Strapi ships it, else `en`.

## Review Focus

1. **Thai percent-encoded WordPress slugs** — migrated posts get a readable ASCII slug, and `legacyPath` keeps the *decoded* original path so Plan 2 can 301 it. Test in Task 5.
2. **Migration re-run** — running the script twice must not duplicate entries or media (idempotent on `slug` / source URL). Test in Task 5 and Task 6.
3. **WordPress HTML junk** — Elementor/WPBakery shortcodes (`[vc_row]…`), inline `style`, `class`, empty `<p>` and `<script>` must be stripped. Test in Task 5.
4. **Images inside body HTML** — `<img src="https://igenco.dev/wp-content/uploads/...">` is rewritten to the uploaded Strapi file URL; images that 404 at source are dropped without failing the run. Test in Task 6.
5. **SSO user with no matching role** — a first-time SSO login lands as **Author** (cannot publish), never Super Admin. Verified manually in Task 3.

---

### Task 1: Dev Postgres in this repo + scaffold Strapi in `cms/`

**Files:**
- Create: `cms/` (Strapi 5 TypeScript project), `cms/.env.example`, `cms/config/database.ts`, `cms/config/admin.ts`, `cms/config/plugins.ts`
- Create: `docker-compose.dev.yml`
- Modify: `.gitignore` (add `cms/.env`, `cms/.tmp`, `cms/public/uploads/*` except `.gitkeep`, `cms/dist`, `cms/node_modules`)
- Modify: `../PORTS.md` (igen-web: add **8201** cms admin `127.0.0.1`→1337 and **5437** postgres dev `127.0.0.1`→5432 — 5437 = next free after igen-draft's 5436 per PORTS.md rule; re-check with `lsof -iTCP:5437 -sTCP:LISTEN` and `docker ps` before using)
- Create: `docker/postgres/init/01-igen-web.sql` only if extra setup is needed (db/user come from `POSTGRES_*` env)

**Interfaces:**
- Produces: Strapi at `http://127.0.0.1:8201` (compose) or `http://localhost:1337` (`npm run develop` in `cms/`); env names `DATABASE_HOST/PORT/NAME/USERNAME/PASSWORD`, `APP_KEYS`, `API_TOKEN_SALT`, `ADMIN_JWT_SECRET`, `TRANSFER_TOKEN_SALT`, `JWT_SECRET`, `ENCRYPTION_KEY`, `PUBLIC_URL`.

- [ ] **Step 0: Postgres first.** Write `docker-compose.dev.yml` with service `postgres`: image `postgres:16-alpine`, `container_name: igen-web-postgres-dev`, env `POSTGRES_DB=igen_web`, `POSTGRES_USER=igenweb`, `POSTGRES_PASSWORD=${DEV_DB_PASSWORD:-igenweb-dev}`, ports `127.0.0.1:5437:5432`, named volume `igen-web-pg-dev:/var/lib/postgresql/data`, healthcheck `pg_isready -U igenweb -d igen_web`, `restart: unless-stopped`. Run `docker compose -f docker-compose.dev.yml up -d postgres` → `docker compose -f docker-compose.dev.yml ps` shows `healthy`; `psql postgresql://igenweb:igenweb-dev@127.0.0.1:5437/igen_web -c 'select 1'` → `1`. Add a short Thai section to `README.md` "รันฐานข้อมูล dev" with these two commands plus reset (`down -v`, warns it deletes data).
- [ ] **Step 1:** Create the project: `npx create-strapi@5.62 cms --typescript --no-run --skip-cloud --no-example --dbclient=postgres --use-npm` (answer prompts equivalently if flags differ — check `npx create-strapi@5.62 --help`).
- [ ] **Step 2:** Point Strapi at it: `cms/.env` → `DATABASE_CLIENT=postgres`, `DATABASE_HOST=127.0.0.1`, `DATABASE_PORT=5437`, `DATABASE_NAME=igen_web`, `DATABASE_USERNAME=igenweb`, `DATABASE_PASSWORD=igenweb-dev` (dev-only default); same keys with placeholders in `cms/.env.example`.
- [ ] **Step 3:** Add service `cms` to `docker-compose.dev.yml` (optional way to run Strapi; `npm run develop` on the host also works): `node:22-alpine` + `npm run develop`, `depends_on.postgres.condition: service_healthy`, `DATABASE_HOST=postgres`, `DATABASE_PORT=5432`, ports `127.0.0.1:8201:1337`, volume `./cms:/app` + anonymous volume for `/app/node_modules`. No external networks.
- [ ] **Step 4:** Run `cd cms && npm run develop`; expected: admin registration screen at `/admin`. Create the break-glass Super Admin (local password, store in team password manager — not in repo).
- [ ] **Step 5:** Commit: `feat(cms): dev postgres in repo and Strapi 5 scaffold in cms/` (include PORTS.md, README.md).

### Task 2: Content model

**Files (all under `cms/src/`):**
- Create components: `components/shared/seo.json`, `components/shared/feature.json`, `components/shared/link.json`, `components/home/service.json`
- Create collection types: `api/product/content-types/product/schema.json`, `api/product-category/…/schema.json`, `api/post/…/schema.json`, `api/client/…/schema.json`, `api/page/…/schema.json`
- Create single types: `api/site-setting/…/schema.json`, `api/home/…/schema.json`
- Create for each api: `controllers/`, `routes/`, `services/` using `factories.createCore*` (default generator output is fine)
- Modify: `cms/config/plugins.ts` (CKEditor), `cms/package.json` (`@ckeditor/strapi-plugin-ckeditor`)

**Interfaces — Produces (Plan 2 binds to these exact attribute names):**

| Type (`/api/<plural>`) | Attributes |
|---|---|
| `shared.seo` | `metaTitle` string ≤70 · `metaDescription` text ≤160 · `ogImage` media(single,image) · `canonicalUrl` string · `noindex` boolean default false |
| `shared.feature` | `title` string req · `description` text |
| `shared.link` | `label` string req · `url` string req |
| `home.service` | `title` string req · `description` text · `icon` string (IgIcon name) |
| `product-category` (`/api/product-categories`) | `name` req · `slug` uid(name) req · `description` text · `order` integer · `products` oneToMany→product |
| `product` (`/api/products`) | `name` req · `altName` string · `slug` uid(name) req · `tagline` string · `summary` text ≤300 · `category` manyToOne→product-category req · `cover` media image · `logo` media image · `body` customField CKEditor (HTML) · `features` component shared.feature repeatable · `gallery` media multiple images · `clients` manyToMany→client · `award` string · `order` integer · `featured` boolean · `legacyPath` string · `seo` component shared.seo |
| `post` (`/api/posts`) | `title` req · `slug` uid(title) req · `publishedDate` date req · `excerpt` text ≤300 · `cover` media image · `body` CKEditor · `legacyPath` string · `seo` shared.seo |
| `client` (`/api/clients`) | `name` req · `logo` media image · `sector` enumeration `government,state_enterprise,education,private,association` · `products` manyToMany (inverse of product.clients) · `showOnHome` boolean · `order` integer |
| `page` (`/api/pages`) | `title` req · `slug` uid req · `body` CKEditor · `legacyPath` string · `seo` shared.seo |
| `site-setting` (`/api/site-setting`) | `companyName` · `companyNameEn` · `taxId` · `address` text · `phones` component shared.link repeatable · `emails` component shared.link repeatable · `socials` component shared.link repeatable · `logo` media · `defaultOgImage` media |
| `home` (`/api/home`) | `heroEyebrow` · `heroTitle` · `heroTitleAccent` · `heroSubtitle` text · `primaryCta` shared.link · `secondaryCta` shared.link · `services` home.service repeatable · `featuredProducts` manyToMany→product |

- [ ] **Step 1:** Install CKEditor plugin per its README for Strapi 5; register the custom field as `plugin::ckeditor5.CKEditor` (verify the uid string in the plugin README) with preset `defaultHtml`.
- [ ] **Step 2:** Write all schema/component JSON per the table above.
- [ ] **Step 3:** `npm run build && npm run develop`; expected: Content Manager lists all 7 types, Product edit form shows CKEditor for `body`, SEO component collapsible.
- [ ] **Step 4:** Settings → Users & Permissions → Roles: **Public** gets nothing. Settings → API Tokens: create `web-read` (read-only: find/findOne on all 7 types) and `web-preview` (same + can read drafts — custom token with find/findOne; drafts are requested with `status=draft`). Record only the token *names* in `.env.example` (`NUXT_CMS_TOKEN`, `NUXT_CMS_PREVIEW_TOKEN`).
- [ ] **Step 5:** Verify: `curl -H "Authorization: Bearer $TOKEN" 'http://localhost:1337/api/products?populate=*'` → `200` `{"data":[],"meta":{...}}`; without token → `403`.
- [ ] **Step 6:** Commit: `feat(cms): content model for products, posts, clients, pages, settings, home`.

### Task 3: Admin roles + SSO via sso.igenco.dev

**Files:**
- Modify: `cms/config/plugins.ts`, `cms/config/admin.ts` (if plugin needs `auth.providers`/session), `cms/.env.example`, `cms/package.json`
- Create: `cms/docs/sso.md` (Keycloak client setup checklist, Thai)

**Interfaces:**
- Consumes: env `SSO_ISSUER` (e.g. `https://sso.igenco.dev/realms/<realm>`), `SSO_CLIENT_ID=igenco-cms`, `SSO_CLIENT_SECRET`, `PUBLIC_URL`.
- Produces: login button "เข้าสู่ระบบด้วย IGENCO SSO" on `/admin/auth/login`; callback `${PUBLIC_URL}/strapi-plugin-sso/oidc/callback`.

- [ ] **Step 1:** Admin roles (Settings → Administration Panel → Roles): keep **Super Admin**; configure built-in **Editor** (CRUD + publish on all 7 types + Media Library) and **Author** (create/update own `post` only, no publish, Media Library upload). Export nothing — these live in DB; document them in `cms/docs/sso.md`.
- [ ] **Step 2:** Install `strapi-plugin-sso@1.0.9`; configure OIDC in `config/plugins.ts` mapping env: `OIDC_AUTHORIZATION_ENDPOINT=${SSO_ISSUER}/protocol/openid-connect/auth`, `OIDC_TOKEN_ENDPOINT=…/token`, `OIDC_USER_INFO_ENDPOINT=…/userinfo`, `OIDC_SCOPES='openid profile email'`, `OIDC_REDIRECT_URI=${PUBLIC_URL}/strapi-plugin-sso/oidc/callback`.
- [ ] **Step 3:** In plugin settings set the default role for new SSO users to **Author** (Review Focus 5). Super Admin promotes people to Editor by hand.
- [ ] **Step 4:** Write `cms/docs/sso.md`: Keycloak client `igenco-cms` (confidential, standard flow, redirect URIs for `http://localhost:1337/*` and `https://admin.igenco.co.th/*`), where to put the secret, how to promote a user, break-glass Super Admin procedure.
- [ ] **Step 5:** Manual verification (needs realm + client from IT): log in via SSO with a fresh Keycloak user → lands as Author, "Publish" button disabled on a post. If realm is not yet available, mark this step blocked in the task report and continue — the plugin config is env-driven.
- [ ] **Step 6:** Commit: `feat(cms): admin roles and OIDC SSO via sso.igenco.dev`.

### Task 4: Preview + publish webhook wiring (CMS side)

**Files:**
- Modify: `cms/config/admin.ts`, `cms/.env.example`

**Interfaces:**
- Consumes (from Plan 2): web endpoint `GET ${WEB_URL}/api/preview?secret=${PREVIEW_SECRET}&type=<product|post|page|home>&slug=<slug>` and `POST ${WEB_URL}/api/_revalidate` with header `x-revalidate-secret: ${REVALIDATE_SECRET}`.
- Produces: env names `WEB_URL`, `PREVIEW_SECRET`, `REVALIDATE_SECRET` (cms side).

- [ ] **Step 1:** In `config/admin.ts` enable `preview` with `allowedOrigins: [env('WEB_URL')]` and a `handler(uid, { documentId, locale, status })` that loads the document's `slug` and returns the preview URL above; return `null` for `client`/`site-setting` (no own page). Verify field names against Strapi 5 preview docs via `ctx7` before writing.
- [ ] **Step 2:** Document in `cms/docs/sso.md` (rename section "การตั้งค่าระบบ") how to create the webhook in Settings → Webhooks: URL `${WEB_URL}/api/_revalidate`, header `x-revalidate-secret`, events `entry.create/update/delete/publish/unpublish`, `media.update/delete`.
- [ ] **Step 3:** Verify: open a draft product in Content Manager → "Open preview" button visible (the web endpoint will 404 until Plan 2 — expected).
- [ ] **Step 4:** Commit: `feat(cms): preview handler and revalidate webhook docs`.

### Task 5: Migration script — extract and transform (pure, tested)

**Files:**
- Create: `scripts/migrate-wp/transform.mjs`, `scripts/migrate-wp/mapping.mjs`, `scripts/migrate-wp/transform.test.mjs`, `scripts/migrate-wp/fixtures/` (saved JSON/HTML samples: one post, one product, customer-2 HTML excerpt)
- Modify: root `package.json` (devDeps `vitest`, `sanitize-html`, `cheerio`; script `"test": "vitest run"`)

**Interfaces — Produces:**
- `cleanWpHtml(html: string): { html: string, imageUrls: string[] }`
- `toPost(wp: WpPost): PostInput` → `{ title, slug, publishedDate, excerpt, body, legacyPath, coverSourceUrl }`
- `toProduct(wp: WpProduct, categorySlug: string): ProductInput` → `{ name, altName, slug, tagline, summary, body, legacyPath, coverSourceUrl, award }`
- `parseCustomers(html: string): Array<{ group: string, clients: string[] }>`
- `mapping.mjs`: `PRODUCT_META` keyed by WP slug → `{ name, altName?, category, tagline, order, award? }`; `POST_SLUGS` keyed by WP id → ASCII slug; `PAGE_MAP` WP slug → `{ slug, title }`; `EXCLUDED_PAGES`.

Fixed data (spec + igenco.dev, put in `mapping.mjs`):
- Categories: `enterprise-software` "Enterprise Software" (1) · `service-development` "Service Development" (2) · `e-commerce` "E-Commerce" (3)
- Products (WP slug → name / altName / category): `i-smartsoft` i-SMARTSOFT / – / enterprise · `i-smartflow` i-SMARTFLOW · `i-regist` Regist.ai / i-Regist · `i-huris` HR.ai / i-Huris (award "The Winner · OIIO2019") · `i-finsoft-erp` i-FINSOFT – ERP · `i-education` i-EDUCATION · `igenco-bsc` iGenco BSC · `software-ondemand` Software OnDemand / service · `outsource-service` OutSource Service / service · `ipos` iPOS / e-commerce · `i-realestate` i-RealEstate / e-commerce · `imme-application` iMme Application / e-commerce. Product slug on new site = WP slug (keeps URLs simple).
- iGenQ has no WP page: seed it in Task 6 as a product with `summary` "โปรแกรมระบบจัดการคิวอัจฉริยะ ช่วยจัดการคิวผ่านเว็บไซต์", category enterprise, `body` empty — Editor fills it later.
- Pages: `history`→`about-history` "ประวัติความเป็นมา" · `profile`→`about-policy` "นโยบายบริษัท" · `value-and-corporate-culture`→`about-values` · `organization`→`about-organization` · `apply`→`careers` "ร่วมงานกับเรา" · `privacy-policy-2`→`privacy`. `EXCLUDED_PAGES`: `cri_demo, home2, business-startup-homepage, pricing, home, blog, news, about-us, contact-us, customer-2`.
- Post slugs: ASCII kebab from English meaning, e.g. "การเฉลิมฉลอง ครบรอบ 16 ปี" → `16th-anniversary`; fill all 6 by hand in `POST_SLUGS`.

- [ ] **Step 1: Failing tests** in `transform.test.mjs`:
```js
test('cleanWpHtml strips shortcodes, styles, classes, scripts, empty p', () => {
  const { html } = cleanWpHtml('<p class="x" style="color:red">[vc_row]ข้อความ[/vc_row]</p><p> </p><script>x()</script>')
  expect(html).toBe('<p>ข้อความ</p>')
})
test('cleanWpHtml collects igenco.dev upload image urls', () => {
  const { imageUrls } = cleanWpHtml('<img src="https://igenco.dev/wp-content/uploads/2022/12/a.png" class="y">')
  expect(imageUrls).toEqual(['https://igenco.dev/wp-content/uploads/2022/12/a.png'])
})
test('toPost decodes legacy Thai path and uses mapped ascii slug', () => {
  const p = toPost(fixturePost) // fixture: slug '%e0%b8%81%e0%b8%b2%e0%b8%a3…', id mapped to '16th-anniversary'
  expect(p.slug).toBe('16th-anniversary')
  expect(p.legacyPath).toBe('/การเฉลิมฉลอง-ครบรอบ-16-ปี/')
  expect(p.publishedDate).toBe('2026-05-28')
})
test('toProduct takes name/altName from mapping, not WP title', () => {
  const p = toProduct(fixtureHuris, 'enterprise-software')
  expect([p.name, p.altName, p.slug, p.legacyPath]).toEqual(['HR.ai', 'i-Huris', 'i-huris', '/product/i-huris/'])
})
test('parseCustomers groups clients under product headings', () => {
  const groups = parseCustomers(customer2Html)
  expect(groups[0].group).toMatch(/ERP/)
  expect(groups[0].clients).toContain('การท่องเที่ยวแห่งประเทศไทย')
})
```
- [ ] **Step 2:** Run `npx vitest run scripts/migrate-wp` → FAIL (modules missing).
- [ ] **Step 3:** Implement with `sanitize-html` (allowed tags: p, h2–h4, ul, ol, li, a[href], strong, em, blockquote, table/thead/tbody/tr/th/td, img[src,alt], figure, figcaption, br; strip `\[\/?[a-z_]+[^\]]*\]` shortcodes; demote `h1` → `h2`) and `cheerio` for `parseCustomers`.
- [ ] **Step 4:** Run tests → PASS.
- [ ] **Step 5:** Commit: `feat(migrate): WordPress content transforms with tests`.

### Task 6: Migration script — load into Strapi (idempotent)

**Files:**
- Create: `scripts/migrate-wp/index.mjs`, `scripts/migrate-wp/strapi.mjs`, `scripts/migrate-wp/strapi.test.mjs`
- Modify: root `package.json` script `"migrate:wp": "node scripts/migrate-wp/index.mjs"`

**Interfaces:**
- Consumes: Task 5 functions; env `CMS_URL`, `CMS_ADMIN_TOKEN` (full-access API token created for the migration, deleted after), `WP_URL=https://igenco.dev`.
- Produces: `upsertBySlug(collection: string, data: object): Promise<{ documentId: string, created: boolean }>`, `uploadFromUrl(url: string, alt?: string): Promise<{ id: number, url: string } | null>` (dedupe by source URL stored in file `caption` = source URL; returns `null` on source 404).

- [ ] **Step 1: Failing tests** (`strapi.test.mjs`, mock `fetch` with `vi.fn`):
  - `upsertBySlug` does GET `?filters[slug][$eq]=x&status=draft` → when found, PUT `/api/<c>/<documentId>` and returns `created:false`; when not found, POST and returns `created:true`.
  - `uploadFromUrl` returns cached file when a file with `caption === url` exists (no POST to `/api/upload`); returns `null` when source responds 404.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5:** Implement `index.mjs` orchestration in this order: categories → clients (from `parseCustomers` + home-page logo list; logos uploaded; `showOnHome=true` for the 12 home logos; `sector` best-effort by name keywords: มหาวิทยาลัย→education, สมาคม→association, สถาบัน/การท่องเที่ยว/สำนักงาน→government, else private) → products (+ cover, body images rewritten to uploaded URLs, `clients` relation from the customer groups) → iGenQ seed → posts (`/wp-json/wp/v2/posts`, featured media → `cover`) → pages → `site-setting` (values from spec / igenco.dev contact page: phones 02-523-3559 ชั้น 2, 02-523-3560 ชั้น 3; email sales@igenco.co.th; address "89/35 อาคารจูเคี่ยวเล้ง ชั้น 3 ถนนวิภาวดีรังสิต แขวงสนามบิน เขตดอนเมือง กรุงเทพมหานคร 10210"; taxId 0115553003741) → `home` (hero copy from the approved prototype: eyebrow "IGENCO Co., Ltd. · ตั้งแต่ 2553", title "ซอฟต์แวร์องค์กร", accent "ที่หน่วยงานไทยไว้วางใจ", 4 services IT Consultant / Software Development / IT Infrastructure / Business Application). Publish everything except iGenQ (left as draft for the Editor).
- [ ] **Step 6:** Run `npm run migrate:wp` twice. Expected 2nd run log: `created: 0` for every collection, no new media files.
- [ ] **Step 7:** Spot-check in admin: HR.ai shows altName i-Huris, award, body without shortcodes, images load from `/uploads/`; 6 posts with covers; no "Lorem", "John Doe", "Courbevoie", "2.6x", "287+" anywhere: `curl … /api/products?populate=* | grep -ciE 'lorem|john doe|courbevoie|2\.6x|287\+'` → `0` (repeat for posts, pages).
- [ ] **Step 8:** Delete the migration API token. Commit: `feat(migrate): load igenco.dev content into Strapi (idempotent)`.
