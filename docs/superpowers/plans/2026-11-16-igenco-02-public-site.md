# IGENCO Site — Plan 2/3: Public site on Nuxt SSR + SEO

> **Execution scope (devmix 2026-11-16):** อ่าน `2026-11-16-igenco-00-execution-scope.md` ก่อน — รอบ prototype ทำเฉพาะบาง task

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** igen-web becomes the IGENCO corporate site: server-rendered pages fed by Strapi, IGEN Platform AI moved under `/igen-platform-ai`, full SEO, 301s from igenco.dev and old igen-web URLs, draft preview and instant revalidation.

**Architecture:** Nuxt 4 switches from `nuxt generate` to SSR (`nuxt build`). Pages call internal `/api/content/**` handlers; those handlers are the **only** code that talks to Strapi, normalize Strapi JSON into the types in `shared/types/cms.ts`, rewrite media URLs to same-origin `/media/**`, and are cached (SWR 60 s) unless a preview cookie is present. A Strapi webhook clears that cache.

**Tech Stack:** Nuxt 4.5 · Nitro · Tailwind v4 (existing tokens) · Vitest · `sanitize-html` · Strapi REST (Plan 1)

**Spec:** `docs/superpowers/specs/2026-11-16-igenco-site-cms-design.md` (§5, §6, §7) · approved prototype: `/private/tmp/claude-501/-Users-abcprintf-DATA--serverIGENCO-AI-IGENCO-igen-web/0328d691-dc5f-4d14-8fc5-ca0390ef4148/scratchpad/prototype/index.html` (layout reference only — already copied to `docs/prototype/index.html`)

## Global Constraints

- Every rule in `CLAUDE.md` still applies to components: semantic colour tokens only, `border-control` on controls, contrast ≥4.5:1 in both themes, keyboard access, `prefers-reduced-motion`, single root node per page, `IgThemeToggle` inside `<ClientOnly>`.
- **The browser never requests the CMS host or any third-party host** (spec anti-goal 2). All images via `/media/**`.
- UI strings that are not CMS content (labels like "ดูรายละเอียด", "อ่านต่อ", nav labels, empty states) live in `app/data/*.ts`, not in components.
- IGEN Platform AI pages and its product card stay code-managed (`app/data/*.ts`), unchanged in content; CLAUDE.md rules 2/3/5 apply to them.
- Canonical origin `https://igenco.co.th` (`NUXT_PUBLIC_SITE_URL`). igenco.dev → 301 → igenco.co.th same path-mapped target in **one hop**.
- Cache: content handlers SWR `maxAge: 60`. Preview requests bypass cache and send `X-Robots-Tag: noindex`.
- Strapi down → serve stale cache; if no cache, page renders `IgErrorState` with HTTP 503 (not 500, not blank).
- Product name display: always `name`, plus `altName` as secondary label when present ("หรือ i-Huris").
- `npm run typecheck && npm run build && npm test` must pass at the end of every task.

## Review Focus

1. **Unknown slug** (`/products/xyz`, `/news/xyz`) → real 404 page with status 404, not an empty page. Test in Task 6/7.
2. **Strapi unreachable** (container stopped) → cached pages still served; cold cache → 503 + error state. Test in Task 2.
3. **Malicious/dirty body HTML** from an editor (`<script>`, `onerror=`, `javascript:` links, iframes) is stripped on render. Test in Task 2.
4. **Old URLs with Thai percent-encoding and trailing slash variants** (`/%E0%B8%81…/`, without trailing slash, upper/lower-case hex) all 301 to the same new URL. Test in Task 9.
5. **Draft leakage** — without the preview cookie, a draft never appears (lists, detail, sitemap). Test in Task 10.

---

### Task 1: SSR runtime, test harness, CMS client, media proxy

**Files:**
- Modify: `nuxt.config.ts` (remove `nitro.prerender`, `experimental.payloadExtraction`; add `runtimeConfig.cmsUrl`, `cmsToken`, `cmsPreviewToken`, `previewSecret`, `revalidateSecret`; keep head script, fonts, `inlineStyles`), `package.json` (`generate` no longer used; add `"test": "vitest run"`, devDeps `vitest`, `sanitize-html`, `@types/sanitize-html`)
- Create: `vitest.config.ts`, `shared/types/cms.ts`, `server/utils/cms.ts`, `server/utils/cms.test.ts`, `server/routes/media/[...path].get.ts`
- Modify: `.env.example` (add `NUXT_CMS_URL=http://cms:1337`, `NUXT_CMS_TOKEN`, `NUXT_CMS_PREVIEW_TOKEN`, `NUXT_PREVIEW_SECRET`, `NUXT_REVALIDATE_SECRET`)

