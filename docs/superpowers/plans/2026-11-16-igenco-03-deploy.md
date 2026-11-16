# IGENCO Site — Plan 3/3: Production deploy on Apache/Virtualmin, CSP, backup, docs

> **Execution scope (devmix 2026-11-16):** อ่าน `2026-11-16-igenco-00-execution-scope.md` ก่อน — รอบ prototype ทำเฉพาะบาง task

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** One `docker compose up -d --build` on the Virtualmin host runs web + cms + postgres; Apache serves igenco.co.th, 301s igenco.dev and igen.igenco.co.th, exposes admin.igenco.co.th; nightly backups exist and restore is documented; project docs describe the new architecture.

**Architecture:** Docker Compose on the single Virtualmin host. `web` (Nuxt SSR, Dockerfile target `ssr`) on `127.0.0.1:8200`, `cms` (Strapi) on `127.0.0.1:8201`, `postgres` unpublished, Strapi uploads in a named volume. Apache terminates TLS and reverse-proxies. CSP is set per request by Nitro with a nonce.

**Tech Stack:** Docker Compose · Apache 2.4 (mod_proxy, mod_headers, mod_rewrite) · Let's Encrypt via Virtualmin · Postgres 16-alpine · bash + cron

**Spec:** `docs/superpowers/specs/2026-11-16-igenco-site-cms-design.md` (§5, §9, §10 phase 4, §12)

## Global Constraints

- Host ports: web **8200**, cms **8201**, both bound `127.0.0.1`; postgres not published (`../PORTS.md` rules 4 & 6). Update `../PORTS.md` igen-web section (service names, container ports 3000/1337, remove "static" wording).
- Containers: non-root, `no-new-privileges`, `cap_drop: ALL`, healthchecks, json-file log rotation 10m×3 (same as current compose).
- No secrets in git. `.env.production.example` lists every var with placeholders.
- K8S manifests (`deploy/k8s/`) out of scope — leave files, add a header comment "ล้าสมัย: ยังเป็น static nginx — ยังไม่รองรับ CMS (ดู spec §12)".
- Rate limit on `/api/contact` stays in-memory (single `web` replica) — keep the CLAUDE.md warning.

## Review Focus

1. **Container restart / host reboot** — all three services come back (`restart: unless-stopped`), web waits for cms health, uploads and DB survive (`docker compose down && up`). Test in Task 1.
2. **CSP blocks Nuxt hydration** — any inline script without nonce breaks interactivity silently. Test: no CSP violations in console on home, product, contact, preview. Task 2.
3. **Restore actually works** — a backup restored into a fresh stack shows the same products/posts/images. Test in Task 3.
4. **HTTP→HTTPS + host redirects** stay one hop (no chain igenco.dev → https igenco.dev → igenco.co.th). Test in Task 4.
5. **Admin login over HTTPS behind proxy** — Strapi must know it is behind TLS (`url`, `proxy: true`) or SSO callback / secure cookies fail. Test in Task 4.

---

### Task 1: Production compose + images

**Files:**
- Modify: `Dockerfile` (make `ssr` the default final stage: build with `npm run build`, runtime `node .output/server/index.mjs`, port 3000, healthcheck `wget -qO- http://127.0.0.1:3000/healthz`; delete nginx `runtime` stage and `deploy/nginx/`)
- Create: `server/routes/healthz.get.ts` (returns `ok`, no CMS call), `cms/Dockerfile` (multi-stage `node:22-alpine`, `npm ci && npm run build`, run `npm run start` as uid 10001, port 1337, healthcheck `/_health`), `cms/.dockerignore`
- Modify: `docker-compose.yml` → services `web`, `cms`, `postgres`; volumes `pg-data`, `cms-uploads` (mounted at `/app/public/uploads`); `web.depends_on.cms.condition: service_healthy`; `cms.depends_on.postgres.condition: service_healthy`; env from `.env` (`env_file`)
- Create: `.env.production.example` (web: `NUXT_PUBLIC_SITE_URL=https://igenco.co.th`, `NUXT_CMS_URL=http://cms:1337`, tokens/secrets; cms: `PUBLIC_URL=https://admin.igenco.co.th`, `WEB_URL=https://igenco.co.th`, DB vars, Strapi keys, `SSO_*`; postgres: `POSTGRES_DB=igen_web`, `POSTGRES_USER`, `POSTGRES_PASSWORD`)
- Modify: `cms/config/server.ts` (`url: env('PUBLIC_URL')`, `proxy: true`)

