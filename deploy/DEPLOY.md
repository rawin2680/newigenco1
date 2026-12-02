# คู่มือขึ้นเว็บจริงบน VPS (ฉบับย่อ)

ระบบที่ขึ้น: Nuxt (หน้าเว็บ + หน้า /admin + API ฝั่ง server) + PostgreSQL ใน Docker (ไม่มี Strapi แล้ว) โดยมี Caddy เป็นด่านหน้า ออกใบรับรอง HTTPS ให้อัตโนมัติ

ผลลัพธ์หลังขึ้นเสร็จ:

| ที่อยู่ | ไปที่ |
|---|---|
| `https://โดเมน` | หน้าเว็บ และหน้าแก้เนื้อหา `https://โดเมน/admin` |

เปิดออกภายนอกแค่พอร์ต 80 และ 443 เท่านั้น ฐานข้อมูลไม่เปิดสู่อินเทอร์เน็ต

ไฟล์ที่เกี่ยวข้อง: `docker-compose.prod.yml`, `deploy/Caddyfile`, `.env.production.example`

---

## 1. เช่า VPS

- สเปกขั้นต่ำที่แนะนำ: **2 vCPU, RAM 4 GB, ดิสก์ 40 GB ขึ้นไป** (RAM 2 GB อาจ build ไม่ผ่าน ถ้าใช้ 2 GB ให้เพิ่ม swap ตามข้อ 3)
- ระบบปฏิบัติการ: **Ubuntu 24.04 LTS**
- ตัวเลือกที่ใช้กันบ่อย: DigitalOcean, Vultr, Linode (Akamai), Hetzner หรือผู้ให้บริการในไทย เลือก datacenter สิงคโปร์จะเร็วสำหรับคนไทย
- ตอนสร้างเครื่อง ให้ใส่ SSH key ของเรา (ปลอดภัยกว่าใช้รหัสผ่าน)
- จดค่า **IP สาธารณะ** ของเครื่องไว้

## 2. ชี้โดเมนมาที่ VPS

ที่หน้าจัดการ DNS ของผู้ขายโดเมน เพิ่ม record แบบ **A** สองตัว ชี้ไป IP ของ VPS:

| ชื่อ (Host) | ชนิด | ค่า |
|---|---|---|
| `@` | A | IP ของ VPS |
| `www` | A | IP ของ VPS |

ถ้าใช้ Cloudflare ให้ตั้งเป็น **DNS only (เมฆสีเทา)** ก่อน จนกว่าใบรับรองจะออกเสร็จ

ตรวจว่าชี้ถูกแล้ว (รอได้ตั้งแต่ไม่กี่นาทีถึงไม่กี่ชั่วโมง):

```bash
dig +short โดเมนของคุณ
```

## 3. เตรียมเครื่อง VPS (ทำครั้งเดียว)

เข้าเครื่อง:

```bash
ssh root@IP_ของ_VPS
```

ติดตั้ง Docker:

```bash
curl -fsSL https://get.docker.com | sh
```

เปิด firewall ให้เหลือแค่ SSH, 80, 443:

```bash
ufw allow OpenSSH && ufw allow 80/tcp && ufw allow 443/tcp && ufw allow 443/udp && ufw --force enable
```

(ถ้าเครื่อง RAM 2 GB) เพิ่ม swap 2 GB:

```bash
fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile && echo '/swapfile none swap sw 0 0' >> /etc/fstab
```

## 4. เอาโค้ดขึ้นเครื่อง

```bash
git clone https://github.com/rawin2680/newigenco1.git /opt/igenco
```

```bash
cd /opt/igenco
```

(repo เป็น private ต้องใช้ deploy key หรือ personal access token ของ GitHub ตอน clone)

## 5. ตั้งค่าความลับ (.env)

```bash
cp .env.production.example .env
```

สุ่มค่าความลับแต่ละตัว (รันหลายครั้ง ใช้ค่าคนละตัวกัน):

```bash
openssl rand -base64 32
```

แก้ไฟล์:

```bash
nano .env
```

