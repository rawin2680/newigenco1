# สคีมาฐานข้อมูล IGENCO

อ้างอิง Content Types ของ Strapi และตรวจชื่อคอลัมน์จาก PostgreSQL ในเครื่องเมื่อ 30 พฤศจิกายน 2569 เอกสารนี้เป็นแผนผังสำหรับอ่านระบบและวางแผนแก้ไข

## ภาพรวม

```mermaid
flowchart LR
    Admin["หน้าแอดมิน Nuxt"] --> Strapi["Strapi 5"]
    Web["หน้าเว็บ Nuxt"] --> Strapi
    Strapi --> DB["PostgreSQL · public"]
    Strapi --> Media["คลังสื่อ Strapi"]
```

| ตาราง | ใช้เก็บ | รูปแบบใน Strapi |
| --- | --- | --- |
| `products` | การ์ดสินค้า หมวด รูปปก ลิงก์ และเนื้อหาหน้ารายละเอียด | หลายรายการ มีฉบับร่างและฉบับเผยแพร่ |
| `news_articles` | การ์ดข่าว รูปปก เนื้อหาข่าว ผู้เขียน และ SEO | หลายรายการ มีฉบับร่างและฉบับเผยแพร่ |
| `portfolio_cases` | ผลงาน iGenQ หน่วยงาน สถานที่ รูป และรายละเอียดการติดตั้ง | หลายรายการ มีฉบับร่างและฉบับเผยแพร่ |
| `contact_pages` | ที่อยู่ แผนที่ โทรศัพท์ อีเมล และตัวเลือกแบบฟอร์มติดต่อ | Single Type |
| `inquiries` | ข้อความจากลูกค้า สถานะติดตาม และบันทึกแอดมิน | หลายรายการ |
| `capabilities`, `cases` | ข้อมูลความสามารถและกรณีศึกษาที่มีสคีมาอยู่ในระบบ | หลายรายการ มีฉบับร่างและฉบับเผยแพร่ |
| `files`, `files_related_mph` | ข้อมูลไฟล์ใน Media Library และการเชื่อมไฟล์กับรายการ | Strapi Upload Plugin |
| `admin_users` | บัญชีผู้ดูแล Strapi และตัวอ้างอิงผู้สร้าง/ผู้แก้ไข | ตารางที่ Strapi จัดการ |

## แผนผังข้อมูลหลัก

### แหล่งข้อมูลข่าวในแต่ละสภาพแวดล้อม

```mermaid
flowchart LR
    subgraph Local["เครื่องพัฒนา"]
        LA["IGENCO Admin · localhost:3000"] -->|Nuxt Admin API| LS["Strapi · localhost:1337"]
        LS --> LD[("PostgreSQL ใน Docker Compose")]
    end
    subgraph Production["ระบบออนไลน์"]
        PA["IGENCO Admin · Vercel /admin"] -->|Nuxt Admin API| PS["Strapi บน Railway"]
        PW["เว็บไซต์ Vercel"] -->|Public API · ข่าวเผยแพร่| PS
        PS -.-> PD[("ฐานข้อมูล production · รอยืนยัน instance")]
    end
```

ค่าที่กำหนด Strapi ของแต่ละ Nuxt deployment คือ `NUXT_PUBLIC_STRAPI_URL` จากการตรวจครั้งล่าสุด API สาธารณะของ Strapi ในเครื่องคืนข่าวเผยแพร่ 5 รายการ ส่วน Railway คืน 4 รายการ ตัวเลขนี้เป็นผลตรวจ ณ เวลานั้น และเปลี่ยนตามการเผยแพร่ข่าว

### จากฉบับร่างถึงหน้าเว็บ

1. IGENCO Admin ส่งคำขอสร้างหรือแก้ไขไปยัง Nuxt Admin API ซึ่งส่งต่อให้ Strapi Content Manager ตามสิทธิ์ของบัญชีที่เข้าสู่ระบบ
2. Strapi ใช้ `documentId` ใน API และ `document_id` ใน PostgreSQL เพื่ออ้างอิงข่าวเดียวกันข้ามฉบับร่างกับฉบับเผยแพร่ แต่ละแถวมี `id` ของตัวเอง
3. เมื่อผู้มีสิทธิ์กดเผยแพร่ ฉบับเผยแพร่จะถูกส่งผ่าน `/api/news-articles` ให้เว็บไซต์นำไปแสดง การถอนเผยแพร่จะนำข่าวออกจากผลลัพธ์สาธารณะ โดยยังมีฉบับร่างใน CMS

ไฟล์อ้างอิง [ฟอร์มแอดมิน](frontend/pages/admin/index.vue) · [การเชื่อม Strapi ฝั่งแอดมิน](frontend/server/utils/strapiAdmin.ts) · [API ข่าวฝั่งเว็บไซต์](frontend/composables/useStrapiContent.ts)

