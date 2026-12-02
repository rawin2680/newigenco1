# IGENCO — เว็บไซต์บริษัท ไอเจนโก้ จำกัด

> **Frontend + Backend:** Nuxt 3 (Vue 3 + TypeScript) — หน้าเว็บ, หน้า `/admin` และ API ฝั่ง server (`frontend/server/api`) อยู่ในแอปเดียว
> **Database:** PostgreSQL 16 ผ่าน `pg` + Prisma (`frontend/prisma/schema.prisma`)
> **DevOps:** Docker & Docker Compose (ขึ้นเว็บจริงดู `deploy/DEPLOY.md`)
>
> ไม่มี Strapi แล้ว (ถูกเอาออกเมื่อ ธ.ค. 2026)

---

## ระบบทำงานอย่างไร

```mermaid
flowchart LR
    Browser["เบราว์เซอร์"] --> Nuxt["Nuxt 3\nหน้าเว็บ + /admin + /api/*"]
    Nuxt -->|"pg / Prisma"| Postgres["PostgreSQL"]
```

- ตอนเปิดครั้งแรก server จะสร้างตาราง `cms_*` และ `activity_logs` เอง (`frontend/server/utils/db.ts`)
- ถ้าตารางยังว่าง จะใส่ข้อมูลเริ่มต้นจาก `frontend/server/data/strapi-backup.json` และ `inquiries-backup.json`
- ผู้ดูแลคนแรกสร้างจาก `ADMIN_EMAIL` / `ADMIN_PASSWORD` (เฉพาะตอนยังไม่มีผู้ดูแลเลย)
- login หน้า admin ได้ทั้ง email + รหัสผ่าน และ Google (ต้องตั้ง `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`)
- รูปที่อัปโหลดผ่าน admin เก็บในฐานข้อมูล (ตาราง `cms_media_files`) เปิดผ่าน `/api/media/<id>`
- ทุกการแก้ไขใน admin ถูกบันทึกใน `activity_logs`

## โครงสร้างโฟลเดอร์

```text
newigenco1/
├── docker-compose.yml          # รันในเครื่อง: Postgres + Nuxt
├── docker-compose.prod.yml     # ขึ้นเว็บจริงบน VPS: Postgres + Nuxt + Caddy (HTTPS)
├── .env.example                # ตัวอย่างค่าตั้งสำหรับรันในเครื่อง
├── .env.production.example     # ตัวอย่างค่าตั้งสำหรับเว็บจริง
├── deploy/                     # Caddyfile + คู่มือขึ้นเว็บจริง (DEPLOY.md)
├── database/init/              # สคริปต์เตรียม PostgreSQL ตอนสร้างครั้งแรก
├── docs/                       # แผนผังฐานข้อมูล, data dictionary, แผนงาน
└── frontend/                   # แอป Nuxt ทั้งหมด
    ├── pages/                  # หน้าเว็บ (รวม pages/admin)
    ├── components/ composables/
    ├── prisma/schema.prisma    # โครงสร้างตาราง
    ├── server/api/             # API ฝั่ง server (public + /api/admin/*)
    ├── server/utils/           # db.ts, auth.ts, googleOAuth.ts, activityLog.ts
    ├── server/data/            # ข้อมูลเริ่มต้น (backup จาก Strapi เดิม)
    └── public/uploads/         # รูปเดิมที่ใช้บนเว็บ
```

## วิธีรัน

### ทางเลือกที่ 1: Docker ทั้งระบบ

```bash
cp .env.example .env
```

แก้ค่าใน `.env` (อย่างน้อย `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`) แล้วรัน:

```bash
docker compose up -d --build
```

เปิด http://localhost:3001 และหน้า admin ที่ http://localhost:3001/admin

### ทางเลือกที่ 2: รัน Nuxt ในเครื่องโดยตรง (ต้องมี PostgreSQL อยู่แล้ว)

```bash
cd frontend
npm install
DATABASE_URL=postgres://USER:PASS@localhost:5432/DBNAME ADMIN_EMAIL=you@example.com ADMIN_PASSWORD=รหัสผ่าน npm run dev
```

เปิด http://localhost:3000

### ค่าตั้ง (environment variables) ของ Nuxt server

| ชื่อ | ใช้ทำอะไร |
| :--- | :--- |
| `DATABASE_URL` | ที่อยู่ฐานข้อมูล PostgreSQL |
| `ADMIN_SESSION_SECRET` | กุญแจเซ็น cookie login หน้า admin (ตั้งค่ายาวๆ สุ่มๆ) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | ผู้ดูแลคนแรก |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` | login ด้วย Google (ไม่บังคับ) |

---

## 🎨 โทนสีและดีไซน์ (Design System & Color Palette)

ดีไซน์ออกแบบในคอนเซ็ปต์ **"Architectural Bio-Emerald & High-Contrast Light Green"**:

- **Lab White (`#F6F9F7`):** สีพื้นหลังสไตล์ห้องแล็บ สะอาด สว่าง ตาไม่ล้า
- **Forest Ink (`#022C22`):** สีข้อความเข้มลึก คมชัด อ่านง่าย ไม่ใช้สีดำสนิท
- **Bio Mint (`#00FF88`):** สีเขียวมิ้นต์นีออน สำหรับไฮไลต์และ Dark mode
- **Electric Green (`#00D26A` / `#00C864`):** สีเขียวมรกตสำหรับปุ่ม CTA และจุด Focus
- **Cyber Obsidian (`#020806`):** สีพื้นหลังเมื่อกดสลับเป็นโหมดมืด (Dark Mode)

---
