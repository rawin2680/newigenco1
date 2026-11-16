# igen-web — เว็บโปรโมต IGEN Platform AI

เว็บไซต์แนะนำ IGEN Platform AI สำหรับหน่วยงานราชการ/รัฐวิสาหกิจไทย

> **โครงเว็บลอกจาก `hectosphere.hectocornlabs.com`** ตามที่ devmix สั่ง — เหมือนทั้ง IA, ลำดับ section,
> เลย์เอาต์ และระบบสี ส่วนที่**ไม่ได้**ลอกคือไฟล์ asset, copy คำต่อคำ, ฟอนต์ dbHeaven และตัวเลขที่เขาอ้าง
> (รายละเอียดขอบเขต + เหตุผล อยู่ใน `../igen-docs/WEB-DESIGN-SPEC.md` §1)

- **Stack:** Nuxt 4 (Vue 3 SSR) · TypeScript · Tailwind CSS v4 · prerender เป็น static
- **ธีม:** light (ตามต้นแบบ) + dark · default ตาม `prefers-color-scheme` · สลับเองได้จาก header
- **Design/Content spec:** [`../igen-docs/WEB-DESIGN-SPEC.md`](../igen-docs/WEB-DESIGN-SPEC.md)
- **Brand architecture:** [`../igen-docs/IGEN-Platform.md`](../igen-docs/IGEN-Platform.md)
- **Host port:** `8200` (จองในบล็อก 8200–8299 ตาม [`../PORTS.md`](../PORTS.md))

---

## เริ่มต้น

> **นักพัฒนาอ่าน [`DEVELOPMENT.md`](DEVELOPMENT.md) ก่อน** — วิธีติดตั้ง/รัน postgres → cms (Strapi) → web, โครงสร้างโค้ด, test และงานที่เหลือ
> ⚠️ branch `feat/igenco-corporate-cms` เปลี่ยนเว็บเป็น SSR + CMS แล้ว — ส่วน Deploy / เพิ่มหน้าใหม่ / `npm run generate` ด้านล่างเป็นของเวอร์ชัน static เดิม (จะเขียนใหม่ใน Plan 3)

| คำสั่ง | ทำอะไร |
|--------|--------|
| `npm run dev` | dev server พร้อม HMR (ต้องรัน Strapi ด้วย — ดู DEVELOPMENT.md) |
| `npm run build` | build โหมด SSR/Node → `node .output/server/index.mjs` |
| `npm test` | Vitest (server utils + migration script) |
| `npm run typecheck` | ตรวจ type ทั้งโปรเจกต์ |
| `npm run migrate:wp` | ย้ายข้อมูลจาก igenco.dev เข้า Strapi (ครั้งเดียว) |
| `python3 scripts/make-og-image.py` | สร้าง `public/og-image.png` ใหม่เมื่อ copy หลักเปลี่ยน |

---

## รันฐานข้อมูล dev

Postgres สำหรับ CMS (Strapi ใน `cms/`) — bind `127.0.0.1:5437` เท่านั้น

```bash
docker compose -f docker-compose.dev.yml up -d postgres   # เริ่ม (รอจน healthy)
docker compose -f docker-compose.dev.yml ps               # เช็คสถานะ
```

รีเซ็ตฐานข้อมูล: `docker compose -f docker-compose.dev.yml down -v`
⚠️ คำสั่งนี้**ลบข้อมูลทั้งหมด**ใน volume `igen-web-pg-dev` กู้คืนไม่ได้

---

## ย้ายข้อมูลจาก igenco.dev (`npm run migrate:wp`)

สคริปต์ครั้งเดียวที่โหลดสินค้า/ข่าว/หน้าบริษัท/ลูกค้าจาก WordPress เดิมเข้า Strapi (idempotent — รันซ้ำได้ ไม่สร้างข้อมูลซ้ำ ไม่อัปโหลดรูปซ้ำ)

1. รัน postgres + Strapi (`cd cms && npm run develop`)
2. สร้าง API token แบบ **Full access** ใน Strapi admin → Settings → API Tokens (ชื่อ `migration`)
3. ใส่ใน `.env` ที่ root (ไฟล์นี้ gitignored): `CMS_URL`, `CMS_ADMIN_TOKEN`, `WP_URL` (ดู `.env.example`)
4. `npm run migrate:wp` — ท้ายสคริปต์จะพิมพ์ `SUMMARY` (created/updated ต่อ collection + จำนวนรูป)
5. **ลบ token ทิ้งทันทีหลังรันเสร็จ** แล้วเอาค่าออกจาก `.env` — ถ้าจะรันซ้ำต้องสร้าง token full-access ใหม่

