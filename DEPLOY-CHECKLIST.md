# เช็กลิสต์ Deploy เว็บ IGENCO (ฉบับง่าย)

อัปเดต 2026-12-10 · อ้างอิงโค้ด txnpon2/newigenco1 main commit 8766950

---

## 0. ตอนนี้ระบบ deploy ทำงานแบบนี้ (ของเพื่อนทำไว้แล้ว)

1. ใครก็ตาม push หรือ merge เข้า **main ของ repo เพื่อน (txnpon2/newigenco1)**
2. GitHub Actions (`.github/workflows/deploy.yml`) ssh เข้า `site@103.13.30.113` แล้วสั่ง `deploy <commit>`
3. Server (`scripts/deploy-igenco.sh`) ทำเองทั้งหมด:
   - ดึงโค้ด commit นั้นไปไว้ในโฟลเดอร์ใหม่ `~/igenco-releases/<commit>`
   - `npm ci` แล้ว `npm run build`
   - แก้ `~/igenco-releases/run-igenco.sh` ให้ชี้โฟลเดอร์ใหม่ แล้ว `pm2 restart igenco-site`
   - เช็กว่า `http://127.0.0.1:3317/admin` ตอบได้ภายใน 40 วินาที
   - **ถ้าเช็กไม่ผ่าน จะย้อนกลับไปเวอร์ชันเดิมให้อัตโนมัติ**
4. ไฟล์ `.env` อยู่บน server เท่านั้น ไม่อยู่ใน GitHub

สรุป: **merge เข้า main ของเพื่อน = ขึ้นเว็บจริงทันที** ห้าม push เข้า main ตรงๆ ให้ผ่าน Pull Request เสมอ

> repo ของ RAWIN (rawin2680/newigenco1) ไม่ได้ deploy ลง server บริษัท
> แต่ main ของ repo RAWIN อาจผูกกับ Vercel/Railway อยู่ ห้าม push main ของ RAWIN เช่นกัน

---

## 1. ตัวแปรใน `.env` บน server

ดูชื่อทั้งหมดใน `frontend/.env.example` (มีแต่ชื่อ ไม่มีค่าจริง)