### ตารางและคีย์ที่เกี่ยวข้อง

แผนผังแสดงเฉพาะคอลัมน์ที่ใช้ติดตามงานบ่อย เส้นไปยังตารางสื่อแสดงความสัมพันธ์เชิงตรรกะ โดย Strapi ใช้ `related_type`, `related_id` และ `field` ระบุเจ้าของไฟล์ ชื่อประเภทอย่าง `json` ในแผนผังหมายถึงข้อมูล JSON ในระดับแอป

```mermaid
erDiagram
    products {
        int id PK
        string document_id
        string name
        string slug
        string category
        text short_desc
        int sort_order
        json blocks
        timestamp published_at
    }
    news_articles {
        int id PK
        string document_id
        string title
        string category
        string date_text
        text excerpt
        json detail
        int sort_order
        timestamp published_at
    }
    portfolio_cases {
        int id PK
        string document_id
        string client_name
        string category
        text description
        json results
    }
    contact_pages {
        int id PK
        string document_id
        text address
        json phones
        json emails
        json topic_options
    }
    inquiries {
        int id PK
        string document_id
        string name
        string email
        text project_summary
        string follow_up_status
        text admin_note
    }
    files {
        int id PK
        string name
        string mime
        string url
    }
    files_related_mph {
        int id PK
        int file_id
        int related_id
        string related_type
        string field
    }
    files ||--o{ files_related_mph : "file_id"
    products ||..o{ files_related_mph : "รูปปกสินค้า"
    news_articles ||..o{ files_related_mph : "รูปปกข่าว"
    portfolio_cases ||..o{ files_related_mph : "รูปผลงาน"
```

## วิธีอ่านข้อมูล

- **สินค้า** ใช้ `name` และ `short_desc` บนการ์ด ใช้ `slug` ระบุหน้ารายละเอียด และใช้ `blocks` เก็บหัวข้อ ข้อความ และรูปตามลำดับ ชื่อบนหน้ารายละเอียดอยู่ในบล็อก `hero` จึงตั้งแยกจากชื่อการ์ดได้
- **ข่าว** ใช้ `title` และ `excerpt` บนการ์ด ฟอร์มข่าวปัจจุบันเก็บบล็อกและข้อมูล URL/SEO ใน `detail.newsEditor` และเก็บชื่อหน้ารายละเอียดแยกใน `detail.detailHeading` คอลัมน์ `slug`, `blocks` และ SEO ระดับตารางยังอ่านได้สำหรับข้อมูลรูปแบบเดิม
- **รูปภาพ** รูปปกที่เลือกผ่าน Media Library ใช้ตารางเชื่อม ส่วนรูปในบล็อกอาจเก็บ URL หรือตัวอ้างอิงไฟล์ใน JSON เช่น `/images/products/…` หรือ `/uploads/…`
- **สถานะเผยแพร่** ใช้ `document_id` อ้างรายการเดียวกันข้ามฉบับร่างและฉบับเผยแพร่ ใช้ `id` อ้างแถวในฐานข้อมูล และให้หน้าเว็บอ่านฉบับเผยแพร่ผ่าน Strapi
- **หมวดหมู่และข้อความติดต่อ** หมวดสินค้า ข่าว และผลงานเก็บเป็นข้อความ ข้อความติดต่อเก็บแยกใน `inquiries` ตามสคีมาปัจจุบัน

## เริ่มแก้สคีมาอย่างไร

1. ระบุว่าจะเพิ่มข้อมูลให้สินค้า ข่าว ผลงาน หรือหน้าติดต่อ แล้วเปิด `schema.json` ของ Content Type นั้นใน `backend/src/api` ใช้ [สคีมาสินค้า](backend/src/api/product/content-types/product/schema.json) และ [สคีมาข่าว](backend/src/api/news-article/content-types/news-article/schema.json) เป็นตัวอย่าง
2. ถ้าเป็นฟิลด์ใหม่ ให้กำหนดชนิดข้อมูลและตัดสินใจว่าข้อมูลเดิมที่ยังไม่มีค่านี้จะทำงานอย่างไร เพิ่มแบบไม่บังคับก่อนเมื่อช่วยให้รายการเดิมยังใช้งานได้
3. สำรองฐานข้อมูลก่อนลองปรับในเครื่อง แล้วตรวจตั้งแต่หน้าแอดมิน บันทึกฉบับร่าง เผยแพร่ จนถึงหน้าเว็บอ่านค่าใหม่ได้
4. ให้ Strapi จัดการตารางตาม Content Types ไฟล์ [01-init.sql](database/init/01-init.sql) ใช้เตรียม PostgreSQL เมื่อสร้างฐานข้อมูลครั้งแรก

ตัวอย่างอ่านชื่อคอลัมน์ของตารางสินค้าใน PostgreSQL

```sql
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'products'
ORDER BY ordinal_position;
```