- [ ] **Step 1:** Write files. **Step 2:** `docker compose build` → both images build.
- [ ] **Step 3:** Fresh stack: `docker compose up -d` → `docker compose ps` all `healthy` within 2 min; `curl -s 127.0.0.1:8200/healthz` → `ok`; `curl -sI 127.0.0.1:8201/admin` → `200`.
- [ ] **Step 4:** Load data: restore a dump from the dev DB + copy dev uploads into the volume (this same procedure is the restore in Task 3 — write it once as `scripts/restore.sh`, see Task 3); `curl -s 127.0.0.1:8200/products/i-huris | grep -c 'HR.ai'` ≥ 1.
- [ ] **Step 5:** Review Focus 1: `docker compose down && docker compose up -d` → same curl still passes, images under `/media/` still 200.
- [ ] **Step 6:** Commit (with `../PORTS.md`): `feat(deploy): compose stack web + cms + postgres for Virtualmin host`.

### Task 2: CSP via Nitro nonce + security headers

**Files:**
- Create: `server/plugins/csp.ts`, `server/utils/csp.ts`, `server/utils/csp.test.ts`
- Delete: `scripts/gen-csp.mjs`, `deploy/apache/csp.conf`; remove the `node scripts/gen-csp.mjs` part of `package.json` scripts

**Interfaces:**
- Produces: `buildCsp(nonce: string, opts: { preview: boolean }): string` · Nitro `render:html` hook adds `nonce="<n>"` to every `<script` tag in `html.head`/`html.bodyAppend`/`html.bodyPrepend` and `render:response` sets `Content-Security-Policy`.

Policy: `default-src 'self'; script-src 'self' 'nonce-<n>'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'` — when `preview`, `frame-ancestors https://admin.igenco.co.th` (Strapi preview iframe).

- [ ] **Step 1: Failing tests:** `buildCsp('abc',{preview:false})` contains `'nonce-abc'` and `frame-ancestors 'none'` and no `unsafe-eval`; `buildCsp('abc',{preview:true})` contains `frame-ancestors https://admin.igenco.co.th`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement (nonce = 16 random bytes base64 per request). **Step 4:** Run → PASS.
- [ ] **Step 5:** Review Focus 2: in Chrome open `/`, `/products/i-huris`, `/contact`, a preview URL; console shows **0** CSP violations; theme toggle, mega menu, product tabs, contact form all work; dark-mode first paint has no flash (inline theme script still runs — it gets the nonce).
- [ ] **Step 6:** Commit: `feat(web): per-request CSP nonce, drop static hash generator`.

### Task 3: Backup + restore

**Files:**
- Create: `scripts/backup.sh`, `scripts/restore.sh`, `deploy/cron/igenco-backup` (cron line example)

**Interfaces:**
- `scripts/backup.sh [dest_dir=/var/backups/igenco-web]` → writes `igen_web-YYYYmmdd-HHMM.sql.gz` (`docker compose exec -T postgres pg_dump -U $POSTGRES_USER igen_web | gzip`) and `uploads-YYYYmmdd-HHMM.tar.gz` (tar of the `cms-uploads` volume via a throwaway `alpine` container); deletes files older than 14 days; exits non-zero on any failure (`set -euo pipefail`).
- `scripts/restore.sh <sql.gz> <uploads.tar.gz>` → stops `cms`, drops/recreates db, loads dump, replaces volume contents, starts `cms`, clears web cache via `POST /api/_revalidate`. Refuses to run without typing the db name to confirm.

- [ ] **Step 1:** Write scripts (`shellcheck` clean).
- [ ] **Step 2:** Review Focus 3: run backup → `docker compose down -v` on a **scratch copy of the stack** (`COMPOSE_PROJECT_NAME=igenco-restore-test`, never the live one) → restore → HR.ai page and its images load.
- [ ] **Step 3:** Cron example: `15 2 * * * cd /opt/igen-web && ./scripts/backup.sh >> /var/log/igenco-backup.log 2>&1` (install via Virtualmin Scheduled Cron Jobs — documented in README, not automated).
- [ ] **Step 4:** Commit: `feat(ops): nightly backup and verified restore scripts`.

### Task 4: Apache vhosts (igenco.co.th, igenco.dev, igen.igenco.co.th, admin)