หมายเหตุ: ทุก entry ถูก publish ยกเว้น `iGenQ` ที่เป็น draft (ให้ Editor เติมเนื้อหาก่อนเผยแพร่) · รันซ้ำจะเขียนทับค่าที่ Editor แก้ในฟิลด์ที่สคริปต์ดูแล (ชื่อ, tagline, body ฯลฯ) จึงควรรันก่อนที่ Editor เริ่มแก้เท่านั้น (ยกเว้น `iGenQ` ที่สร้างครั้งเดียว ไม่ถูกเขียนทับ) · การกันรูปซ้ำอาศัย `caption` ของไฟล์ใน media library ต้องเท่ากับ URL ต้นทางเสมอ อย่าแก้ · รูปใน body ที่โหลดไม่สำเร็จหรืออยู่นอก `/uploads/` จะถูกตัดออก (เว็บสาธารณะห้ามเรียก host อื่น)

## โครงสร้าง

```
igen-web/
├── app/
│   ├── assets/css/main.css      ← design token + ธีม light/dark — แก้สี/ฟอนต์ที่นี่ที่เดียว
│   ├── components/
│   │   ├── home/                ← section ของหน้าแรก (Hero, Solution, Features, Departments, Modes)
│   │   └── Ig*.vue              ← primitive ใช้ซ้ำ (Button, Section, Icon, Faq, ThemeToggle, …)
│   ├── composables/
│   │   ├── useReveal.ts         ← reveal-on-scroll (เคารพ prefers-reduced-motion)
│   │   └── useTheme.ts          ← สลับธีม light/dark/system + จำค่าใน localStorage
│   ├── data/                    ← ⭐ copy ทั้งเว็บอยู่ที่นี่ — component ห้าม hardcode ข้อความ
│   │   ├── site.ts              ← ชื่อ/เมนู/ข้อมูลติดต่อ
│   │   ├── home.ts              ← copy หน้าแรกทุก section
│   │   ├── pricing.ts           ← แผน 4 ใบ + ตารางเทียบ + deployment options
│   │   └── solutions.ts         ← 3 หน้า vertical (government / state-enterprise / enterprise)
│   ├── pages/                   ← /, /pricing, [solution], /contact, 404
│   └── types/content.ts         ← content contract
├── server/
│   ├── api/contact.post.ts      ← รับฟอร์ม (ทำงานเฉพาะโหมด SSR)
│   └── routes/                  ← robots.txt, sitemap.xml
├── deploy/
│   ├── nginx/default.conf       ← config ใน container
│   ├── apache/                  ← vhost + .htaccess สำหรับ Virtualmin
│   └── k8s/base/                ← Deployment · Service · Ingress · HPA · PDB · NetworkPolicy
├── scripts/make-og-image.py
├── Dockerfile                   ← multi-stage (target: runtime = static, ssr = Node)
└── docker-compose.yml
```

### แก้ข้อความบนเว็บ

แก้ที่ `app/data/*.ts` เท่านั้น ทุกไฟล์มี type กำกับใน `app/types/content.ts`
component ไม่ควรมี string ภาษาไทยฝังอยู่ — ถ้าเจอ แปลว่าควรย้ายไป data layer

### แก้สี / ธีม

สีอยู่ใน `app/assets/css/main.css` ที่เดียว แบ่ง 3 ชั้น:

1. **Raw palette** (`lime-*`, `ink-*`, `slate-*`, …) — ค่าคงที่ ไม่ผูกธีม
2. **Theme vars** — `:root` (light) และ `.dark` (dark) เป็นตัวพลิกค่า
3. **`@theme inline`** — ผูก theme vars เข้ากับ utility (`bg-surface`, `text-fg-muted`, …)

> ⚠️ คำว่า `inline` ใน `@theme inline` ห้ามลบ — ถ้าลบ Tailwind จะ freeze ค่าตอน build แล้วโหมดสว่างพัง