**Interfaces — Produces:**
- `shared/types/cms.ts`: `Media { url: string; alt: string; width?: number; height?: number }` · `Seo { metaTitle?: string; metaDescription?: string; ogImage?: Media; canonicalUrl?: string; noindex: boolean }` · `Category { name; slug; description?; order }` · `ProductCard { name; altName?; slug; tagline?; summary?; categorySlug; cover?: Media; logo?: Media; order; featured; externalPath?: string }` · `Product extends ProductCard { body: string; features: {title; description?}[]; gallery: Media[]; clients: ClientLogo[]; award?: string; seo: Seo }` · `PostCard { title; slug; publishedDate; excerpt?; cover?: Media }` · `Post extends PostCard { body: string; seo: Seo }` · `ClientLogo { name; logo?: Media; sector?: string; showOnHome: boolean; productSlugs: string[] }` · `CmsPage { title; slug; body: string; seo: Seo }` · `SiteSettings { companyName; companyNameEn; taxId; address; phones: Link[]; emails: Link[]; socials: Link[]; logo?: Media; defaultOgImage?: Media }` · `HomeContent { heroEyebrow; heroTitle; heroTitleAccent; heroSubtitle; primaryCta: Link; secondaryCta: Link; services: {title; description?; icon?: string}[]; featuredProducts: ProductCard[] }` · `Link { label: string; url: string }`
- `server/utils/cms.ts`: `cmsFetch<T>(event: H3Event, path: string, query?: Record<string, unknown>, opts?: { preview?: boolean }): Promise<T>` (uses `status=draft` + preview token when `preview`) · `toMedia(raw): Media | undefined` (rewrites `/uploads/x.jpg` → `/media/x.jpg`) · `isPreview(event): boolean` (cookie `igen_preview` valid HMAC of `previewSecret`)
- `/media/<path>` streams `${cmsUrl}/uploads/<path>` with `cache-control: public, max-age=31536000, immutable`; only `[A-Za-z0-9._/-]` paths, no `..` → else 400.

- [ ] **Step 1: Failing tests** (`server/utils/cms.test.ts`): `toMedia({url:'/uploads/a_b.jpg',alternativeText:'x',width:10,height:5})` → `{url:'/media/a_b.jpg',alt:'x',width:10,height:5}`; `toMedia(null)` → `undefined`; `toMedia({url:'https://cms.example/uploads/a.jpg'})` → url `/media/a.jpg`; `isPreview` true for cookie signed with the secret, false for tampered value.
- [ ] **Step 2:** `npm test` → FAIL. **Step 3:** Implement. **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** `npm run build && node .output/server/index.mjs` with Plan 1 cms running; `curl -I localhost:3000/media/<a migrated file>` → `200 image/*`; `curl -I localhost:3000/media/../etc` → `400`.
- [ ] **Step 6:** Commit: `feat(web): switch to SSR, add CMS client and same-origin media proxy`.

### Task 2: Cached content API + HTML sanitizer

**Files:**
- Create: `server/utils/html.ts`, `server/utils/html.test.ts`, `server/utils/normalize.ts`, `server/utils/normalize.test.ts` (fixtures from real Strapi JSON saved under `server/utils/__fixtures__/`)
- Create handlers: `server/api/content/home.get.ts`, `settings.get.ts`, `categories.get.ts`, `products/index.get.ts` (`?category=`), `products/[slug].get.ts`, `posts/index.get.ts` (`?page=&pageSize=`, default 12), `posts/[slug].get.ts`, `pages/[slug].get.ts`, `clients.get.ts`
- Create: `server/utils/content-cache.ts`