**Files:**
- Replace: `deploy/apache/igen-web.conf` → `deploy/apache/igenco-web.conf` containing:
  - `igenco.co.th` + `www.igenco.co.th` :80 → 301 `https://igenco.co.th$1` (keep ACME alias)
  - `igenco.co.th` :443 → existing header/proxy block, `ProxyPass / http://127.0.0.1:8200/`; `www` :443 → 301 `https://igenco.co.th$1`
  - `igenco.dev`, `www.igenco.dev` :80 **and** :443 → **proxy to 8200** (not Apache-redirect) so Nitro's path map produces a single 301 to the final URL (Review Focus 4); needs its own cert
  - `igen.igenco.co.th` :80/:443 → proxy to 8200 likewise (Nitro maps to `/igen-platform-ai/...`)
  - `admin.igenco.co.th` :80 → https; :443 → `ProxyPass / http://127.0.0.1:8201/`, `RequestHeader set X-Forwarded-Proto https`, `LimitRequestBody 262144000` (uploads up to 250 MB, matches Strapi `sizeLimit`), same security headers minus CSP (Strapi admin manages its own)
- Modify: `README.md` deploy section (Virtualmin steps: DNS A records for the 4 hosts, Let's Encrypt certs per host in Virtualmin, enable modules, `apachectl configtest`, reload)

- [ ] **Step 1:** Write config. **Step 2:** On the host: `apachectl configtest` → `Syntax OK`.
- [ ] **Step 3:** Verify after DNS + certs (each one `curl -sI`, expect exactly one 301 then 200):
  - `http://igenco.dev/product/i-huris/` → `301 https://igenco.co.th/products/i-huris` (igenco.dev :80 proxies to 8200 too, so no intermediate https hop)
  - `https://igenco.dev/customer-2/` → `301 https://igenco.co.th/customers`
  - `https://igen.igenco.co.th/government` → `301 https://igenco.co.th/igen-platform-ai/government`
  - `http://igenco.co.th/` → `301 https://igenco.co.th/`; `https://igenco.co.th/` → `200`
- [ ] **Step 4:** Review Focus 5: `https://admin.igenco.co.th/admin` → login page; SSO login round-trip returns to admin logged in (requires Keycloak client redirect URI `https://admin.igenco.co.th/*` from `cms/docs/sso.md`). Configure the Strapi webhook (Plan 1 Task 4) with `WEB_URL=https://igenco.co.th` → edit+publish a product → live within 5 s.
- [ ] **Step 5:** Commit: `feat(deploy): Apache vhosts for igenco.co.th, legacy hosts and admin`.

### Task 5: Project docs and release

**Files:**
- Rewrite: `CLAUDE.md` — repo is now "เว็บบริษัท IGENCO + หลังบ้าน Strapi"; remove "ไม่ใช่แอปพลิเคชัน ไม่มี auth ไม่มี DB"; replace rule 1 with "copy ที่ไม่ใช่เนื้อหา CMS อยู่ใน `app/data/*.ts`; เนื้อหาสินค้า/ข่าว/ลูกค้า/หน้าบริษัทอยู่ใน Strapi — ห้าม hardcode"; keep rules 2–9 (rule 4 add: "เบราว์เซอร์ห้ามเรียก CMS ตรง รูปผ่าน `/media/**` เท่านั้น"); new "ก่อน commit": `npm test && npm run typecheck && npm run build`; new "เพิ่มหน้าใหม่" checklist (page · sitemap · nav in `site.ts` · redirect if replacing an old URL); new "สิ่งที่พังบ่อย": preview cookie & cache, webhook secret mismatch, Strapi `proxy:true`; theme section unchanged; remove prerender/`failOnError`/`gen-csp` notes.
- Modify: `README.md` (local dev: `docker compose -f docker-compose.dev.yml up -d postgres` → `cd cms && npm run develop` → `npm run dev`; migration; tests; deploy pointer), `CHANGELOG.md` (v0.3.0 entry), `package.json` version `0.3.0`, `../igen-docs/WEB-DESIGN-SPEC.md` (new IA §7 and note that IGEN pages moved), `deploy/k8s/base/*` header comment
- [ ] **Step 1:** Write docs. **Step 2:** Final gate: `npm test && npm run typecheck && npm run build` → all pass; `docker compose up -d --build` → healthy.
- [ ] **Step 3:** Commit: `docs: CLAUDE.md, README and changelog for IGENCO site + CMS (v0.3.0)`; tag `v0.3.0` only after devmix confirms go-live.
