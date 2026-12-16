# เว็บไซต์ IGENCO

เว็บบริษัทและ CMS หลังบ้านใช้ **Nuxt 3, Vue 3 และ TypeScript** ในโฟลเดอร์ `frontend/` ระบบรับคำขอ API ผ่าน Nitro และอ่านเขียน PostgreSQL ผ่าน Prisma และ `pg` บนเว็บจริงใช้ Neon

[เว็บจริง](https://site.igenco.dev/) · [หน้าแอดมิน](https://site.igenco.dev/admin) · [คู่มือแอดมินฉบับสี](https://igenco-admin-guide.partedwave128.chatgpt.site) · [Draft Merge Request #4](https://gitlab.igenco.dev/devmix/igen-web/-/merge_requests/4)

## เริ่มรันบนเครื่อง

1. เปิด Docker Desktop ใช้ฐาน PostgreSQL สำหรับทดสอบ และตรวจว่าไฟล์ `.env` หรือ environment ในเครื่องไม่มี URL ของ Neon production ก่อนเริ่มเว็บ
2. ถ้าต้องกำหนดบัญชีแอดมินทดสอบ ให้คัดลอก `.env.example` เป็น `.env` แล้วตั้ง `ADMIN_EMAIL`, `ADMIN_PASSWORD` และ `ADMIN_SESSION_SECRET` สำหรับเครื่องทดสอบเอง ค่า bootstrap ใช้ตอนฐานข้อมูลยังไม่มีแอดมิน
3. จากโฟลเดอร์โปรเจกต์ รัน `docker compose up --build -d` แล้วดูสถานะด้วย `docker compose logs -f frontend`
4. เปิด [เว็บในเครื่อง](http://localhost:3001/) และ [แอดมินในเครื่อง](http://localhost:3001/admin) พอร์ตเริ่มต้นเป็น 3001 เว้นแต่ตั้ง `FRONTEND_PORT` ไว้ต่างกัน
5. หากต้องการตรวจ build แยกจาก Docker Compose ให้เข้า `frontend` แล้วรัน `npm ci` ตามด้วย `npm run build` โดยใช้ Node และ Linux ตามอิมเมจของโปรเจกต์หาก Windows บล็อก native binding ของ Nuxt

## จุดเริ่มต้นเมื่อได้รับงานแก้

| งาน | เริ่มที่ | การไหลของข้อมูล |
|---|---|---|
| หน้าเว็บและการนำทาง | [pages](frontend/pages), [AppHeader.vue](frontend/components/AppHeader.vue) | เส้นทาง Nuxt → คอมโพเนนต์ → API สาธารณะ |
| หลังบ้านและเมนู | [admin/index.vue](frontend/pages/admin/index.vue), [AdminSidebar.vue](frontend/components/AdminSidebar.vue) | query `tab` → หน้าจัดการหรือเอดิเตอร์ → API แอดมิน |
| ข่าวและสินค้า | [useStrapiContent.ts](frontend/composables/useStrapiContent.ts), [admin/collection](frontend/server/api/admin/collection) | หน้าเว็บอ่าน `/api/news-articles` หรือ `/api/products` หลังบ้านเขียนผ่าน `/api/admin/collection/[uid]` |
| หน้าปก โลโก้ และป๊อปอัป | [SiteCoverEditor.vue](frontend/components/SiteCoverEditor.vue), [siteCover.ts](frontend/shared/siteCover.ts) | หลังบ้านบันทึกผ่าน `/api/admin/site-cover` → ข้อมูล JSON ใน `CmsCustomPage` → หน้าแรกอ่าน `/api/site-cover` |
| ตัวอย่างหน้าปก | [cover-preview.vue](frontend/pages/admin/cover-preview.vue), [HomePopup.vue](frontend/components/HomePopup.vue) | เอดิเตอร์ส่งข้อมูลร่างผ่าน `postMessage` ใน origin เดียวกัน ตัวอย่างและหน้าแรกใช้คอมโพเนนต์ป๊อปอัปเดียวกัน |
| รูปที่อัปโหลด | [upload.post.ts](frontend/server/api/admin/upload.post.ts), [media](frontend/server/api/media) | หลังบ้านอัปโหลดผ่าน `/api/admin/upload` → เก็บใน `CmsMediaFile` → เว็บอ่านผ่าน `/api/media/[id]` |
| บัญชีและสิทธิ์ | [auth.ts](frontend/server/utils/auth.ts), [admin API](frontend/server/api/admin) | ล็อกอินด้วยบัญชีหรือ Google OAuth → session cookie → ตัวตรวจสิทธิ์ใน API |
| ข้อความลูกค้า | [inquiries.post.ts](frontend/server/api/inquiries.post.ts), [inquiry-reply.post.ts](frontend/server/api/admin/inquiry-reply.post.ts) | แบบฟอร์มบันทึกลง PostgreSQL → หลังบ้านส่งผ่าน Resend → บันทึกเวลาตอบ |

ชื่อ `useStrapiContent` และบางชนิดข้อมูลมาจากโค้ดเดิม ปัจจุบันเส้นทางที่ใช้งานให้บริการจาก [frontend/server/api](frontend/server/api) โดยตรง

## ข้อตกลงก่อนแก้หรือปล่อยระบบ

- แก้โครงสร้างตารางโดยตรวจทั้ง [Prisma schema](frontend/prisma/schema.prisma) และ [ensureDbReady](frontend/server/utils/db.ts) เพราะเว็บสร้างตารางหรือเพิ่มคอลัมน์ตอนเริ่มใช้งานครั้งแรก ทดสอบกับฐานข้อมูลแยกก่อนปรับ production
- ป๊อปอัปเก่าเก็บรูปใน `image` ข้อมูลใหม่ใช้ `images` โดยมีตัวแปลงรองรับของเดิม เมื่อแก้ส่วนนี้ให้ลองเปิดรายการเก่ารูปเดียว รายการใหม่หลายรูป และหน้าตัวอย่างบนมือถือ
- ใช้คอมเมนต์อธิบายเหตุผลที่ตามจากโค้ดได้ยาก เช่น ข้อมูลเก่าที่ต้องรองรับ การแยกระหว่างฉบับร่างกับข้อมูลสาธารณะ และข้อกำหนดเรื่องสิทธิ์
- รันชุดทดสอบสิทธิ์ด้วย `docker compose exec frontend node --test tests/admin-permissions.test.mjs` บน Docker ที่ชี้ฐาน `postgres` ในเครื่อง ชุดนี้สร้างและลบข้อมูลทดสอบ และมีตัวตรวจฐานข้อมูลทดสอบก่อนเริ่ม
- ก่อนส่งงาน ให้ตรวจหน้าแรก สินค้า ข่าว ติดต่อ และแอดมิน ถ้าแก้การเผยแพร่ ให้ทดสอบเพิ่ม แก้ ซ่อน ลบ และกู้คืนด้วยข้อมูลทดสอบ

## รุ่นเว็บจริงและงานค้าง

- ณ วันที่ 16 ธันวาคม 2569 เว็บจริงรัน commit `375820d` จาก [branch ทีมใน GitLab](https://gitlab.igenco.dev/devmix/igen-web/-/tree/codex/igenco-website-updates-dec14) ด้วยการ deploy จาก GitLab แบบสั่งเอง ส่วน workflow อัตโนมัติที่มีอยู่รับ commit จาก `main` ของ `txnpon2/newigenco1` จึงควรตรวจทั้ง commit และต้นทางก่อนปล่อยงานครั้งถัดไป
- สำรอง Neon และตรวจว่าอ่านรายการจาก dump ได้ก่อน deploy สำเนาล่าสุดก่อนปล่อยรุ่นนี้อยู่บนเซิร์ฟเวอร์ที่ `/home/site/igenco-backups/neon-before-deploy-20261216T031450Z.dump` ขั้นตอนเดิมและการย้อนรุ่นอยู่ใน [DEPLOY-CHECKLIST.md](DEPLOY-CHECKLIST.md)
- อีเมลตอบลูกค้าต้องใช้ `RESEND_API_KEY` และ `INQUIRY_EMAIL_FROM` ฝั่งเซิร์ฟเวอร์ ทีมรอค่าผู้ส่งของบริษัท ส่วนการลืมรหัสผ่านยังไม่มีเส้นทางในรุ่นที่ตรวจ
- ประเด็นที่ควรจัดลำดับต่อจากการส่งมอบคือเอารหัส bootstrap ที่ฝังในโค้ดออก ตรวจสิทธิ์จากสถานะบัญชีปัจจุบันสำหรับ API ที่สำคัญ และป้องกันการเขียนทับเมื่อสองคนแก้หน้าปกพร้อมกัน
- `admin/index.vue` รวมหลายงานไว้ในไฟล์เดียว ถ้าจะแยกออก ให้ทยอยแยกทีละฟีเจอร์และทดสอบผ่านเมนูเดิม โดยเริ่มจากส่วนที่ต้องแก้ในงานจริง