ต้องเปลี่ยนทุกบรรทัด: `DOMAIN`, `ACME_EMAIL`, `POSTGRES_PASSWORD`, `ADMIN_SESSION_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` ส่วน `GOOGLE_CLIENT_ID` และ `GOOGLE_CLIENT_SECRET` ใส่เมื่ออยากให้ login หน้า admin ด้วย Google ได้ (redirect URI คือ `https://โดเมน/api/admin/google/callback`)

ไฟล์ `.env` อยู่ใน `.gitignore` แล้ว ห้าม commit ขึ้น git

## 6. ย้ายข้อมูลเดิมจากเครื่อง Mac (ถ้าต้องการ)

ถ้าไม่ย้าย ระบบจะสร้างตารางเองตอนเปิดครั้งแรก และใส่ข้อมูลเริ่มต้นจาก `frontend/server/data/strapi-backup.json` ให้อัตโนมัติ

ถ้าอยากย้ายข้อมูลที่แก้ไว้บน Mac (ฐานข้อมูล `igenco_cms` ใน container `verdant_postgres`) ให้ส่งออกที่ Mac:

```bash
docker exec verdant_postgres pg_dump -U strapi_user -d igenco_cms -Fc --no-owner --no-acl > igenco.dump
```

ส่งขึ้น VPS:

```bash
scp igenco.dump root@IP_ของ_VPS:/opt/igenco/
```

ที่ VPS เปิดเฉพาะฐานข้อมูลก่อน:

```bash
docker compose -f docker-compose.prod.yml up -d postgres
```

นำเข้าฐานข้อมูล (ทำก่อนเปิดเว็บครั้งแรก):

```bash
docker compose -f docker-compose.prod.yml exec -T postgres sh -c 'pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --no-owner --role="$POSTGRES_USER"' < igenco.dump
```

รูปที่อัปโหลดผ่านหน้า admin เก็บอยู่ในฐานข้อมูล (ตาราง `cms_media_files`) จึงย้ายมาพร้อมกันเลย ส่วนรูปเดิมใน `frontend/public/uploads` ติดไปกับโค้ดอยู่แล้ว
บัญชีผู้ดูแลก็ติดมากับฐานข้อมูล ใช้ email/รหัสเดิมได้

## 7. สั่งรันทั้งระบบ

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

ครั้งแรกจะ build นาน 5 ถึง 15 นาที ดูสถานะและ log:

```bash
docker compose -f docker-compose.prod.yml ps
```

```bash
docker compose -f docker-compose.prod.yml logs -f --tail=100
```

เมื่อเสร็จ เปิด `https://โดเมนของคุณ` และลอง login ที่ `https://โดเมนของคุณ/admin`

## 8. อัปเดตเว็บเมื่อแก้โค้ดใหม่

```bash
cd /opt/igenco && git pull && docker compose -f docker-compose.prod.yml up -d --build
```

## 9. สำรองข้อมูล (แนะนำให้ทำทุกวัน)

สำรองฐานข้อมูลไปไว้ที่ `/opt/backups`:

```bash
mkdir -p /opt/backups && cd /opt/igenco && docker compose -f docker-compose.prod.yml exec -T postgres sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc' > /opt/backups/db-$(date +%F).dump
```

ตั้งเป็นงานอัตโนมัติทุกคืนตี 3 ด้วย `crontab -e` แล้วเพิ่มบรรทัด:

```
0 3 * * * cd /opt/igenco && docker compose -f docker-compose.prod.yml exec -T postgres sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc' > /opt/backups/db-$(date +\%F).dump
```

ควรดาวน์โหลดไฟล์สำรองออกจาก VPS เป็นระยะด้วย

## แก้ปัญหาที่พบบ่อย

- **HTTPS ไม่ขึ้น**: DNS ยังไม่ชี้มา หรือ Cloudflare เปิดเมฆสีส้มอยู่ ดู `docker compose -f docker-compose.prod.yml logs caddy`
- **build ค้างหรือ killed**: RAM ไม่พอ เพิ่ม swap ตามข้อ 3
- **login หน้า /admin ไม่ได้**: ดู `docker compose -f docker-compose.prod.yml logs frontend postgres`