**คอมโพเนนต์ควรใช้ชั้นที่ 3 เป็นหลัก** — ยกเว้นที่สีต้องคงที่ทั้งสองธีมโดยตั้งใจ:
`bg-accent-solid` (ปุ่ม/แถบ CTA), `bg-ink-900` (footer + กล่อง AI ACTION), `text-lime-*` บนพื้นเข้ม

⚠️ `#B6FF00` contrast กับพื้นขาวแค่ ~1.3:1 → **ใช้เป็นพื้นหลังเท่านั้น ห้ามใช้เป็นสีตัวอักษร**
ข้อความสีเขียวต้องใช้ `text-accent-fg`

### เพิ่มหน้าใหม่

1. สร้าง `app/pages/<name>.vue`
2. เพิ่ม path ใน `nuxt.config.ts` → `nitro.prerender.routes`
3. เพิ่มใน `server/routes/sitemap.xml.ts` → `pages[]`
4. เพิ่มลิงก์ใน `app/data/site.ts` (`mainNav` / `footerLinks`)

**เพิ่มหน้า Solution ใหม่** ไม่ต้องสร้างไฟล์ page — เพิ่ม object ใน `app/data/solutions.ts`
แล้วทำข้อ 2–4 (route จะถูก `pages/[solution].vue` รับไปเอง)

---

## กฎที่ห้ามละเมิด

สืบทอดจาก `IGEN-Platform.md` §6 — ละเมิดแล้วเสียเครดิตกับลูกค้าราชการทันที

1. **naming ≠ building** — ความสามารถที่ยังไม่ ship ต้องมี `<IgHorizonBadge>` และ **ห้ามมี CTA "ทดลองใช้"**
2. **ห้ามอ้างตัวเลขที่พิสูจน์ไม่ได้** — ตัวเลข pilot ในหน้า Solution กรอบไว้เป็น "เป้าหมายที่ตกลงร่วมกัน"
   ห้ามเปลี่ยนเป็นการอ้างผลลัพธ์จนกว่าจะมีข้อมูลจริงจากโครงการที่ปิดแล้ว
3. **ห้ามนำ asset / copy / ฟอนต์ของเว็บต้นแบบมาใช้** — ลอกได้แค่โครงและสไตล์ (ดู WEB-DESIGN-SPEC §1)
4. **ไม่มี third-party request ใน production build** — ไม่มี Google Fonts CDN, ไม่มี pixel, ไม่มี analytics
   (ถ้าจะใส่ analytics ต้อง self-host + consent banner — เรา claim PDPA อยู่ ต้องทำให้ตรง)
5. **ทุก interactive ต้องใช้คีย์บอร์ดได้** และ contrast ≥ 4.5:1

ตรวจข้อ 4 ก่อน deploy:

```bash
npm run generate
grep -roE 'https?://[a-z0-9.-]+' .output/public --include='*.html' --include='*.js' \
  | grep -vE 'igenco|w3\.org|sitemaps\.org|tailwindcss\.com|nuxt\.com|vuejs\.org'
# ต้องไม่มี output (ที่ยกเว้นคือ string ใน comment/error message ไม่ใช่ network request)
```

---

## Deploy

### 1) Docker + Apache/Virtualmin

```bash
docker compose up -d --build
curl -I http://127.0.0.1:8200/healthz

sudo cp deploy/apache/igen-web.conf /etc/apache2/sites-available/
sudo a2enmod proxy proxy_http headers ssl http2
sudo a2ensite igen-web && sudo apache2ctl configtest && sudo systemctl reload apache2
```

container bind `127.0.0.1:8200` เท่านั้น — Apache เป็นตัว terminate TLS และ set HSTS

### 1b) ไม่ใช้ Docker เลย (static ลง docroot)

```bash
npm run generate
rsync -av --delete .output/public/ user@host:/home/igenco/public_html/
scp deploy/apache/.htaccess user@host:/home/igenco/public_html/.htaccess
```

ต้องตั้ง `AllowOverride All` ใน vhost (ดูโหมด B ใน `deploy/apache/igen-web.conf`)

### 2) Kubernetes

```bash
docker build -t registry.igenco.local/igen-web:$(git rev-parse --short HEAD) .
docker push  registry.igenco.local/igen-web:$(git rev-parse --short HEAD)

cd deploy/k8s/base
kustomize edit set image registry.igenco.local/igen-web=registry.igenco.local/igen-web:$(git rev-parse --short HEAD)
kubectl apply -k .
kubectl -n igen-platform rollout status deploy/igen-web
```

