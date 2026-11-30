# คู่มือขึ้นเว็บจริงบน VPS (ฉบับย่อ)

ระบบที่ขึ้น: Nuxt (หน้าเว็บ + หน้า /admin) + Strapi + PostgreSQL ใน Docker โดยมี Caddy เป็นด่านหน้า ออกใบรับรอง HTTPS ให้อัตโนมัติ

ผลลัพธ์หลังขึ้นเสร็จ:

| ที่อยู่ | ไปที่ |
|---|---|
| `https://โดเมน` | หน้าเว็บ และหน้าแก้เนื้อหา `https://โดเมน/admin` |
| `https://api.โดเมน/api/...` และ `/uploads/...` | ข้อมูลและรูปจาก Strapi (อ่านอย่างเดียว + ฟอร์มติดต่อ) |

เปิดออกภายนอกแค่พอร์ต 80 และ 443 เท่านั้น ฐานข้อมูลและหน้า admin ของ Strapi ไม่เปิดสู่อินเทอร์เน็ต

ไฟล์ที่เกี่ยวข้อง: `docker-compose.prod.yml`, `deploy/Caddyfile`, `.env.production.example`

---

## 1. เช่า VPS

- สเปกขั้นต่ำที่แนะนำ: **2 vCPU, RAM 4 GB, ดิสก์ 40 GB ขึ้นไป** (RAM 2 GB อาจ build ไม่ผ่าน ถ้าใช้ 2 GB ให้เพิ่ม swap ตามข้อ 3)
- ระบบปฏิบัติการ: **Ubuntu 24.04 LTS**
- ตัวเลือกที่ใช้กันบ่อย: DigitalOcean, Vultr, Linode (Akamai), Hetzner หรือผู้ให้บริการในไทย เลือก datacenter สิงคโปร์จะเร็วสำหรับคนไทย
- ตอนสร้างเครื่อง ให้ใส่ SSH key ของเรา (ปลอดภัยกว่าใช้รหัสผ่าน)
- จดค่า **IP สาธารณะ** ของเครื่องไว้

## 2. ชี้โดเมนมาที่ VPS

ที่หน้าจัดการ DNS ของผู้ขายโดเมน เพิ่ม record แบบ **A** สามตัว ชี้ไป IP ของ VPS:

| ชื่อ (Host) | ชนิด | ค่า |
|---|---|---|
| `@` | A | IP ของ VPS |
| `api` | A | IP ของ VPS |
| `www` | A | IP ของ VPS |

ถ้าใช้ Cloudflare ให้ตั้งเป็น **DNS only (เมฆสีเทา)** ก่อน จนกว่าใบรับรองจะออกเสร็จ

ตรวจว่าชี้ถูกแล้ว (รอได้ตั้งแต่ไม่กี่นาทีถึงไม่กี่ชั่วโมง):

```bash
dig +short api.โดเมนของคุณ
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

ต้องเปลี่ยนทุกบรรทัด: `DOMAIN`, `ACME_EMAIL`, `POSTGRES_PASSWORD`, `APP_KEYS` (4 ค่าคั่นด้วยจุลภาค ไม่มีเว้นวรรค), `API_TOKEN_SALT`, `ADMIN_JWT_SECRET`, `TRANSFER_TOKEN_SALT`, `JWT_SECRET`

ไฟล์ `.env` อยู่ใน `.gitignore` แล้ว ห้าม commit ขึ้น git

## 6. ย้ายข้อมูลเดิมจากเครื่อง Mac

### 6.1 ที่เครื่อง Mac: ส่งออกฐานข้อมูลและรูป

ส่งออกฐานข้อมูล (container `verdant_postgres` ต้องรันอยู่):

```bash
docker exec verdant_postgres pg_dump -U strapi_user -d strapi_db -Fc --no-owner --no-acl > igenco.dump
```

ส่งออกรูปที่อัปโหลด (อยู่ใน Docker volume `verdant_strapi_uploads`):

```bash
docker run --rm -v verdant_strapi_uploads:/data -v "$PWD":/backup alpine tar czf /backup/uploads.tgz -C /data .
```

ส่งทั้งสองไฟล์ขึ้น VPS:

```bash
scp igenco.dump uploads.tgz root@IP_ของ_VPS:/opt/igenco/
```

(ถ้าบนเครื่อง Mac ใช้ชื่อผู้ใช้/ชื่อฐานข้อมูลอื่น ให้แก้ `-U` และ `-d` ตามจริง)

### 6.2 ที่ VPS: นำเข้าข้อมูล (ทำก่อนเปิด Strapi ครั้งแรก)

เปิดเฉพาะฐานข้อมูลก่อน:

```bash
docker compose -f docker-compose.prod.yml up -d postgres
```

นำเข้าฐานข้อมูล:

```bash
docker compose -f docker-compose.prod.yml exec -T postgres sh -c 'pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --no-owner --role="$POSTGRES_USER"' < igenco.dump
```

นำเข้ารูป:

```bash
docker compose -f docker-compose.prod.yml run --rm --no-deps -v "$PWD":/backup --entrypoint sh backend -c 'tar xzf /backup/uploads.tgz -C /app/public/uploads'
```

ข้อควรรู้:
- รหัสผ่านผู้ดูแลที่ใช้ login หน้า `/admin` ติดมากับฐานข้อมูล ใช้ email/รหัสเดิมได้เลย
- การเปลี่ยนค่า secret ใหม่ใน `.env` ไม่ทำให้ข้อมูลหาย แต่ API token เดิมที่เคยสร้างใน Strapi (ถ้ามี) จะใช้ไม่ได้ ต้องสร้างใหม่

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

## 10. เข้าหน้า admin ของ Strapi โดยตรง (เมื่อจำเป็นเท่านั้น)

หน้า admin ของ Strapi ถูกปิดจากภายนอก ถ้าต้องเข้า ให้ใช้ SSH tunnel จากเครื่องเรา:

```bash
ssh -L 1337:localhost:1337 root@IP_ของ_VPS "docker run --rm -i -p 127.0.0.1:1337:1337 --network igenco-prod_internal alpine/socat TCP-LISTEN:1337,fork TCP:backend:1337"
```

แล้วเปิด `http://localhost:1337/admin` บนเครื่องเรา (ปิด terminal เพื่อตัดการเชื่อมต่อ)

## แก้ปัญหาที่พบบ่อย

- **HTTPS ไม่ขึ้น**: DNS ยังไม่ชี้มา หรือ Cloudflare เปิดเมฆสีส้มอยู่ ดู `docker compose -f docker-compose.prod.yml logs caddy`
- **build ค้างหรือ killed**: RAM ไม่พอ เพิ่ม swap ตามข้อ 3
- **login หน้า /admin ไม่ได้**: ดู `docker compose -f docker-compose.prod.yml logs backend frontend`