**Interfaces:**
- Consumes: Task 1 `cmsFetch`, `toMedia`, `isPreview`, types.
- Produces: `sanitizeBody(html: string): string` · `normalizeProduct(raw): Product` (and siblings for each type) · every handler returns the `shared/types/cms.ts` type, 404 via `createError({statusCode:404})` for unknown slug, 503 when Strapi unreachable and nothing cached · `defineContentHandler(fn)` wrapper = `defineCachedEventHandler` with `maxAge: 60`, `swr: true`, `name: 'content'`, `getKey` = path+query, `shouldBypassCache: isPreview` · `clearContentCache(): Promise<number>` (removes `cache:nitro:handlers:content:*` keys, returns count).
- `products/index` merges the IGEN Platform AI card from `app/data/igen-card.ts` (Task 3) as `externalPath: '/igen-platform-ai'`, category `null` → shown in its own featured block, not inside a category.

- [ ] **Step 1: Failing tests:**
  - `sanitizeBody('<p onclick="x">a</p><script>b</script><a href="javascript:alert(1)">c</a><iframe src="//x"></iframe><img src="/uploads/p.png" onerror="y">')` → `'<p>a</p><a>c</a><img src="/media/p.png" />'` (attribute order/format per sanitize-html output — assert with `toContain`/`not.toContain` on `script`, `onclick`, `javascript:`, `iframe`, `onerror`, and that `/media/p.png` is present).
  - `normalizeProduct(fixtureHuris)` → `name 'HR.ai'`, `altName 'i-Huris'`, `categorySlug 'enterprise-software'`, `cover.url` starts with `/media/`, `seo.noindex === false`.
  - `normalizePost(fixture)` keeps `publishedDate` as `YYYY-MM-DD`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement (sanitizer allows the same tag list as Plan 1 Task 5 plus `rel/target` on links forced to `rel="noopener"`). **Step 4:** Run → PASS.
- [ ] **Step 5:** Outage check: with cms running, `curl localhost:3000/api/content/products` (warms cache); `docker stop` cms; repeat → `200` same body; restart server process (cold cache) → `503`.
- [ ] **Step 6:** Commit: `feat(web): cached content API with normalization and HTML sanitizing`.

### Task 3: Move IGEN Platform AI under `/igen-platform-ai`

**Files:**
- Move: `app/pages/index.vue` → `app/pages/igen-platform-ai/index.vue`; `app/pages/[solution].vue` → `app/pages/igen-platform-ai/[solution].vue`; `app/pages/pricing.vue` → `app/pages/igen-platform-ai/pricing.vue`
- Modify: `app/data/home.ts`, `app/data/pricing.ts`, `app/data/solutions.ts` (internal `to:` links → `/igen-platform-ai/...`; `/contact` stays), page `useSeoMeta` `ogUrl`s
- Create: `app/data/igen-card.ts` exporting `igenCard: ProductCard` (name "IGEN Platform AI", tagline = existing `site.tagline` "Private AI Platform สำหรับองค์กร", summary = existing `site.description`, `externalPath: '/igen-platform-ai'`) and `igenSubNav: NavLink[]` (Features `/igen-platform-ai#features`, Pricing, the 3 solutions)
- Create: `app/components/IgSubNav.vue` (secondary nav bar shown on all `/igen-platform-ai/**` pages via `definePageMeta({ layout: 'default' })` + slot or page-level include)

- [ ] **Step 1:** Move files and update links. **Step 2:** `npm run typecheck`.
- [ ] **Step 3:** Run dev; verify `/igen-platform-ai`, `/igen-platform-ai/government`, `/igen-platform-ai/pricing` render exactly as before (screenshot compare against `git stash` build of `/`), `/igen-platform-ai/unknown` → 404 (existing `createError` path). Client-side navigation between them shows content without reload (CLAUDE.md single-root issue).
- [ ] **Step 4:** Commit: `refactor(web): move IGEN Platform AI pages under /igen-platform-ai`.

### Task 4: Corporate shell — header mega-menu, footer, nav data

**Files:**
- Modify: `app/data/site.ts` (`site.name` → "IGENCO", `legalName`, tagline; `mainNav` per spec §7: หน้าหลัก `/` · ผลิตภัณฑ์ (mega) · ลูกค้า `/customers` · ข่าวสาร `/news` · เกี่ยวกับเรา (dropdown: `/about/history`, `/about/policy`, `/about/values`, `/about/organization`, `/careers`) · CTA ติดต่อเรา `/contact`; `footerLinks`; UI labels object `ui` with "ดูรายละเอียด", "อ่านต่อ", "ดูทั้งหมด", "ผลิตภัณฑ์อื่นในหมวดเดียวกัน", "หรือ")
- Modify: `app/components/AppHeader.vue`, `app/components/AppFooter.vue`, `app/components/IgLogo.vue` (use IGENCO logo from `site-setting.logo` via `/media`; fallback to a committed `public/igenco-logo.svg|png` downloaded once from igenco.dev and stored in repo — not hotlinked)
- Create: `app/components/IgMegaMenu.vue`, `app/composables/useSiteData.ts` (`useAsyncData` for `settings` + `categories` + products-lite, shared key so header/footer fetch once)

