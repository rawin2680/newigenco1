# คู่มือย้ายเว็บ IGENCO ไปติดตั้งบน server บริษัท

เขียนให้คนดูแล server อ่านและทำตามทีละข้อ ไม่ต้องรู้โค้ดของเว็บ
ค่าลับทุกตัว (รหัสผ่าน, คีย์) **ห้ามเขียนลงไฟล์ในโค้ด** ใส่ในไฟล์ `.env` บน server เท่านั้น

---

## 0. ภาพรวม: ต้องย้าย 3 อย่างคู่กัน

| อย่าง | คืออะไร | ถ้าลืมจะเกิดอะไร |
|---|---|---|
| 1. โค้ด | โฟลเดอร์ `frontend` ของโปรเจกต์ | เว็บไม่ขึ้น |
| 2. ฐานข้อมูล | MariaDB ชื่อ `site` (ข่าว สินค้า แอดมิน ข้อความลูกค้า) | เว็บว่างเปล่า ล็อกอินไม่ได้ |
| 3. **โฟลเดอร์ uploads ทั้งโฟลเดอร์** | รูปและเอกสารทั้งหมด | **รูปแตกทั้งเว็บ** เพราะฐานข้อมูลจำแค่ "พาทของไฟล์" ไม่ได้เก็บตัวรูป |

ชุดสคริปต์ช่วยย้าย (อยู่ในโฟลเดอร์ `scripts/`):
- `export-for-migration.sh` แพ็กฐานข้อมูล + uploads + ค่า checksum ในครั้งเดียว
- `verify-media.mjs` ตรวจว่ารูปทุกรูปในฐานข้อมูลมีไฟล์จริง
- `backup-daily.sh` สำรองรายวัน

---

## 1. เครื่องและโปรแกรมที่ต้องมี

- Linux (แนะนำ Ubuntu 22.04 ขึ้นไป) RAM อย่างน้อย 2 GB ดิสก์ว่างอย่างน้อย 10 GB (รูปจะโตขึ้นเรื่อยๆ)
- **Node.js 20** และ npm
- **MariaDB 10.11** (หรือ MySQL 8)
- **nginx** (หน้าบ้านรับ https) และ **certbot** (ใบรับรอง https ฟรี)
- **pm2** (ให้เว็บรันค้างและเริ่มเองหลังรีบูต): `npm install -g pm2`
- git
- ถ้าจะส่งอีเมลตอบลูกค้า: บัญชี Resend (ไม่บังคับ)

---

## 2. สร้างฐานข้อมูลเปล่า

```sql
CREATE DATABASE site CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'site_user'@'localhost' IDENTIFIED BY 'ตั้งรหัสผ่านยาวๆ';
GRANT ALL PRIVILEGES ON site.* TO 'site_user'@'localhost';
FLUSH PRIVILEGES;
```

ตั้งค่า MariaDB ให้รับไฟล์ใหญ่ได้ (รูปที่ยังอยู่ในฐานข้อมูล): ใน `my.cnf` ใส่ `max_allowed_packet=64M`

---

## 3. ไฟล์ตัวแปร `.env` (ทุกตัวมีความหมายดังนี้)

สร้างไฟล์นอกโฟลเดอร์โค้ด เช่น `/home/site/.config/igenco/site.env` สิทธิ์ `chmod 600` ดูตัวอย่างชื่อตัวแปรที่ `frontend/.env.example`

