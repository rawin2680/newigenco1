# คู่มือการ Deploy, เก็บไฟล์อัปโหลดถาวร (`UPLOAD_DIR`) และ Backup ระบบ IGENCO

## 1. การตั้งค่า `UPLOAD_DIR` บนเซิร์ฟเวอร์ (PM2)
- ระบบเก็บรูปและเอกสารอัปโหลดไว้บนดิสก์ถาวรที่ `UPLOAD_DIR` (ห้ามวางไว้ในโฟลเดอร์ release ที่ถูกลบ/สร้างใหม่ตอน deploy)
- บนเซิร์ฟเวอร์ `site@103.13.30.113`:
  - `UPLOAD_DIR=/home/site/igenco-uploads` (กำหนดใน `~/.config/igenco/mariadb.env`)
  - สิทธิ์โฟลเดอร์ `0750` และไฟล์ที่อัปโหลด `0640` โดย user `site` (ผู้รัน PM2) เป็นเจ้าของ
  - > **ข้อควรรู้:** สถาปัตยกรรมเก็บไฟล์บนดิสก์ถาวรนี้ใช้ได้กับเซิร์ฟเวอร์ PM2 / Docker Volume เท่านั้น **ไม่สามารถ** นำไปรันบน Vercel หรือ Serverless ที่ไม่มีดิสก์ถาวรได้

## 2. การย้ายรูปเก่าจาก DB `data` ลงดิสก์ (ปลอดภัย 2 ขั้นตอน)
1. **ตรวจสอบก่อนย้าย (Dry-run ค่าเริ่มต้น):**
   ```bash
   node --env-file="$HOME/.config/igenco/mariadb.env" scripts/migrate-media-to-disk.mjs
   ```
2. **ย้ายไฟล์ลงดิสก์พร้อมตรวจ SHA-256 (ยังไม่ลบ `data` ใน DB):**
   ```bash
   node --env-file="$HOME/.config/igenco/mariadb.env" scripts/migrate-media-to-disk.mjs --apply
   ```
3. **ล้างคอลัมน์ `data` หลังตรวจสอบหน้าเว็บครบแล้ว (ตรวจ hash ซ้ำ + `OPTIMIZE TABLE`):**
   ```bash
   node --env-file="$HOME/.config/igenco/mariadb.env" scripts/migrate-media-to-disk.mjs --purge-data
   ```
   *(สคริปต์จะข้ามรูปโปรไฟล์แอดมินที่ขึ้นต้นด้วย `igenco:admin-avatar:` ไว้ใน DB ตามปกติ)*

## 3. สคริปต์ Backup ประจำวัน (ฐานข้อมูล + `UPLOAD_DIR`)
ควรตั้ง `cron` รายวันเพื่อสำรองทั้งฐานข้อมูล MariaDB `site` และโฟลเดอร์ `/home/site/igenco-uploads` คู่กัน และคัดลอกออกนอกเซิร์ฟเวอร์:
```bash
#!/usr/bin/env bash
set -euo pipefail
stamp=$(date +%F)
backup_dir="$HOME/igenco-backups/$stamp"
mkdir -p "$backup_dir"
mysqldump --single-transaction --routines --triggers site | gzip -c > "$backup_dir/site-$stamp.sql.gz"
tar -czf "$backup_dir/uploads-$stamp.tar.gz" -C /home/site igenco-uploads
```

## 4. ความปลอดภัย phpMyAdmin
- ไม่ควรเปิด `/phpmyadmin` แบบสาธารณะโดยไม่จำกัดสิทธิ์ แนะนำให้จำกัดเฉพาะ IP ที่ใช้งานผ่าน Nginx (`allow <IP>; deny all;`), ใส่ HTTP Basic Auth ชั้นที่สอง หรือปิด alias เมื่อไม่ใช้งาน