**Interfaces:**
- Produces: `useSiteData(): { settings: Ref<SiteSettings|null>, categories: Ref<Category[]>, productsByCategory: ComputedRef<Record<string, ProductCard[]>> }`

- [ ] **Step 1:** Implement mega menu per prototype (3 category columns + IGEN Platform AI featured panel on `bg-surface-inverse`/`text-on-inverse`). Keyboard: opens on Enter/Space/ArrowDown, Esc closes and returns focus, `aria-expanded`; also opens on hover; mobile = disclosure list in the existing mobile menu.
- [ ] **Step 2:** Footer: company info from settings (address, taxId, phones as `tel:` with digits only, emails), product categories, company links, © current year.
- [ ] **Step 3:** Verify in both themes at 375px and 1280px; Tab through header reaches every mega-menu link; Esc works.
- [ ] **Step 4:** Commit: `feat(web): corporate header with product mega-menu and CMS-driven footer`.

### Task 5: Home page

**Files:**
- Create: `app/pages/index.vue`, `app/components/corp/HomeHero.vue`, `corp/ServiceGrid.vue`, `corp/ProductTabs.vue`, `corp/IgenFeature.vue`, `corp/ClientLogos.vue`, `corp/NewsGrid.vue`, `corp/ProductCard.vue`, `corp/PostCard.vue`

**Interfaces:**
- Consumes: `/api/content/home`, `/api/content/clients`, `/api/content/posts?pageSize=3`, `useSiteData`, `igenCard`.
- Produces: `ProductCard.vue` props `{ product: ProductCard }` (links to `externalPath ?? /products/${slug}`); `PostCard.vue` props `{ post: PostCard }`; `ClientLogos.vue` props `{ clients: ClientLogo[], limit?: number }` — reused by Tasks 6–7.

Section order (prototype): hero (CMS `home`, stat cards: 16 ปี / จำนวนผลิตภัณฑ์ = computed count incl. IGEN / ISO-IEC — **no other numbers**, rule 5) → services → product tabs by category (ARIA tabs pattern, arrow keys) → IGEN feature band → client logos (`showOnHome`) → latest 3 news → CTA band (existing `IgCtaBand`).

- [ ] **Step 1:** Build; logos sit on a fixed white tile in both themes (logos are not theme-aware) with `border-line`.
- [ ] **Step 2:** Verify: `curl -s localhost:3000/ | grep -c 'HR.ai'` ≥ 1 (SSR HTML contains content); no request to any host but localhost in DevTools network; both themes contrast OK.
- [ ] **Step 3:** Commit: `feat(web): corporate home page`.

### Task 6: Products — list, category, detail

**Files:**
- Create: `app/pages/products/index.vue`, `app/pages/products/category/[slug].vue`, `app/pages/products/[slug].vue`, `app/components/corp/RichText.vue` (renders sanitized HTML with prose styles using tokens)

- [ ] **Step 1:** Detail page per prototype: breadcrumb, logo/initials badge, `name` + "หรือ {altName}" chip, tagline, summary, award chip, features grid, `RichText` body, gallery, clients using this product (`ClientLogos`), sticky CTA card → `/contact?product=<slug>`, related products (same category, max 3).
- [ ] **Step 2:** Unknown product or category slug → `throw createError({ statusCode: 404, fatal: true })` on SSR (Review Focus 1). Verify `curl -o /dev/null -w '%{http_code}' localhost:3000/products/xyz` → `404`.
- [ ] **Step 3:** Commit: `feat(web): product listing, category and detail pages`.

### Task 7: News, customers, company pages, contact