pod รัน non-root (uid 101), read-only rootfs, drop capabilities ทั้งหมด, ปิด egress ยกเว้น DNS

---

## จุดที่ต้องระวัง (edge cases)

| เรื่อง | รายละเอียด |
|--------|-----------|
| **`/api/contact` หายในโหมด static** | `npm run generate` ไม่สร้าง API route → ฝั่ง client จับ 404/405 แล้วแสดงลิงก์ `mailto:` แทนอัตโนมัติ ถ้าต้องการฟอร์มจริงต้อง deploy ด้วย target `ssr` |
| **Rate limit เป็น in-memory** | `server/api/contact.post.ts` เก็บ counter ใน process → **หลาย replica บน K8S จะทำให้ limit หย่อนตามจำนวน pod** ต้องย้ายไป Redis ก่อนเปิด SSR หลาย replica |
| **Cache HTML** | ตั้ง `must-revalidate` ไว้แล้วทั้ง nginx และ `.htaccess` ถ้าเปลี่ยนเป็น cache ยาว จะเกิดอาการ "deploy แล้วยังเห็นของเก่า" |
| **ฟอนต์ 22 ไฟล์ (~1.2MB)** | fontsource แยกตาม unicode-range — เบราว์เซอร์โหลดเฉพาะช่วงที่ใช้จริง (ไทย+ละติน) ไม่ใช่ทั้งหมด |
| **subset ฟอนต์ในสคริปต์ OG** | subset `thai` **ไม่มี glyph ละติน** — ข้อความไทยผสมอังกฤษในภาพ OG จะขึ้นเป็นกล่องว่าง ให้แยกบรรทัดหรือใช้ฟอนต์ latin |
| **CSP `style-src 'unsafe-inline'`** | จำเป็นเพราะ Nuxt inline critical CSS — ถ้าจะตัดออกต้องปิด `features.inlineStyles` (แลกกับ LCP แย่ลง) |
| **CSP บล็อก inline `<script>`** | สคริปต์กัน FOUC ของธีมเป็น inline — CSP ปัจจุบันตั้ง `script-src 'self'` ซึ่ง**ไม่อนุญาต** inline script บางเบราว์เซอร์ ถ้าเจอปัญหาต้องเพิ่ม hash ของสคริปต์ (`'sha256-…'`) ไม่ใช่ `'unsafe-inline'` |
| **ตรรกะธีมอยู่ 2 ที่** | inline script ใน `nuxt.config.ts` + `app/composables/useTheme.ts` — แก้ที่หนึ่งต้องแก้อีกที่ ไม่งั้นธีมกระพริบตอนโหลด |
| **`@theme inline`** | ลบคำว่า `inline` = โหมดสว่างพังเงียบๆ (build ผ่าน แต่สีไม่เปลี่ยน) |
| **404 ต้องตอบ status 404 จริง** | โหมด static พึ่ง `error_page`/`ErrorDocument` ของ web server ไม่ใช่ของ Nuxt — ถ้าลืมตั้ง จะตอบ 200 แล้ว search engine index หน้าเสีย |
| **`latest` tag ใน K8S** | `kustomization.yaml` ใส่ `latest` ไว้เป็น placeholder — CI ต้อง `kustomize edit set image` ด้วย SHA จริง ไม่งั้น rollout ไม่เกิด |

---

## ยังไม่ได้ทำ (ก่อน go-live)

- [ ] ใส่เบอร์โทร + ที่อยู่จริงใน `app/data/site.ts` (`contact.phone` / `contact.address`) — ตลาดราชการเช็คตัวตนบริษัทก่อนคุย
- [ ] ยืนยันโดเมนจริง แล้วตั้ง `NUXT_PUBLIC_SITE_URL`
- [ ] ตั้ง `NUXT_CONTACT_WEBHOOK_URL` ถ้าจะใช้ฟอร์มโหมด SSR
- [ ] เช็ค trademark `IGEN` / `IGEN Platform AI` (ยังค้างจาก `IGEN-Platform.md` §7)
- [ ] วัด Lighthouse บน mobile throttle — เป้าหมาย ≥ 95 ทั้ง 4 หมวด
- [ ] ตรวจ contrast + keyboard nav ทั้งไซต์อีกรอบหลังใส่ copy จริง

---

*Owner: devmix (Chatchawan Chanthapoon) — Senior SA & Team Lead, IGENCO*