| ตัวแปร | จำเป็น | ความหมาย |
|---|---|---|
| `DATABASE_URL` | ต้องมี | `mysql://site_user:รหัสผ่าน@127.0.0.1:3306/site` (ถ้ารหัสผ่านมีอักขระพิเศษต้องเข้ารหัส URL) |
| `UPLOAD_DIR` | ต้องมี | พาทโฟลเดอร์รูปถาวร เช่น `/home/site/igenco-uploads` **ห้ามอยู่ในโฟลเดอร์ release ที่ถูกลบตอน deploy** |
| `ADMIN_SESSION_SECRET` | **ต้องมี** | ข้อความสุ่มยาว 32 ตัวขึ้นไป สร้างด้วย `openssl rand -base64 48` ถ้าไม่ตั้ง **ล็อกอินแอดมินไม่ได้** (ระบบปฏิเสธเพื่อความปลอดภัย) เปลี่ยนค่าเมื่อไรทุกคนจะถูกออกจากระบบ |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | ครั้งแรกเท่านั้น | ใช้สร้างแอดมินคนแรกเมื่อฐานข้อมูลไม่มีแอดมินเลย ถ้าย้ายฐานข้อมูลเดิมมาแล้ว ไม่ต้องใส่ **ไม่มีรหัสตั้งต้นในโค้ดอีกแล้ว** |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` | ไม่บังคับ | ล็อกอินแอดมินด้วย Google ต้องไปเพิ่มโดเมนใหม่ใน Google Cloud (Redirect URI) |
| `RESEND_API_KEY`, `INQUIRY_EMAIL_FROM` | ไม่บังคับ | ตอบอีเมลลูกค้าจากหลังบ้าน ต้องยืนยันโดเมนผู้ส่งใน Resend |
| `AUTO_TRANSLATE` | ไม่บังคับ | ใส่ `off` เพื่อปิดการแปล EN/ZH อัตโนมัติ |
| `ACTIVITY_LOG_RETENTION_DAYS` | ไม่บังคับ | เก็บประวัติการใช้งานแอดมินกี่วัน (ขั้นต่ำ 30 ค่าเริ่มต้น 180) |
| `NODE_ENV` | ต้องมี | `production` |
| `NUXT_HOST`, `NUXT_PORT` | ต้องมี | `0.0.0.0` และพอร์ต เช่น `3000` (nginx จะส่งต่อมาที่พอร์ตนี้) |

---

## 4. โฟลเดอร์ uploads และสิทธิ์ไฟล์

```bash
sudo mkdir -p /home/site/igenco-uploads
sudo chown -R site:site /home/site/igenco-uploads    # site = ผู้ใช้ที่รันเว็บ
chmod 750 /home/site/igenco-uploads
```

- ไฟล์ที่เว็บสร้างเองจะได้สิทธิ์ `640` อัตโนมัติ
- ถ้าใช้ Docker ต้อง mount โฟลเดอร์นี้เป็น volume และตั้ง `UPLOAD_DIR` ให้ชี้ไปที่ในคอนเทนเนอร์
- โครงในโฟลเดอร์ (เว็บจัดให้เอง): `products/<ชื่อสินค้า>/`, `news/<ชื่อข่าว>/`, `pages/`, `about/`, `contact/`, `hero/`, `other/`, `unused/`
- ต้องสำรองโฟลเดอร์นี้ **คู่กับฐานข้อมูลเสมอ** (ดูข้อ 9)

---

## 5. ติดตั้งโค้ดและเปิดเว็บ

```bash
git clone <ที่เก็บโค้ดที่ได้รับมอบ> /home/site/igen-web
cd /home/site/igen-web/frontend
npm ci --no-audit --no-fund
set -a; . /home/site/.config/igenco/site.env; set +a
npm run build
pm2 start .output/server/index.mjs --name igenco-site --update-env
pm2 save
pm2 startup        # ทำตามคำสั่งที่มันพิมพ์ออกมา เพื่อให้เริ่มเองหลังรีบูต
```

- ตารางในฐานข้อมูลถูกสร้างเองตอนเว็บเริ่มทำงานครั้งแรก
- **ห้ามรัน** `npx prisma db push` หรือ `prisma migrate` กับฐานข้อมูลจริง อาจลบข้อมูล
- ถ้าแก้ `.env` ต้อง `pm2 restart igenco-site --update-env`

---

## 6. ย้ายข้อมูลจากเครื่องเดิม

### 6.1 บนเครื่องเดิม (หรือเครื่องที่มีข้อมูลล่าสุด)

```bash
cd igen-web
set -a; . frontend/.env; set +a        # ต้องมี DATABASE_URL และ UPLOAD_DIR
bash scripts/export-for-migration.sh
```

ได้โฟลเดอร์ `migration-export-<วันที่>/` มี 4 ไฟล์: ฐานข้อมูล `.sql.gz`, รูป `.tar.gz`, `SHA256SUMS.txt`, `MANIFEST.txt` (จำนวนแถวรูปและจำนวนไฟล์)
**โฟลเดอร์นี้เป็นความลับ** (มีรหัสผ่านแอดมินแบบเข้ารหัสและข้อความลูกค้า) ส่งผ่านช่องทางปลอดภัย ใช้เสร็จแล้วลบ

### 6.2 บน server ใหม่

```bash
cd migration-export-<วันที่>
sha256sum -c SHA256SUMS.txt            # ต้องขึ้น OK ทั้งสองไฟล์
# หยุดเว็บก่อน
pm2 stop igenco-site
# คืนฐานข้อมูล
gunzip -c site-*.sql.gz | mariadb -u site_user -p site
# คืนโฟลเดอร์รูป (แตกแล้วย้ายไปที่ UPLOAD_DIR)
tar -xzf uploads-*.tar.gz -C /tmp
rsync -a /tmp/uploads/ /home/site/igenco-uploads/
chown -R site:site /home/site/igenco-uploads
# ตรวจ
cd /home/site/igen-web
set -a; . /home/site/.config/igenco/site.env; set +a
node scripts/verify-media.mjs
pm2 start igenco-site
```

`verify-media.mjs` ต้องจบด้วย `RESULT: OK` ถ้าขึ้น `PROBLEM` จะบอกว่ารูปเลขไหนไฟล์หาย ให้คัดลอกไฟล์ที่ขาดหรือคืนโฟลเดอร์ใหม่ (ถ้าฐานข้อมูลยังเก็บสำเนารูปอยู่ เว็บจะดึงจากฐานแทนให้ชั่วคราว)

หมายเหตุ: ถ้าฐานข้อมูลเดิมยังเก็บรูปในตัวฐาน (ยังไม่ได้ย้ายออกเป็นไฟล์) ให้ย้ายก่อนด้วย `node frontend/scripts/migrate-media-to-disk.mjs` (ทดลองก่อน ไม่ใส่ `--apply`) แล้วจัดโฟลเดอร์ด้วย `node frontend/scripts/organize-media.mjs`

---

## 7. nginx และ https

```nginx
server {
    server_name ชื่อโดเมน.example.com;
    client_max_body_size 15m;                  # รูปสูงสุด 12 MB

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $remote_addr;
    }
    # อย่าเปิด phpMyAdmin ให้คนทั่วไปเข้า ถ้าจะใช้ ให้จำกัด IP
    # location /phpmyadmin { allow <IP บริษัท>; deny all; }
}
```

แล้วรัน `sudo certbot --nginx -d ชื่อโดเมน.example.com`
ถ้าตั้ง `limit_req` / `limit_conn` ไว้ ให้ตั้งสูงพอ (หน้าเว็บโหลดไฟล์พร้อมกันราว 20 ไฟล์ต่อหน้า) ถ้าตั้งต่ำเกินไป ผู้เข้าชมจะเห็น error 503

---

## 8. ทดสอบก่อนสลับโดเมน

ทดสอบที่ชื่อโดเมนชั่วคราว หรือแก้ไฟล์ hosts ในเครื่องตัวเองให้ชื่อโดเมนจริงชี้มาที่ server ใหม่ แล้วเช็ก:
- [ ] หน้าแรก สินค้า ข่าว ติดต่อ เกี่ยวกับเรา เปิดได้ **รูปขึ้นครบ**
- [ ] สลับภาษา TH / EN / ZH ได้
- [ ] `/admin` ล็อกอินได้ เพิ่มข่าวทดสอบพร้อมรูปได้ แล้วลบทิ้ง
- [ ] ส่งแบบฟอร์มติดต่อทดสอบ 1 ครั้ง ข้อความเข้าหลังบ้าน
- [ ] `node scripts/verify-media.mjs` ได้ `RESULT: OK`
- [ ] เปิด `pm2 logs igenco-site` ไม่มี error ซ้ำๆ

---

## 9. สลับโดเมนและทางถอย

1. **ล่วงหน้า 1-2 วัน:** ลด TTL ของ DNS เหลือ 300 วินาที
2. วันสลับ: ประกาศช่วงงดแก้ข้อมูลในหลังบ้าน → ทำ export อีกรอบจากเครื่องเดิม → restore บน server ใหม่ (ข้อ 6.2) → ทดสอบข้อ 8 อีกครั้งอย่างเร็ว
3. เปลี่ยน DNS ให้ชี้ไป server ใหม่
4. เฝ้าดู `pm2 logs` และลองใช้เว็บ 30 นาที
5. **ทางถอย:** เครื่องเดิมยังเปิดไว้ไม่แตะอย่างน้อย 7 วัน ถ้าพบปัญหาร้ายแรง เปลี่ยน DNS กลับไปเครื่องเดิมได้ทันที (ข้อมูลที่เพิ่มบน server ใหม่หลังสลับต้องย้ายกลับด้วยการ export จากเครื่องใหม่)
6. ผ่านไป 7 วันไม่มีปัญหา ค่อยปิดเครื่องเดิม

---

## 10. สำรองอัตโนมัติ (ต้องทำ)

```bash
# ใน crontab ของผู้ใช้ site (crontab -e) สำรองทุกวัน 02:30
30 2 * * * set -a; . /home/site/.config/igenco/site.env; set +a; BACKUP_ROOT=/home/site/igenco-backups /home/site/igen-web/scripts/backup-daily.sh >> /home/site/igenco-backups/backup.log 2>&1
```

- สคริปต์เก็บย้อนหลัง 14 วัน สำรองฐานข้อมูลและรูป **คู่กัน**
- ต้องคัดลอก `igenco-backups` ออกไปเครื่องอื่นด้วย (rsync หรือ cloud) สำรองบนดิสก์เดียวกันไม่พอ
- **ทดลองคืนข้อมูล** จากไฟล์สำรองลงฐานทดสอบอย่างน้อยเดือนละครั้ง
- ตั้ง logrotate ให้ log ของ pm2 และ nginx ไม่โตเกินไป

---

## 11. ถ้าจะใช้ Docker แทน pm2

มี `docker-compose.yml` ให้ แต่ถูกเขียนสำหรับการพัฒนา: ตอนเริ่มจะรัน `prisma db push` และ build ทุกครั้ง ซึ่งไม่เหมาะกับฐานข้อมูลจริง ถ้าจะใช้บน server จริงให้ปรับเป็น image ที่ build ไว้แล้วและเอาคำสั่ง `prisma db push` ออกก่อน และต้องตั้ง `MARIADB_ROOT_PASSWORD`, `MARIADB_PASSWORD`, `ADMIN_SESSION_SECRET` ใน `.env` (ไม่มีค่าตั้งต้นแล้ว) แนะนำ pm2 ตามข้อ 5 เพราะเป็นวิธีที่เว็บปัจจุบันใช้อยู่

---

## 12. ปัญหาที่พบบ่อย

| อาการ | สาเหตุที่น่าจะเป็น | ทางแก้ |
|---|---|---|
| ล็อกอินแอดมินไม่ได้ / ขึ้น 503 ตอนล็อกอิน | ไม่ได้ตั้ง `ADMIN_SESSION_SECRET` | ใส่ค่าใน `.env` แล้ว restart |
| รูปแตกทั้งเว็บ | ไม่ได้คัดลอกโฟลเดอร์ uploads หรือ `UPLOAD_DIR` ชี้ผิด | ตรวจพาท รัน `verify-media.mjs` |
| อัปโหลดรูปไม่ได้ | สิทธิ์โฟลเดอร์ หรือ nginx `client_max_body_size` เล็กเกิน | ข้อ 4 และข้อ 7 |
| ขึ้นแต่ภาษาไทยในหน้า EN/ZH | คำแปลใหม่ยังไม่ได้แปล | หลังบ้านกด "แปลให้ทั้งหมด" |
| ไม่มีแอดมินเลย | ฐานข้อมูลเปล่าและไม่ได้ตั้ง `ADMIN_EMAIL` กับ `ADMIN_PASSWORD` | ตั้งค่าทั้งสองแล้ว restart ครั้งเดียว แล้วเอาออก |