**Files:**
- Create: `app/pages/news/index.vue` (paginated `?page=`), `app/pages/news/[slug].vue`, `app/pages/customers.vue`, `app/pages/about/[slug].vue` (maps `history|policy|values|organization` → CMS page slug `about-<x>`), `app/pages/about/index.vue` (→ `navigateTo('/about/history', { redirectCode: 301 })`), `app/pages/careers.vue`, `app/pages/privacy.vue`
- Modify: `app/pages/contact.vue`, `app/data/contact.ts` (phones/emails/address now from settings; product `<select>` options from products list + IGEN; preselect from `?product=`); `server/api/contact.post.ts` accept optional `product` field (validate against known slugs)

- [ ] **Step 1:** Customers page: logo wall + clients grouped by product (from `clients[].productSlugs`), group heading = product name.
- [ ] **Step 2:** `/news/xyz`, `/about/xyz` → 404 (verify with curl as in Task 6).
- [ ] **Step 3:** Contact: keep existing 404/405 → `mailto:` fallback logic untouched; submit with product → webhook payload includes product name.
- [ ] **Step 4:** Commit: `feat(web): news, customers, company pages and contact`.

### Task 8: SEO — meta, JSON-LD, sitemap, robots

**Files:**
- Create: `app/composables/usePageSeo.ts`, `server/utils/seo.ts`, `server/utils/seo.test.ts`
- Modify: `server/routes/sitemap.xml.ts`, `server/routes/robots.txt.ts`, `app/app.vue` (global `Organization` JSON-LD from settings), every page from Tasks 5–7 (call `usePageSeo`)

**Interfaces:**
- Produces: `buildSeo(input: { title: string; description?: string; path: string; seo?: Seo; image?: Media; type?: 'website'|'article' }, siteUrl: string): { title; description; canonical; ogImage; robots }` (pure) · `usePageSeo(input)` applies it with `useSeoMeta` + `<link rel=canonical>` · JSON-LD builders `orgLd(settings)`, `productLd(product)` (`@type: SoftwareApplication`, `applicationCategory: 'BusinessApplication'`, `operatingSystem: 'Web'`, **no offers/ratings**), `articleLd(post)` (`NewsArticle`), `breadcrumbLd(items)`.

- [ ] **Step 1: Failing tests:** `buildSeo` uses `seo.metaTitle` when set else `"${title} | IGENCO"`; description falls back to provided description truncated to 160 chars on a word boundary; canonical = `https://igenco.co.th` + path without trailing slash (root stays `/`), or `seo.canonicalUrl` when set; `seo.noindex` → `robots: 'noindex, follow'`; ogImage falls back to `settings.defaultOgImage` then `/og-image.png`, always absolute.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5:** Sitemap: static routes + `/igen-platform-ai/**` (3 solutions + pricing) + all published products, categories, posts, CMS pages (skip `noindex`), `lastmod` = `updatedAt`. Robots: allow all, `Sitemap: https://igenco.co.th/sitemap.xml`; disallow `/api/`.
- [ ] **Step 6:** Verify: Lighthouse SEO on `/`, `/products/i-huris`, `/news/<slug>` ≥ 95; `curl localhost:3000/sitemap.xml | grep -c '<url>'` ≥ 30; JSON-LD validates (paste into validator.schema.org manually).
- [ ] **Step 7:** Commit: `feat(web): per-page SEO, JSON-LD, dynamic sitemap and robots`.

### Task 9: Redirects (igenco.dev host, WordPress paths, old igen-web paths)

**Files:**
- Create: `server/utils/redirects.ts`, `server/utils/redirects.test.ts`, `server/middleware/00.redirects.ts`, `server/api/content/legacy-paths.get.ts` (cached map `legacyPath → new path` from posts/products/pages)

**Interfaces:**
- Produces: `resolveRedirect(host: string, path: string, legacy: Record<string,string>): string | null` (returns absolute URL when host changes, else path) · middleware returns `sendRedirect(event, target, 301)`.

Static map (spec §7): `/product` & `/product/` → `/products` · `/product/<s>/` → `/products/<s>` · `/product-category/<c>/` → `/products/category/<c>` · `/customer-2/` → `/customers` · `/contact-us/` → `/contact` · `/history/` → `/about/history` · `/profile/` → `/about/policy` · `/value-and-corporate-culture/` → `/about/values` · `/organization/` → `/about/organization` · `/apply/` → `/careers` · `/news/` & `/blog/` → `/news` · `/privacy-policy-2/` → `/privacy` · `/government|/state-enterprise|/enterprise|/pricing` → `/igen-platform-ai/<same>`. Hosts `igenco.dev`, `www.igenco.dev`, `www.igenco.co.th` → `https://igenco.co.th`; `igen.igenco.co.th` → `https://igenco.co.th/igen-platform-ai` + mapped path (`/` → `/igen-platform-ai`, `/government` → `/igen-platform-ai/government`, `/contact` → `/contact`).