| ชื่อ | จำเป็น? | ใช้ทำอะไร |
|---|---|---|
| `DATABASE_URL` | ต้องมี | ที่อยู่ฐานข้อมูล (ตอนนี้ = Neon) |
| `ADMIN_SESSION_SECRET` | ต้องมี | ข้อความสุ่มยาว 32+ ตัว ใช้เซ็น cookie ล็อกอิน |
| `ADMIN_EMAIL` | ต้องมี | อีเมลแอดมินคนแรก |
| `ADMIN_PASSWORD` | ต้องมี | รหัสแอดมินคนแรก (ถ้าว่าง โค้ดจะใช้รหัสที่เขียนไว้ในโค้ด ซึ่งคนอื่นเห็นได้) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` | ถ้าใช้ล็อกอิน Google | ปุ่มเข้าสู่ระบบด้วย Google |
| `RESEND_API_KEY`, `INQUIRY_EMAIL_FROM` | ถ้าใช้ตอบอีเมลลูกค้า | ส่งอีเมลตอบข้อความติดต่อ |
| `NODE_ENV`, `NUXT_HOST`, `NUXT_PORT` | แนะนำ | ตั้งค่า server Nuxt |

กฎ:
- แก้ `.env` บน server แล้วต้อง `pm2 restart igenco-site` ค่าใหม่ถึงจะมีผล
- ถ้าโค้ดใหม่ต้องใช้ตัวแปรใหม่ **ใส่ใน `.env` บน server ก่อน merge** แล้วเพิ่มชื่อใน `frontend/.env.example` ด้วย
- ห้ามใส่ค่าจริงลงไฟล์ใดๆ ใน GitHub

---

## 2. ฐานข้อมูล (Prisma)

- โปรเจกต์นี้ **ไม่มี `prisma migrate`** ตารางถูกสร้าง/เพิ่มคอลัมน์เองตอนเว็บเริ่มทำงาน (`ensureDbReady` ใน `frontend/server/utils/db.ts`)
- `npm ci` จะรัน `prisma generate` ให้เอง (postinstall) ไม่ต้องสั่งเพิ่ม
- **ห้ามรัน** `npx prisma db push`, `prisma migrate reset` หรือ `migrate dev` กับฐานข้อมูลจริง อาจลบตารางหรือคอลัมน์
- Seed: แอดมินคนแรกถูกสร้างเองจาก `ADMIN_EMAIL` + `ADMIN_PASSWORD` เมื่อฐานข้อมูลยังไม่มีแอดมิน

---

## 3. ขั้นตอนทุกครั้งที่จะขึ้นเว็บ

### ก่อน merge (ทำบนเครื่องตัวเอง)

- [ ] ดึงโค้ดล่าสุดของเพื่อน: `git fetch friend`
- [ ] เช็กว่างานของเรา merge กับของเพื่อนได้และ build ผ่าน:
  ```bash
  scripts/predeploy-check.sh friend/main ชื่อ-branch-ของเรา
  ```
  ต้องเห็น `OK: build passed` ถ้าเห็น `Merge conflict` หรือ `Build FAILED` ห้าม merge
- [ ] เปิดเว็บบนเครื่อง ลองหน้าที่แก้ + หน้า `/admin` ล็อกอินได้
- [ ] ถ้ามีตัวแปร `.env` ใหม่ ใส่บน server แล้ว
- [ ] เปิด Pull Request เข้า main ของเพื่อน ให้อีกคนกด review
- [ ] ช่อง **Build check** ใน PR ต้องเป็นสีเขียว

### สำรองฐานข้อมูลก่อน deploy ที่แตะตาราง/ข้อมูล

```bash
pg_dump -Fc "$DATABASE_URL" > igenco-before-deploy-$(date +%Y%m%d-%H%M).dump
```
(หรือใน Neon Console สร้าง Branch / ดู Restore point ก่อน deploy)
เก็บไฟล์ไว้นอกโฟลเดอร์โปรเจกต์ ห้าม commit

### Deploy

- [ ] กด **Merge** PR → Actions จะ deploy เอง
- [ ] ดูผลที่แท็บ **Actions** ของ repo เพื่อน ต้องเห็น `Deployed <commit> and verified /admin`

### หลัง deploy (5 นาที)

- [ ] เปิดหน้าแรก, หน้าสินค้า, หน้าข่าว, หน้าติดต่อ ได้ครบ
- [ ] ล็อกอิน `/admin` ได้ บันทึกข้อมูลทดสอบ 1 อย่างได้
- [ ] ถ้าผิดปกติ ไปข้อ 4 ทันที

---

## 4. ย้อนกลับ (Rollback)

**วิธีง่ายสุด (แนะนำ):** ย้อน commit ผ่าน GitHub
1. เปิด PR ที่เพิ่ง merge → กดปุ่ม **Revert** → merge PR ใหม่นั้น
2. Actions จะ deploy เวอร์ชันก่อนหน้าให้เอง (build ใหม่ราว 3-5 นาที)

**วิธีด่วน (บน server, เวอร์ชันเก่ายังอยู่ใน `~/igenco-releases/`):**
```bash
ssh site@103.13.30.113
ls -t ~/igenco-releases/          # หาโฟลเดอร์ commit ก่อนหน้า
nano ~/igenco-releases/run-igenco.sh   # แก้บรรทัด cd ให้ชี้ commit เก่า
pm2 restart igenco-site
```
ถ้าใช้วิธีนี้ ต้อง revert ใน GitHub ตามด้วย ไม่งั้น deploy รอบหน้าจะเอาโค้ดเสียกลับมา

**ถ้าข้อมูลในฐานข้อมูลเสีย:** กู้จากไฟล์ dump
```bash
pg_restore --clean --no-owner -d "$DATABASE_URL" ไฟล์.dump
```
คำสั่งนี้เขียนทับข้อมูลปัจจุบัน ทำเมื่อแน่ใจแล้วเท่านั้น

---

## 5. วิธีทำงานสองคน (Git flow)

```
main (repo เพื่อน)  ← ขึ้นเว็บจริง ห้าม push ตรง
  ├── rawin/ชื่องาน     ← RAWIN ทำงานที่นี่
  └── thanapon/ชื่องาน  ← เพื่อนทำงานที่นี่
```

1. เริ่มงานใหม่ทุกครั้งจาก main ล่าสุด:
   ```bash
   git fetch friend
   git switch -c rawin/ชื่องาน friend/main
   ```
2. ทำงาน + commit บ่อยๆ
3. ก่อนส่ง: `git fetch friend` แล้ว `git merge friend/main` แก้ conflict บนเครื่องตัวเอง
4. รัน `scripts/predeploy-check.sh` ให้ผ่าน
5. push branch ขึ้น repo เพื่อน (ขอสิทธิ์ collaborator จากเพื่อน) แล้วเปิด Pull Request เข้า main
6. อีกคนดู → กด Merge → เว็บขึ้นเอง
7. งานหนึ่ง branch = งานเดียว เล็กๆ จะได้ conflict น้อย

ตั้งค่าแนะนำให้เพื่อน (เจ้าของ repo) ทำครั้งเดียว: Settings → Branches → Add rule ให้ `main`
- Require a pull request before merging
- Require status checks to pass → เลือก **Build check**

---

## 6. สิ่งที่ควรระวังตอนนี้

- `frontend/server/utils/db.ts` ยังมีรหัสแอดมินสำรองเขียนในโค้ด ถ้า `.env` บน server ไม่มี `ADMIN_PASSWORD` แอดมินแรกจะได้รหัสนั้น และ repo เป็น public ควรเช็กว่า server ตั้ง `ADMIN_PASSWORD` แล้ว และเปลี่ยนรหัสแอดมินจริงถ้ายังเป็นค่านั้น
- ไฟล์ `.env.example` ที่ root เป็นของเก่าสมัย Strapi ใช้ `frontend/.env.example` แทน