- [ ] **Step 1: Failing tests:**
  - `resolveRedirect('igenco.dev','/product/i-huris/',{})` → `'https://igenco.co.th/products/i-huris'` (one hop)
  - `resolveRedirect('igenco.co.th','/product/i-huris',{})` → `'/products/i-huris'` (no trailing slash variant)
  - `resolveRedirect('igenco.co.th','/%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B9%80%E0%B8%89%E0%B8%A5%E0%B8%B4%E0%B8%A1%E0%B8%89%E0%B8%A5%E0%B8%AD%E0%B8%87-%E0%B8%84%E0%B8%A3%E0%B8%9A%E0%B8%A3%E0%B8%AD%E0%B8%9A-16-%E0%B8%9B%E0%B8%B5/',{'/การเฉลิมฉลอง-ครบรอบ-16-ปี/':'/news/16th-anniversary'})` → `'/news/16th-anniversary'`; same with lower-case hex and without trailing slash → same result
  - `resolveRedirect('igenco.co.th','/products/i-huris',{})` → `null`
  - `resolveRedirect('igen.igenco.co.th','/',{})` → `'https://igenco.co.th/igen-platform-ai'`
  - `resolveRedirect('igenco.co.th','/government',{})` → `'/igen-platform-ai/government'`
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement (decode with `decodeURIComponent`, normalize trailing slash before lookup; never redirect `/api/**`, `/media/**`, `/_nuxt/**`). **Step 4:** Run → PASS.
- [ ] **Step 5:** `curl -sI -H 'Host: igenco.dev' localhost:3000/customer-2/` → `301` `location: https://igenco.co.th/customers`.
- [ ] **Step 6:** Commit: `feat(web): 301 redirects from igenco.dev, WordPress paths and old igen-web routes`.

### Task 10: Draft preview + revalidate webhook

**Files:**
- Create: `server/api/preview.get.ts`, `server/api/preview-exit.get.ts`, `server/api/_revalidate.post.ts`, `server/utils/preview.test.ts`, `app/components/IgPreviewBar.vue` (shown when `useCookie('igen_preview_ui')` set; "โหมดตัวอย่าง — ออก" → `/api/preview-exit`)
- Modify: `app/layouts/default.vue` (render `IgPreviewBar`)

**Interfaces:**
- Consumes: Plan 1 Task 4 URL contract (`?secret&type&slug`), header `x-revalidate-secret`; Task 1 `isPreview`; Task 2 `clearContentCache`.
- Produces: `/api/preview` validates `secret` (timing-safe), sets httpOnly `igen_preview` (signed, `SameSite=Lax`, `Secure` in prod, 30 min) + non-httpOnly `igen_preview_ui=1`, redirects 302 to `product→/products/<slug>`, `post→/news/<slug>`, `page→` path from about/careers/privacy map, `home→/`; wrong secret → 401. Preview responses carry `X-Robots-Tag: noindex` and `cache-control: private, no-store`. `/api/_revalidate` wrong/missing secret → 401; ok → `{ cleared: <n> }`.

- [ ] **Step 1: Failing tests:** `previewTarget('post','16th-anniversary')` → `/news/16th-anniversary`; `previewTarget('page','about-history')` → `/about/history`; `previewTarget('client','x')` → `null`; `verifySecret('a','b')` false, `('s','s')` true.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5:** Draft leak check (Review Focus 5): create a draft post in Strapi → `curl localhost:3000/news` and `/sitemap.xml` don't contain its title/slug; open preview from Strapi → page shows with preview bar; exit → 404 again.
- [ ] **Step 6:** Revalidate check: edit HR.ai tagline + publish → within 5 s `curl localhost:3000/products/i-huris` shows new tagline (webhook configured per Plan 1 Task 4).
- [ ] **Step 7:** Commit: `feat(web): draft preview mode and webhook cache revalidation`.
