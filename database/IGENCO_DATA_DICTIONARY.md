# พจนานุกรมฐานข้อมูล IGENCO

อ้างอิง PostgreSQL schema `public` จาก [SQL ที่ส่งออกจากเครื่องพัฒนา](igenco-schema.sql) ใช้เทียบกับ [ผังโทนเข้ม](igenco-schema-map.html) และ [ภาพรวมระบบ](../DATABASE_SCHEMA.md) สคีมาจริงบน Railway ต้องตรวจจากฐานข้อมูลที่ Railway ใช้งานอีกครั้ง

**48 ตาราง · 480 คอลัมน์ · 48 Primary Keys · 80 Foreign Keys · 16 Unique Constraints · 127 ดัชนีที่ประกาศด้วย CREATE INDEX**

## เว็บ IGENCO ต้องเก็บอะไรบ้าง

| ข้อมูล | ตารางที่ใช้อยู่ | ผู้ใช้งานและหน้าที่ |
| --- | --- | --- |
| ข่าว | [news_articles](#news_articles) | ทีมงานเขียนและเผยแพร่ เว็บไซต์อ่านฉบับเผยแพร่ |
| สินค้าและบริการ | [products](#products) | ทีมงานแก้แคตตาล็อกและหน้ารายละเอียด |
| ผลงาน | [portfolio_cases](#portfolio_cases) | เก็บข้อมูลเคสและผลการติดตั้ง |
| หน้าติดต่อและข้อความลูกค้า | [contact_pages](#contact_pages), [inquiries](#inquiries) | เว็บอ่านข้อมูลบริษัทและส่งข้อความ พนักงานติดตามเรื่องจากแอดมิน |
| รูปและไฟล์ | [files](#files), [files_related_mph](#files_related_mph), [upload_folders](#upload_folders) | คลังสื่อเก็บข้อมูลไฟล์และการเชื่อมกับรายการ |
| ผู้ดูแลและสิทธิ์ | [admin_users](#admin_users), [admin_roles](#admin_roles), [admin_permissions](#admin_permissions), [strapi_sessions](#strapi_sessions) | Strapi จัดการบัญชีพนักงาน บทบาท สิทธิ์ และเซสชัน |

### สิ่งที่ต้องยืนยันสำหรับระบบออนไลน์

- **ฐานข้อมูลและสื่อ** ยืนยันว่าบริการ Strapi บน Railway ผูกกับฐานข้อมูล production ที่ตั้งใจใช้ ตรวจว่าที่เก็บรูปอยู่ต่อได้เมื่อ deploy ใหม่ และลองกู้คืนทั้งฐานข้อมูลและรูปในสภาพแวดล้อมทดสอบ
- **สิทธิ์และข้อมูลลูกค้า** ตรวจด้วยบัญชีพนักงานว่าใครสร้าง แก้ไข เผยแพร่ ลบ และอ่านข้อความลูกค้าได้ กำหนดผู้รับผิดชอบและระยะเวลาเก็บข้อมูลติดต่อ
- **ความถูกต้องของข่าวและสินค้า** ใช้ documentId ของ Strapi สำหรับระบุเอกสาร เมื่อย้ายข้ามฐานข้อมูลให้ตรวจรหัส URL เดิมและรูปประกอบก่อน คงพฤติกรรมฉบับร่างและฉบับเผยแพร่
- **ค้นหาและประสิทธิภาพ** วัดคำค้นที่เว็บใช้จริงก่อนเพิ่ม Index ตรวจ pagination ของหน้าข่าวและหน้าแอดมิน
- **ขยายเมื่อมีความต้องการ** แยกหมวดหมู่เป็นตารางเมื่อทีมต้องจัดการชื่อ ลำดับ หรือคำแปลจากที่เดียว พิจารณาเพิ่มประวัติเหตุการณ์เมื่อมีข้อกำหนดว่าต้องย้อนดูว่าใครทำอะไรและเมื่อใด

### วิธีอ่านพจนานุกรม

- Nullable หมายถึง PostgreSQL ยอมให้คอลัมน์เป็น NULL ตามคำนิยามใน SQL กฎ Required ของฟอร์มหรือ Strapi อาจเข้มกว่า
- ดัชนีที่ PostgreSQL สร้างให้ Primary Key และ Unique Constraint แสดงผ่านหัวข้อข้อบังคับแล้ว
- ความสัมพันธ์สื่อของ Strapi ใช้ related_type, related_id และ field ระบุเจ้าของไฟล์ตามชนิดรายการ ส่วน file_id มี Foreign Key จริง
- ตารางระบบของ Strapi ระบุโครงสร้างอย่างเดียว การมีตารางใน SQL ยังไม่ยืนยันว่าฟีเจอร์ของตารางนั้นเปิดใช้งานจริง

## สารบัญตาราง

- [admin_permissions](#admin_permissions)
- [admin_permissions_api_token_lnk](#admin_permissions_api_token_lnk)
- [admin_permissions_role_lnk](#admin_permissions_role_lnk)
- [admin_roles](#admin_roles)
- [admin_users](#admin_users)
- [admin_users_roles_lnk](#admin_users_roles_lnk)
- [capabilities](#capabilities)
- [cases](#cases)
- [contact_pages](#contact_pages)
- [files](#files)
- [files_folder_lnk](#files_folder_lnk)
- [files_related_mph](#files_related_mph)
- [i18n_locale](#i18n_locale)
- [inquiries](#inquiries)
- [news_articles](#news_articles)
- [portfolio_cases](#portfolio_cases)
- [products](#products)
- [strapi_ai_localization_jobs](#strapi_ai_localization_jobs)
- [strapi_ai_metadata_jobs](#strapi_ai_metadata_jobs)
- [strapi_api_token_permissions](#strapi_api_token_permissions)
- [strapi_api_token_permissions_token_lnk](#strapi_api_token_permissions_token_lnk)
- [strapi_api_tokens](#strapi_api_tokens)
- [strapi_api_tokens_admin_user_owner_lnk](#strapi_api_tokens_admin_user_owner_lnk)
- [strapi_core_store_settings](#strapi_core_store_settings)
- [strapi_database_schema](#strapi_database_schema)
- [strapi_history_versions](#strapi_history_versions)
- [strapi_migrations](#strapi_migrations)
- [strapi_migrations_internal](#strapi_migrations_internal)
- [strapi_release_actions](#strapi_release_actions)
- [strapi_release_actions_release_lnk](#strapi_release_actions_release_lnk)
- [strapi_releases](#strapi_releases)
- [strapi_sessions](#strapi_sessions)
- [strapi_transfer_token_permissions](#strapi_transfer_token_permissions)
- [strapi_transfer_token_permissions_token_lnk](#strapi_transfer_token_permissions_token_lnk)
- [strapi_transfer_tokens](#strapi_transfer_tokens)
- [strapi_webhooks](#strapi_webhooks)
- [strapi_workflows](#strapi_workflows)
- [strapi_workflows_stage_required_to_publish_lnk](#strapi_workflows_stage_required_to_publish_lnk)
- [strapi_workflows_stages](#strapi_workflows_stages)
- [strapi_workflows_stages_permissions_lnk](#strapi_workflows_stages_permissions_lnk)
- [strapi_workflows_stages_workflow_lnk](#strapi_workflows_stages_workflow_lnk)
- [up_permissions](#up_permissions)
- [up_permissions_role_lnk](#up_permissions_role_lnk)
- [up_roles](#up_roles)
- [up_users](#up_users)
- [up_users_role_lnk](#up_users_role_lnk)
- [upload_folders](#upload_folders)
- [upload_folders_parent_lnk](#upload_folders_parent_lnk)

## admin_permissions

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.admin_permissions_id_seq'::regclass)` |
| `document_id` | `character varying(255)` | ได้ | — |
| `action` | `character varying(255)` | ได้ | — |
| `action_parameters` | `jsonb` | ได้ | — |
| `subject` | `character varying(255)` | ได้ | — |
| `properties` | `jsonb` | ได้ | — |
| `conditions` | `jsonb` | ได้ | — |
| `created_at` | `timestamp(6) without time zone` | ได้ | — |
| `updated_at` | `timestamp(6) without time zone` | ได้ | — |
| `published_at` | `timestamp(6) without time zone` | ได้ | — |
| `created_by_id` | `integer` | ได้ | — |
| `updated_by_id` | `integer` | ได้ | — |
| `locale` | `character varying(255)` | ได้ | — |

**ข้อบังคับของตาราง**

- `admin_permissions_pkey` `PRIMARY KEY (id)`
- `admin_permissions_created_by_id_fk` `FOREIGN KEY (created_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`
- `admin_permissions_updated_by_id_fk` `FOREIGN KEY (updated_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX admin_permissions_created_by_id_fk ON public.admin_permissions USING btree (created_by_id);`
- `CREATE INDEX admin_permissions_documents_idx ON public.admin_permissions USING btree (document_id, locale, published_at);`
- `CREATE INDEX admin_permissions_updated_by_id_fk ON public.admin_permissions USING btree (updated_by_id);`

## admin_permissions_api_token_lnk

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.admin_permissions_api_token_lnk_id_seq'::regclass)` |
| `permission_id` | `integer` | ได้ | — |
| `api_token_id` | `integer` | ได้ | — |
| `permission_ord` | `double precision` | ได้ | — |

**ข้อบังคับของตาราง**

- `admin_permissions_api_token_lnk_pkey` `PRIMARY KEY (id)`
- `admin_permissions_api_token_lnk_uq` `UNIQUE (permission_id, api_token_id)`
- `admin_permissions_api_token_lnk_fk` `FOREIGN KEY (permission_id) REFERENCES public.admin_permissions(id) ON DELETE CASCADE`
- `admin_permissions_api_token_lnk_ifk` `FOREIGN KEY (api_token_id) REFERENCES public.strapi_api_tokens(id) ON DELETE CASCADE`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX admin_permissions_api_token_lnk_fk ON public.admin_permissions_api_token_lnk USING btree (permission_id);`
- `CREATE INDEX admin_permissions_api_token_lnk_ifk ON public.admin_permissions_api_token_lnk USING btree (api_token_id);`
- `CREATE INDEX admin_permissions_api_token_lnk_oifk ON public.admin_permissions_api_token_lnk USING btree (permission_ord);`

## admin_permissions_role_lnk

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.admin_permissions_role_lnk_id_seq'::regclass)` |
| `permission_id` | `integer` | ได้ | — |
| `role_id` | `integer` | ได้ | — |
| `permission_ord` | `double precision` | ได้ | — |

**ข้อบังคับของตาราง**

- `admin_permissions_role_lnk_pkey` `PRIMARY KEY (id)`
- `admin_permissions_role_lnk_uq` `UNIQUE (permission_id, role_id)`
- `admin_permissions_role_lnk_fk` `FOREIGN KEY (permission_id) REFERENCES public.admin_permissions(id) ON DELETE CASCADE`
- `admin_permissions_role_lnk_ifk` `FOREIGN KEY (role_id) REFERENCES public.admin_roles(id) ON DELETE CASCADE`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX admin_permissions_role_lnk_fk ON public.admin_permissions_role_lnk USING btree (permission_id);`
- `CREATE INDEX admin_permissions_role_lnk_ifk ON public.admin_permissions_role_lnk USING btree (role_id);`
- `CREATE INDEX admin_permissions_role_lnk_oifk ON public.admin_permissions_role_lnk USING btree (permission_ord);`

## admin_roles

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.admin_roles_id_seq'::regclass)` |
| `document_id` | `character varying(255)` | ได้ | — |
| `name` | `character varying(255)` | ได้ | — |
| `code` | `character varying(255)` | ได้ | — |
| `description` | `character varying(255)` | ได้ | — |
| `created_at` | `timestamp(6) without time zone` | ได้ | — |
| `updated_at` | `timestamp(6) without time zone` | ได้ | — |
| `published_at` | `timestamp(6) without time zone` | ได้ | — |
| `created_by_id` | `integer` | ได้ | — |
| `updated_by_id` | `integer` | ได้ | — |
| `locale` | `character varying(255)` | ได้ | — |

**ข้อบังคับของตาราง**

- `admin_roles_pkey` `PRIMARY KEY (id)`
- `admin_roles_created_by_id_fk` `FOREIGN KEY (created_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`
- `admin_roles_updated_by_id_fk` `FOREIGN KEY (updated_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX admin_roles_created_by_id_fk ON public.admin_roles USING btree (created_by_id);`
- `CREATE INDEX admin_roles_documents_idx ON public.admin_roles USING btree (document_id, locale, published_at);`
- `CREATE INDEX admin_roles_updated_by_id_fk ON public.admin_roles USING btree (updated_by_id);`

## admin_users

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.admin_users_id_seq'::regclass)` |
| `document_id` | `character varying(255)` | ได้ | — |
| `firstname` | `character varying(255)` | ได้ | — |
| `lastname` | `character varying(255)` | ได้ | — |
| `username` | `character varying(255)` | ได้ | — |
| `email` | `character varying(255)` | ได้ | — |
| `password` | `character varying(255)` | ได้ | — |
| `reset_password_token` | `character varying(255)` | ได้ | — |
| `reset_password_token_expires_at` | `timestamp(6) without time zone` | ได้ | — |
| `registration_token` | `character varying(255)` | ได้ | — |
| `is_active` | `boolean` | ได้ | — |
| `blocked` | `boolean` | ได้ | — |
| `prefered_language` | `character varying(255)` | ได้ | — |
| `created_at` | `timestamp(6) without time zone` | ได้ | — |
| `updated_at` | `timestamp(6) without time zone` | ได้ | — |
| `published_at` | `timestamp(6) without time zone` | ได้ | — |
| `created_by_id` | `integer` | ได้ | — |
| `updated_by_id` | `integer` | ได้ | — |
| `locale` | `character varying(255)` | ได้ | — |

**ข้อบังคับของตาราง**

- `admin_users_pkey` `PRIMARY KEY (id)`
- `admin_users_created_by_id_fk` `FOREIGN KEY (created_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`
- `admin_users_updated_by_id_fk` `FOREIGN KEY (updated_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX admin_users_created_by_id_fk ON public.admin_users USING btree (created_by_id);`
- `CREATE INDEX admin_users_documents_idx ON public.admin_users USING btree (document_id, locale, published_at);`
- `CREATE INDEX admin_users_updated_by_id_fk ON public.admin_users USING btree (updated_by_id);`

## admin_users_roles_lnk

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.admin_users_roles_lnk_id_seq'::regclass)` |
| `user_id` | `integer` | ได้ | — |
| `role_id` | `integer` | ได้ | — |
| `role_ord` | `double precision` | ได้ | — |
| `user_ord` | `double precision` | ได้ | — |

**ข้อบังคับของตาราง**

- `admin_users_roles_lnk_pkey` `PRIMARY KEY (id)`
- `admin_users_roles_lnk_uq` `UNIQUE (user_id, role_id)`
- `admin_users_roles_lnk_fk` `FOREIGN KEY (user_id) REFERENCES public.admin_users(id) ON DELETE CASCADE`
- `admin_users_roles_lnk_ifk` `FOREIGN KEY (role_id) REFERENCES public.admin_roles(id) ON DELETE CASCADE`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX admin_users_roles_lnk_fk ON public.admin_users_roles_lnk USING btree (user_id);`
- `CREATE INDEX admin_users_roles_lnk_ifk ON public.admin_users_roles_lnk USING btree (role_id);`
- `CREATE INDEX admin_users_roles_lnk_ofk ON public.admin_users_roles_lnk USING btree (role_ord);`
- `CREATE INDEX admin_users_roles_lnk_oifk ON public.admin_users_roles_lnk USING btree (user_ord);`

## capabilities

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.capabilities_id_seq'::regclass)` |
| `document_id` | `character varying(255)` | ได้ | — |
| `code` | `character varying(255)` | ได้ | — |
| `title` | `character varying(255)` | ได้ | — |
| `description` | `text` | ได้ | — |
| `tags` | `jsonb` | ได้ | — |
| `arch_layer` | `character varying(255)` | ได้ | — |
| `icon` | `character varying(255)` | ได้ | — |
| `is_highlighted` | `boolean` | ได้ | — |
| `created_at` | `timestamp(6) without time zone` | ได้ | — |
| `updated_at` | `timestamp(6) without time zone` | ได้ | — |
| `published_at` | `timestamp(6) without time zone` | ได้ | — |
| `created_by_id` | `integer` | ได้ | — |
| `updated_by_id` | `integer` | ได้ | — |
| `locale` | `character varying(255)` | ได้ | — |

**ข้อบังคับของตาราง**

- `capabilities_pkey` `PRIMARY KEY (id)`
- `capabilities_created_by_id_fk` `FOREIGN KEY (created_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`
- `capabilities_updated_by_id_fk` `FOREIGN KEY (updated_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX capabilities_created_by_id_fk ON public.capabilities USING btree (created_by_id);`
- `CREATE INDEX capabilities_documents_idx ON public.capabilities USING btree (document_id, locale, published_at);`
- `CREATE INDEX capabilities_updated_by_id_fk ON public.capabilities USING btree (updated_by_id);`

## cases

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.cases_id_seq'::regclass)` |
| `document_id` | `character varying(255)` | ได้ | — |
| `case_number` | `character varying(255)` | ได้ | — |
| `sector` | `character varying(255)` | ได้ | — |
| `title` | `character varying(255)` | ได้ | — |
| `description` | `text` | ได้ | — |
| `metric` | `character varying(255)` | ได้ | — |
| `metric_label` | `character varying(255)` | ได้ | — |
| `year` | `character varying(255)` | ได้ | — |
| `is_cta` | `boolean` | ได้ | — |
| `created_at` | `timestamp(6) without time zone` | ได้ | — |
| `updated_at` | `timestamp(6) without time zone` | ได้ | — |
| `published_at` | `timestamp(6) without time zone` | ได้ | — |
| `created_by_id` | `integer` | ได้ | — |
| `updated_by_id` | `integer` | ได้ | — |
| `locale` | `character varying(255)` | ได้ | — |

**ข้อบังคับของตาราง**

- `cases_pkey` `PRIMARY KEY (id)`
- `cases_created_by_id_fk` `FOREIGN KEY (created_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`
- `cases_updated_by_id_fk` `FOREIGN KEY (updated_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX cases_created_by_id_fk ON public.cases USING btree (created_by_id);`
- `CREATE INDEX cases_documents_idx ON public.cases USING btree (document_id, locale, published_at);`
- `CREATE INDEX cases_updated_by_id_fk ON public.cases USING btree (updated_by_id);`

## contact_pages

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.contact_pages_id_seq'::regclass)` |
| `document_id` | `character varying(255)` | ได้ | — |
| `badge` | `character varying(255)` | ได้ | — |
| `heading_main` | `character varying(255)` | ได้ | — |
| `heading_highlight` | `character varying(255)` | ได้ | — |
| `intro` | `text` | ได้ | — |
| `channels_title` | `character varying(255)` | ได้ | — |
| `phones_label` | `character varying(255)` | ได้ | — |
| `phones` | `jsonb` | ได้ | — |
| `emails_label` | `character varying(255)` | ได้ | — |
| `emails` | `jsonb` | ได้ | — |
| `office_hours_title` | `character varying(255)` | ได้ | — |
| `office_hours` | `text` | ได้ | — |
| `location_title` | `character varying(255)` | ได้ | — |
| `location_subtitle` | `character varying(255)` | ได้ | — |
| `address` | `text` | ได้ | — |
| `map_url` | `character varying(255)` | ได้ | — |
| `directions_url` | `character varying(255)` | ได้ | — |
| `trust_badges` | `jsonb` | ได้ | — |
| `form_title` | `character varying(255)` | ได้ | — |
| `form_subtitle` | `text` | ได้ | — |
| `topic_options` | `jsonb` | ได้ | — |
| `seo_title` | `character varying(255)` | ได้ | — |
| `seo_description` | `text` | ได้ | — |
| `created_at` | `timestamp(6) without time zone` | ได้ | — |
| `updated_at` | `timestamp(6) without time zone` | ได้ | — |
| `published_at` | `timestamp(6) without time zone` | ได้ | — |
| `created_by_id` | `integer` | ได้ | — |
| `updated_by_id` | `integer` | ได้ | — |
| `locale` | `character varying(255)` | ได้ | — |

**ข้อบังคับของตาราง**

- `contact_pages_pkey` `PRIMARY KEY (id)`
- `contact_pages_created_by_id_fk` `FOREIGN KEY (created_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`
- `contact_pages_updated_by_id_fk` `FOREIGN KEY (updated_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX contact_pages_created_by_id_fk ON public.contact_pages USING btree (created_by_id);`
- `CREATE INDEX contact_pages_documents_idx ON public.contact_pages USING btree (document_id, locale, published_at);`
- `CREATE INDEX contact_pages_updated_by_id_fk ON public.contact_pages USING btree (updated_by_id);`

## files

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.files_id_seq'::regclass)` |
| `document_id` | `character varying(255)` | ได้ | — |
| `name` | `character varying(255)` | ได้ | — |
| `alternative_text` | `text` | ได้ | — |
| `caption` | `text` | ได้ | — |
| `focal_point` | `jsonb` | ได้ | — |
| `width` | `integer` | ได้ | — |
| `height` | `integer` | ได้ | — |
| `formats` | `jsonb` | ได้ | — |
| `hash` | `character varying(255)` | ได้ | — |
| `ext` | `character varying(255)` | ได้ | — |
| `mime` | `character varying(255)` | ได้ | — |
| `size` | `numeric(10,2)` | ได้ | — |
| `url` | `text` | ได้ | — |
| `preview_url` | `text` | ได้ | — |
| `provider` | `character varying(255)` | ได้ | — |
| `provider_metadata` | `jsonb` | ได้ | — |
| `folder_path` | `character varying(255)` | ได้ | — |
| `created_at` | `timestamp(6) without time zone` | ได้ | — |
| `updated_at` | `timestamp(6) without time zone` | ได้ | — |
| `published_at` | `timestamp(6) without time zone` | ได้ | — |
| `created_by_id` | `integer` | ได้ | — |
| `updated_by_id` | `integer` | ได้ | — |
| `locale` | `character varying(255)` | ได้ | — |

**ข้อบังคับของตาราง**

- `files_pkey` `PRIMARY KEY (id)`
- `files_created_by_id_fk` `FOREIGN KEY (created_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`
- `files_updated_by_id_fk` `FOREIGN KEY (updated_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX files_created_by_id_fk ON public.files USING btree (created_by_id);`
- `CREATE INDEX files_documents_idx ON public.files USING btree (document_id, locale, published_at);`
- `CREATE INDEX files_updated_by_id_fk ON public.files USING btree (updated_by_id);`
- `CREATE INDEX upload_files_created_at_index ON public.files USING btree (created_at);`
- `CREATE INDEX upload_files_ext_index ON public.files USING btree (ext);`
- `CREATE INDEX upload_files_folder_path_index ON public.files USING btree (folder_path);`
- `CREATE INDEX upload_files_name_index ON public.files USING btree (name);`
- `CREATE INDEX upload_files_size_index ON public.files USING btree (size);`
- `CREATE INDEX upload_files_updated_at_index ON public.files USING btree (updated_at);`

## files_folder_lnk

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.files_folder_lnk_id_seq'::regclass)` |
| `file_id` | `integer` | ได้ | — |
| `folder_id` | `integer` | ได้ | — |
| `file_ord` | `double precision` | ได้ | — |

**ข้อบังคับของตาราง**

- `files_folder_lnk_pkey` `PRIMARY KEY (id)`
- `files_folder_lnk_uq` `UNIQUE (file_id, folder_id)`
- `files_folder_lnk_fk` `FOREIGN KEY (file_id) REFERENCES public.files(id) ON DELETE CASCADE`
- `files_folder_lnk_ifk` `FOREIGN KEY (folder_id) REFERENCES public.upload_folders(id) ON DELETE CASCADE`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX files_folder_lnk_fk ON public.files_folder_lnk USING btree (file_id);`
- `CREATE INDEX files_folder_lnk_ifk ON public.files_folder_lnk USING btree (folder_id);`
- `CREATE INDEX files_folder_lnk_oifk ON public.files_folder_lnk USING btree (file_ord);`

## files_related_mph

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.files_related_mph_id_seq'::regclass)` |
| `file_id` | `integer` | ได้ | — |
| `related_id` | `integer` | ได้ | — |
| `related_type` | `character varying(255)` | ได้ | — |
| `field` | `character varying(255)` | ได้ | — |
| `"order"` | `double precision` | ได้ | — |

**ข้อบังคับของตาราง**

- `files_related_mph_pkey` `PRIMARY KEY (id)`
- `files_related_mph_fk` `FOREIGN KEY (file_id) REFERENCES public.files(id) ON DELETE CASCADE`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX files_related_mph_fk ON public.files_related_mph USING btree (file_id);`
- `CREATE INDEX files_related_mph_idix ON public.files_related_mph USING btree (related_id);`
- `CREATE INDEX files_related_mph_oidx ON public.files_related_mph USING btree ("order");`

## i18n_locale

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.i18n_locale_id_seq'::regclass)` |
| `document_id` | `character varying(255)` | ได้ | — |
| `name` | `character varying(255)` | ได้ | — |
| `code` | `character varying(255)` | ได้ | — |
| `created_at` | `timestamp(6) without time zone` | ได้ | — |
| `updated_at` | `timestamp(6) without time zone` | ได้ | — |
| `published_at` | `timestamp(6) without time zone` | ได้ | — |
| `created_by_id` | `integer` | ได้ | — |
| `updated_by_id` | `integer` | ได้ | — |
| `locale` | `character varying(255)` | ได้ | — |

**ข้อบังคับของตาราง**

- `i18n_locale_pkey` `PRIMARY KEY (id)`
- `i18n_locale_created_by_id_fk` `FOREIGN KEY (created_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`
- `i18n_locale_updated_by_id_fk` `FOREIGN KEY (updated_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX i18n_locale_created_by_id_fk ON public.i18n_locale USING btree (created_by_id);`
- `CREATE INDEX i18n_locale_documents_idx ON public.i18n_locale USING btree (document_id, locale, published_at);`
- `CREATE INDEX i18n_locale_updated_by_id_fk ON public.i18n_locale USING btree (updated_by_id);`

## inquiries

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.inquiries_id_seq'::regclass)` |
| `document_id` | `character varying(255)` | ได้ | — |
| `name` | `character varying(255)` | ได้ | — |
| `email` | `character varying(255)` | ได้ | — |
| `phone` | `character varying(255)` | ได้ | — |
| `project_summary` | `text` | ได้ | — |
| `blueprint_spec` | `text` | ได้ | — |
| `follow_up_status` | `character varying(255)` | ได้ | — |
| `admin_note` | `text` | ได้ | — |
| `created_at` | `timestamp(6) without time zone` | ได้ | — |
| `updated_at` | `timestamp(6) without time zone` | ได้ | — |
| `published_at` | `timestamp(6) without time zone` | ได้ | — |
| `created_by_id` | `integer` | ได้ | — |
| `updated_by_id` | `integer` | ได้ | — |
| `locale` | `character varying(255)` | ได้ | — |

**ข้อบังคับของตาราง**

- `inquiries_pkey` `PRIMARY KEY (id)`
- `inquiries_created_by_id_fk` `FOREIGN KEY (created_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`
- `inquiries_updated_by_id_fk` `FOREIGN KEY (updated_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX inquiries_created_by_id_fk ON public.inquiries USING btree (created_by_id);`
- `CREATE INDEX inquiries_documents_idx ON public.inquiries USING btree (document_id, locale, published_at);`
- `CREATE INDEX inquiries_updated_by_id_fk ON public.inquiries USING btree (updated_by_id);`

## news_articles

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.news_articles_id_seq'::regclass)` |
| `document_id` | `character varying(255)` | ได้ | — |
| `title` | `character varying(255)` | ได้ | — |
| `category` | `character varying(255)` | ได้ | — |
| `date_text` | `character varying(255)` | ได้ | — |
| `read_time` | `character varying(255)` | ได้ | — |
| `excerpt` | `text` | ได้ | — |
| `content` | `text` | ได้ | — |
| `fallback_image_url` | `character varying(255)` | ได้ | — |
| `created_at` | `timestamp(6) without time zone` | ได้ | — |
| `updated_at` | `timestamp(6) without time zone` | ได้ | — |
| `published_at` | `timestamp(6) without time zone` | ได้ | — |
| `created_by_id` | `integer` | ได้ | — |
| `updated_by_id` | `integer` | ได้ | — |
| `locale` | `character varying(255)` | ได้ | — |
| `sort_order` | `integer` | ได้ | — |
| `detail` | `jsonb` | ได้ | — |
| `slug` | `character varying(255)` | ได้ | — |
| `seo_title` | `character varying(255)` | ได้ | — |
| `seo_description` | `text` | ได้ | — |
| `blocks` | `jsonb` | ได้ | — |
| `legacy_id` | `integer` | ได้ | — |

**ข้อบังคับของตาราง**

- `news_articles_pkey` `PRIMARY KEY (id)`
- `news_articles_created_by_id_fk` `FOREIGN KEY (created_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`
- `news_articles_updated_by_id_fk` `FOREIGN KEY (updated_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX news_articles_created_by_id_fk ON public.news_articles USING btree (created_by_id);`
- `CREATE INDEX news_articles_documents_idx ON public.news_articles USING btree (document_id, locale, published_at);`
- `CREATE INDEX news_articles_updated_by_id_fk ON public.news_articles USING btree (updated_by_id);`

## portfolio_cases

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.portfolio_cases_id_seq'::regclass)` |
| `document_id` | `character varying(255)` | ได้ | — |
| `client_name` | `character varying(255)` | ได้ | — |
| `title` | `character varying(255)` | ได้ | — |
| `category` | `character varying(255)` | ได้ | — |
| `location` | `character varying(255)` | ได้ | — |
| `service_points` | `character varying(255)` | ได้ | — |
| `queue_mode` | `character varying(255)` | ได้ | — |
| `highlight` | `character varying(255)` | ได้ | — |
| `description` | `text` | ได้ | — |
| `results` | `jsonb` | ได้ | — |
| `tags` | `jsonb` | ได้ | — |
| `fallback_image_url` | `character varying(255)` | ได้ | — |
| `created_at` | `timestamp(6) without time zone` | ได้ | — |
| `updated_at` | `timestamp(6) without time zone` | ได้ | — |
| `published_at` | `timestamp(6) without time zone` | ได้ | — |
| `created_by_id` | `integer` | ได้ | — |
| `updated_by_id` | `integer` | ได้ | — |
| `locale` | `character varying(255)` | ได้ | — |

**ข้อบังคับของตาราง**

- `portfolio_cases_pkey` `PRIMARY KEY (id)`
- `portfolio_cases_created_by_id_fk` `FOREIGN KEY (created_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`
- `portfolio_cases_updated_by_id_fk` `FOREIGN KEY (updated_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX portfolio_cases_created_by_id_fk ON public.portfolio_cases USING btree (created_by_id);`
- `CREATE INDEX portfolio_cases_documents_idx ON public.portfolio_cases USING btree (document_id, locale, published_at);`
- `CREATE INDEX portfolio_cases_updated_by_id_fk ON public.portfolio_cases USING btree (updated_by_id);`

## products

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.products_id_seq'::regclass)` |
| `document_id` | `character varying(255)` | ได้ | — |
| `name` | `character varying(255)` | ได้ | — |
| `slug` | `character varying(255)` | ได้ | — |
| `category` | `character varying(255)` | ได้ | — |
| `badge` | `character varying(255)` | ได้ | — |
| `short_desc` | `text` | ได้ | — |
| `full_details` | `text` | ได้ | — |
| `features` | `jsonb` | ได้ | — |
| `fallback_image_url` | `character varying(255)` | ได้ | — |
| `detail_route` | `character varying(255)` | ได้ | — |
| `created_at` | `timestamp(6) without time zone` | ได้ | — |
| `updated_at` | `timestamp(6) without time zone` | ได้ | — |
| `published_at` | `timestamp(6) without time zone` | ได้ | — |
| `created_by_id` | `integer` | ได้ | — |
| `updated_by_id` | `integer` | ได้ | — |
| `locale` | `character varying(255)` | ได้ | — |
| `sort_order` | `integer` | ได้ | — |
| `seo_title` | `character varying(255)` | ได้ | — |
| `seo_description` | `text` | ได้ | — |
| `blocks` | `jsonb` | ได้ | — |

**ข้อบังคับของตาราง**

- `products_pkey` `PRIMARY KEY (id)`
- `products_created_by_id_fk` `FOREIGN KEY (created_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`
- `products_updated_by_id_fk` `FOREIGN KEY (updated_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX products_created_by_id_fk ON public.products USING btree (created_by_id);`
- `CREATE INDEX products_documents_idx ON public.products USING btree (document_id, locale, published_at);`
- `CREATE INDEX products_updated_by_id_fk ON public.products USING btree (updated_by_id);`

## strapi_ai_localization_jobs

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.strapi_ai_localization_jobs_id_seq'::regclass)` |
| `content_type` | `character varying(255)` | ไม่ได้ | — |
| `related_document_id` | `character varying(255)` | ไม่ได้ | — |
| `source_locale` | `character varying(255)` | ไม่ได้ | — |
| `target_locales` | `jsonb` | ไม่ได้ | — |
| `status` | `character varying(255)` | ไม่ได้ | — |
| `created_at` | `timestamp(6) without time zone` | ได้ | — |
| `updated_at` | `timestamp(6) without time zone` | ได้ | — |

**ข้อบังคับของตาราง**

- `strapi_ai_localization_jobs_pkey` `PRIMARY KEY (id)`

## strapi_ai_metadata_jobs

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.strapi_ai_metadata_jobs_id_seq'::regclass)` |
| `status` | `character varying(255)` | ไม่ได้ | — |
| `created_at` | `timestamp(6) without time zone` | ได้ | — |
| `completed_at` | `timestamp(6) without time zone` | ได้ | — |

**ข้อบังคับของตาราง**

- `strapi_ai_metadata_jobs_pkey` `PRIMARY KEY (id)`

## strapi_api_token_permissions

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.strapi_api_token_permissions_id_seq'::regclass)` |
| `document_id` | `character varying(255)` | ได้ | — |
| `action` | `character varying(255)` | ได้ | — |
| `created_at` | `timestamp(6) without time zone` | ได้ | — |
| `updated_at` | `timestamp(6) without time zone` | ได้ | — |
| `published_at` | `timestamp(6) without time zone` | ได้ | — |
| `created_by_id` | `integer` | ได้ | — |
| `updated_by_id` | `integer` | ได้ | — |
| `locale` | `character varying(255)` | ได้ | — |

**ข้อบังคับของตาราง**

- `strapi_api_token_permissions_pkey` `PRIMARY KEY (id)`
- `strapi_api_token_permissions_created_by_id_fk` `FOREIGN KEY (created_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`
- `strapi_api_token_permissions_updated_by_id_fk` `FOREIGN KEY (updated_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX strapi_api_token_permissions_created_by_id_fk ON public.strapi_api_token_permissions USING btree (created_by_id);`
- `CREATE INDEX strapi_api_token_permissions_documents_idx ON public.strapi_api_token_permissions USING btree (document_id, locale, published_at);`
- `CREATE INDEX strapi_api_token_permissions_updated_by_id_fk ON public.strapi_api_token_permissions USING btree (updated_by_id);`

## strapi_api_token_permissions_token_lnk

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.strapi_api_token_permissions_token_lnk_id_seq'::regclass)` |
| `api_token_permission_id` | `integer` | ได้ | — |
| `api_token_id` | `integer` | ได้ | — |
| `api_token_permission_ord` | `double precision` | ได้ | — |

**ข้อบังคับของตาราง**

- `strapi_api_token_permissions_token_lnk_pkey` `PRIMARY KEY (id)`
- `strapi_api_token_permissions_token_lnk_uq` `UNIQUE (api_token_permission_id, api_token_id)`
- `strapi_api_token_permissions_token_lnk_fk` `FOREIGN KEY (api_token_permission_id) REFERENCES public.strapi_api_token_permissions(id) ON DELETE CASCADE`
- `strapi_api_token_permissions_token_lnk_ifk` `FOREIGN KEY (api_token_id) REFERENCES public.strapi_api_tokens(id) ON DELETE CASCADE`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX strapi_api_token_permissions_token_lnk_fk ON public.strapi_api_token_permissions_token_lnk USING btree (api_token_permission_id);`
- `CREATE INDEX strapi_api_token_permissions_token_lnk_ifk ON public.strapi_api_token_permissions_token_lnk USING btree (api_token_id);`
- `CREATE INDEX strapi_api_token_permissions_token_lnk_oifk ON public.strapi_api_token_permissions_token_lnk USING btree (api_token_permission_ord);`

## strapi_api_tokens

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.strapi_api_tokens_id_seq'::regclass)` |
| `document_id` | `character varying(255)` | ได้ | — |
| `name` | `character varying(255)` | ได้ | — |
| `description` | `character varying(255)` | ได้ | — |
| `kind` | `character varying(255)` | ได้ | — |
| `type` | `character varying(255)` | ได้ | — |
| `access_key` | `character varying(255)` | ได้ | — |
| `encrypted_key` | `text` | ได้ | — |
| `last_used_at` | `timestamp(6) without time zone` | ได้ | — |
| `expires_at` | `timestamp(6) without time zone` | ได้ | — |
| `lifespan` | `bigint` | ได้ | — |
| `created_at` | `timestamp(6) without time zone` | ได้ | — |
| `updated_at` | `timestamp(6) without time zone` | ได้ | — |
| `published_at` | `timestamp(6) without time zone` | ได้ | — |
| `created_by_id` | `integer` | ได้ | — |
| `updated_by_id` | `integer` | ได้ | — |
| `locale` | `character varying(255)` | ได้ | — |

**ข้อบังคับของตาราง**

- `strapi_api_tokens_pkey` `PRIMARY KEY (id)`
- `strapi_api_tokens_created_by_id_fk` `FOREIGN KEY (created_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`
- `strapi_api_tokens_updated_by_id_fk` `FOREIGN KEY (updated_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX strapi_api_tokens_created_by_id_fk ON public.strapi_api_tokens USING btree (created_by_id);`
- `CREATE INDEX strapi_api_tokens_documents_idx ON public.strapi_api_tokens USING btree (document_id, locale, published_at);`
- `CREATE INDEX strapi_api_tokens_updated_by_id_fk ON public.strapi_api_tokens USING btree (updated_by_id);`

## strapi_api_tokens_admin_user_owner_lnk

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.strapi_api_tokens_admin_user_owner_lnk_id_seq'::regclass)` |
| `api_token_id` | `integer` | ได้ | — |
| `user_id` | `integer` | ได้ | — |
| `api_token_ord` | `double precision` | ได้ | — |

**ข้อบังคับของตาราง**

- `strapi_api_tokens_admin_user_owner_lnk_pkey` `PRIMARY KEY (id)`
- `strapi_api_tokens_admin_user_owner_lnk_uq` `UNIQUE (api_token_id, user_id)`
- `strapi_api_tokens_admin_user_owner_lnk_fk` `FOREIGN KEY (api_token_id) REFERENCES public.strapi_api_tokens(id) ON DELETE CASCADE`
- `strapi_api_tokens_admin_user_owner_lnk_ifk` `FOREIGN KEY (user_id) REFERENCES public.admin_users(id) ON DELETE CASCADE`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX strapi_api_tokens_admin_user_owner_lnk_fk ON public.strapi_api_tokens_admin_user_owner_lnk USING btree (api_token_id);`
- `CREATE INDEX strapi_api_tokens_admin_user_owner_lnk_ifk ON public.strapi_api_tokens_admin_user_owner_lnk USING btree (user_id);`
- `CREATE INDEX strapi_api_tokens_admin_user_owner_lnk_oifk ON public.strapi_api_tokens_admin_user_owner_lnk USING btree (api_token_ord);`

## strapi_core_store_settings

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.strapi_core_store_settings_id_seq'::regclass)` |
| `key` | `character varying(255)` | ได้ | — |
| `value` | `text` | ได้ | — |
| `type` | `character varying(255)` | ได้ | — |
| `environment` | `character varying(255)` | ได้ | — |
| `tag` | `character varying(255)` | ได้ | — |

**ข้อบังคับของตาราง**

- `strapi_core_store_settings_pkey` `PRIMARY KEY (id)`

## strapi_database_schema

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.strapi_database_schema_id_seq'::regclass)` |
| `schema` | `json` | ได้ | — |
| `"time"` | `timestamp without time zone` | ได้ | — |
| `hash` | `character varying(255)` | ได้ | — |

**ข้อบังคับของตาราง**

- `strapi_database_schema_pkey` `PRIMARY KEY (id)`

## strapi_history_versions

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.strapi_history_versions_id_seq'::regclass)` |
| `content_type` | `character varying(255)` | ไม่ได้ | — |
| `related_document_id` | `character varying(255)` | ได้ | — |
| `locale` | `character varying(255)` | ได้ | — |
| `status` | `character varying(255)` | ได้ | — |
| `data` | `jsonb` | ได้ | — |
| `schema` | `jsonb` | ได้ | — |
| `created_at` | `timestamp(6) without time zone` | ได้ | — |
| `created_by_id` | `integer` | ได้ | — |

**ข้อบังคับของตาราง**

- `strapi_history_versions_pkey` `PRIMARY KEY (id)`
- `strapi_history_versions_created_by_id_fk` `FOREIGN KEY (created_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX strapi_history_versions_created_by_id_fk ON public.strapi_history_versions USING btree (created_by_id);`

## strapi_migrations

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.strapi_migrations_id_seq'::regclass)` |
| `name` | `character varying(255)` | ได้ | — |
| `"time"` | `timestamp without time zone` | ได้ | — |

**ข้อบังคับของตาราง**

- `strapi_migrations_pkey` `PRIMARY KEY (id)`

## strapi_migrations_internal

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.strapi_migrations_internal_id_seq'::regclass)` |
| `name` | `character varying(255)` | ได้ | — |
| `"time"` | `timestamp without time zone` | ได้ | — |

**ข้อบังคับของตาราง**

- `strapi_migrations_internal_pkey` `PRIMARY KEY (id)`

## strapi_release_actions

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.strapi_release_actions_id_seq'::regclass)` |
| `document_id` | `character varying(255)` | ได้ | — |
| `type` | `character varying(255)` | ได้ | — |
| `content_type` | `character varying(255)` | ได้ | — |
| `entry_document_id` | `character varying(255)` | ได้ | — |
| `locale` | `character varying(255)` | ได้ | — |
| `is_entry_valid` | `boolean` | ได้ | — |
| `created_at` | `timestamp(6) without time zone` | ได้ | — |
| `updated_at` | `timestamp(6) without time zone` | ได้ | — |
| `published_at` | `timestamp(6) without time zone` | ได้ | — |
| `created_by_id` | `integer` | ได้ | — |
| `updated_by_id` | `integer` | ได้ | — |

**ข้อบังคับของตาราง**

- `strapi_release_actions_pkey` `PRIMARY KEY (id)`
- `strapi_release_actions_created_by_id_fk` `FOREIGN KEY (created_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`
- `strapi_release_actions_updated_by_id_fk` `FOREIGN KEY (updated_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX strapi_release_actions_created_by_id_fk ON public.strapi_release_actions USING btree (created_by_id);`
- `CREATE INDEX strapi_release_actions_documents_idx ON public.strapi_release_actions USING btree (document_id, locale, published_at);`
- `CREATE INDEX strapi_release_actions_updated_by_id_fk ON public.strapi_release_actions USING btree (updated_by_id);`

## strapi_release_actions_release_lnk

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.strapi_release_actions_release_lnk_id_seq'::regclass)` |
| `release_action_id` | `integer` | ได้ | — |
| `release_id` | `integer` | ได้ | — |
| `release_action_ord` | `double precision` | ได้ | — |

**ข้อบังคับของตาราง**

- `strapi_release_actions_release_lnk_pkey` `PRIMARY KEY (id)`
- `strapi_release_actions_release_lnk_uq` `UNIQUE (release_action_id, release_id)`
- `strapi_release_actions_release_lnk_fk` `FOREIGN KEY (release_action_id) REFERENCES public.strapi_release_actions(id) ON DELETE CASCADE`
- `strapi_release_actions_release_lnk_ifk` `FOREIGN KEY (release_id) REFERENCES public.strapi_releases(id) ON DELETE CASCADE`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX strapi_release_actions_release_lnk_fk ON public.strapi_release_actions_release_lnk USING btree (release_action_id);`
- `CREATE INDEX strapi_release_actions_release_lnk_ifk ON public.strapi_release_actions_release_lnk USING btree (release_id);`
- `CREATE INDEX strapi_release_actions_release_lnk_oifk ON public.strapi_release_actions_release_lnk USING btree (release_action_ord);`

## strapi_releases

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.strapi_releases_id_seq'::regclass)` |
| `document_id` | `character varying(255)` | ได้ | — |
| `name` | `character varying(255)` | ได้ | — |
| `released_at` | `timestamp(6) without time zone` | ได้ | — |
| `scheduled_at` | `timestamp(6) without time zone` | ได้ | — |
| `timezone` | `character varying(255)` | ได้ | — |
| `status` | `character varying(255)` | ได้ | — |
| `created_at` | `timestamp(6) without time zone` | ได้ | — |
| `updated_at` | `timestamp(6) without time zone` | ได้ | — |
| `published_at` | `timestamp(6) without time zone` | ได้ | — |
| `created_by_id` | `integer` | ได้ | — |
| `updated_by_id` | `integer` | ได้ | — |
| `locale` | `character varying(255)` | ได้ | — |

**ข้อบังคับของตาราง**

- `strapi_releases_pkey` `PRIMARY KEY (id)`
- `strapi_releases_created_by_id_fk` `FOREIGN KEY (created_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`
- `strapi_releases_updated_by_id_fk` `FOREIGN KEY (updated_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX strapi_releases_created_by_id_fk ON public.strapi_releases USING btree (created_by_id);`
- `CREATE INDEX strapi_releases_documents_idx ON public.strapi_releases USING btree (document_id, locale, published_at);`
- `CREATE INDEX strapi_releases_updated_by_id_fk ON public.strapi_releases USING btree (updated_by_id);`

## strapi_sessions

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.strapi_sessions_id_seq'::regclass)` |
| `document_id` | `character varying(255)` | ได้ | — |
| `user_id` | `character varying(255)` | ได้ | — |
| `session_id` | `character varying(255)` | ได้ | — |
| `child_id` | `character varying(255)` | ได้ | — |
| `device_id` | `character varying(255)` | ได้ | — |
| `origin` | `character varying(255)` | ได้ | — |
| `expires_at` | `timestamp(6) without time zone` | ได้ | — |
| `absolute_expires_at` | `timestamp(6) without time zone` | ได้ | — |
| `status` | `character varying(255)` | ได้ | — |
| `type` | `character varying(255)` | ได้ | — |
| `metadata` | `jsonb` | ได้ | — |
| `created_at` | `timestamp(6) without time zone` | ได้ | — |
| `updated_at` | `timestamp(6) without time zone` | ได้ | — |
| `published_at` | `timestamp(6) without time zone` | ได้ | — |
| `created_by_id` | `integer` | ได้ | — |
| `updated_by_id` | `integer` | ได้ | — |
| `locale` | `character varying(255)` | ได้ | — |

**ข้อบังคับของตาราง**

- `strapi_sessions_pkey` `PRIMARY KEY (id)`
- `strapi_sessions_created_by_id_fk` `FOREIGN KEY (created_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`
- `strapi_sessions_updated_by_id_fk` `FOREIGN KEY (updated_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX strapi_sessions_created_by_id_fk ON public.strapi_sessions USING btree (created_by_id);`
- `CREATE INDEX strapi_sessions_documents_idx ON public.strapi_sessions USING btree (document_id, locale, published_at);`
- `CREATE INDEX strapi_sessions_updated_by_id_fk ON public.strapi_sessions USING btree (updated_by_id);`

## strapi_transfer_token_permissions

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.strapi_transfer_token_permissions_id_seq'::regclass)` |
| `document_id` | `character varying(255)` | ได้ | — |
| `action` | `character varying(255)` | ได้ | — |
| `created_at` | `timestamp(6) without time zone` | ได้ | — |
| `updated_at` | `timestamp(6) without time zone` | ได้ | — |
| `published_at` | `timestamp(6) without time zone` | ได้ | — |
| `created_by_id` | `integer` | ได้ | — |
| `updated_by_id` | `integer` | ได้ | — |
| `locale` | `character varying(255)` | ได้ | — |

**ข้อบังคับของตาราง**

- `strapi_transfer_token_permissions_pkey` `PRIMARY KEY (id)`
- `strapi_transfer_token_permissions_created_by_id_fk` `FOREIGN KEY (created_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`
- `strapi_transfer_token_permissions_updated_by_id_fk` `FOREIGN KEY (updated_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX strapi_transfer_token_permissions_created_by_id_fk ON public.strapi_transfer_token_permissions USING btree (created_by_id);`
- `CREATE INDEX strapi_transfer_token_permissions_documents_idx ON public.strapi_transfer_token_permissions USING btree (document_id, locale, published_at);`
- `CREATE INDEX strapi_transfer_token_permissions_updated_by_id_fk ON public.strapi_transfer_token_permissions USING btree (updated_by_id);`

## strapi_transfer_token_permissions_token_lnk

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.strapi_transfer_token_permissions_token_lnk_id_seq'::regclass)` |
| `transfer_token_permission_id` | `integer` | ได้ | — |
| `transfer_token_id` | `integer` | ได้ | — |
| `transfer_token_permission_ord` | `double precision` | ได้ | — |

**ข้อบังคับของตาราง**

- `strapi_transfer_token_permissions_token_lnk_pkey` `PRIMARY KEY (id)`
- `strapi_transfer_token_permissions_token_lnk_uq` `UNIQUE (transfer_token_permission_id, transfer_token_id)`
- `strapi_transfer_token_permissions_token_lnk_fk` `FOREIGN KEY (transfer_token_permission_id) REFERENCES public.strapi_transfer_token_permissions(id) ON DELETE CASCADE`
- `strapi_transfer_token_permissions_token_lnk_ifk` `FOREIGN KEY (transfer_token_id) REFERENCES public.strapi_transfer_tokens(id) ON DELETE CASCADE`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX strapi_transfer_token_permissions_token_lnk_fk ON public.strapi_transfer_token_permissions_token_lnk USING btree (transfer_token_permission_id);`
- `CREATE INDEX strapi_transfer_token_permissions_token_lnk_ifk ON public.strapi_transfer_token_permissions_token_lnk USING btree (transfer_token_id);`
- `CREATE INDEX strapi_transfer_token_permissions_token_lnk_oifk ON public.strapi_transfer_token_permissions_token_lnk USING btree (transfer_token_permission_ord);`

## strapi_transfer_tokens

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.strapi_transfer_tokens_id_seq'::regclass)` |
| `document_id` | `character varying(255)` | ได้ | — |
| `name` | `character varying(255)` | ได้ | — |
| `description` | `character varying(255)` | ได้ | — |
| `access_key` | `character varying(255)` | ได้ | — |
| `last_used_at` | `timestamp(6) without time zone` | ได้ | — |
| `expires_at` | `timestamp(6) without time zone` | ได้ | — |
| `lifespan` | `bigint` | ได้ | — |
| `created_at` | `timestamp(6) without time zone` | ได้ | — |
| `updated_at` | `timestamp(6) without time zone` | ได้ | — |
| `published_at` | `timestamp(6) without time zone` | ได้ | — |
| `created_by_id` | `integer` | ได้ | — |
| `updated_by_id` | `integer` | ได้ | — |
| `locale` | `character varying(255)` | ได้ | — |

**ข้อบังคับของตาราง**

- `strapi_transfer_tokens_pkey` `PRIMARY KEY (id)`
- `strapi_transfer_tokens_created_by_id_fk` `FOREIGN KEY (created_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`
- `strapi_transfer_tokens_updated_by_id_fk` `FOREIGN KEY (updated_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX strapi_transfer_tokens_created_by_id_fk ON public.strapi_transfer_tokens USING btree (created_by_id);`
- `CREATE INDEX strapi_transfer_tokens_documents_idx ON public.strapi_transfer_tokens USING btree (document_id, locale, published_at);`
- `CREATE INDEX strapi_transfer_tokens_updated_by_id_fk ON public.strapi_transfer_tokens USING btree (updated_by_id);`

## strapi_webhooks

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.strapi_webhooks_id_seq'::regclass)` |
| `name` | `character varying(255)` | ได้ | — |
| `url` | `text` | ได้ | — |
| `headers` | `jsonb` | ได้ | — |
| `events` | `jsonb` | ได้ | — |
| `content_type_events` | `jsonb` | ได้ | — |
| `enabled` | `boolean` | ได้ | — |

**ข้อบังคับของตาราง**

- `strapi_webhooks_pkey` `PRIMARY KEY (id)`

## strapi_workflows

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.strapi_workflows_id_seq'::regclass)` |
| `document_id` | `character varying(255)` | ได้ | — |
| `name` | `character varying(255)` | ได้ | — |
| `content_types` | `jsonb` | ได้ | — |
| `created_at` | `timestamp(6) without time zone` | ได้ | — |
| `updated_at` | `timestamp(6) without time zone` | ได้ | — |
| `published_at` | `timestamp(6) without time zone` | ได้ | — |
| `created_by_id` | `integer` | ได้ | — |
| `updated_by_id` | `integer` | ได้ | — |
| `locale` | `character varying(255)` | ได้ | — |

**ข้อบังคับของตาราง**

- `strapi_workflows_pkey` `PRIMARY KEY (id)`
- `strapi_workflows_created_by_id_fk` `FOREIGN KEY (created_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`
- `strapi_workflows_updated_by_id_fk` `FOREIGN KEY (updated_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX strapi_workflows_created_by_id_fk ON public.strapi_workflows USING btree (created_by_id);`
- `CREATE INDEX strapi_workflows_documents_idx ON public.strapi_workflows USING btree (document_id, locale, published_at);`
- `CREATE INDEX strapi_workflows_updated_by_id_fk ON public.strapi_workflows USING btree (updated_by_id);`

## strapi_workflows_stage_required_to_publish_lnk

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.strapi_workflows_stage_required_to_publish_lnk_id_seq'::regclass)` |
| `workflow_id` | `integer` | ได้ | — |
| `workflow_stage_id` | `integer` | ได้ | — |

**ข้อบังคับของตาราง**

- `strapi_workflows_stage_required_to_publish_lnk_pkey` `PRIMARY KEY (id)`
- `strapi_workflows_stage_required_to_publish_lnk_uq` `UNIQUE (workflow_id, workflow_stage_id)`
- `strapi_workflows_stage_required_to_publish_lnk_fk` `FOREIGN KEY (workflow_id) REFERENCES public.strapi_workflows(id) ON DELETE CASCADE`
- `strapi_workflows_stage_required_to_publish_lnk_ifk` `FOREIGN KEY (workflow_stage_id) REFERENCES public.strapi_workflows_stages(id) ON DELETE CASCADE`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX strapi_workflows_stage_required_to_publish_lnk_fk ON public.strapi_workflows_stage_required_to_publish_lnk USING btree (workflow_id);`
- `CREATE INDEX strapi_workflows_stage_required_to_publish_lnk_ifk ON public.strapi_workflows_stage_required_to_publish_lnk USING btree (workflow_stage_id);`

## strapi_workflows_stages

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.strapi_workflows_stages_id_seq'::regclass)` |
| `document_id` | `character varying(255)` | ได้ | — |
| `name` | `character varying(255)` | ได้ | — |
| `color` | `character varying(255)` | ได้ | — |
| `created_at` | `timestamp(6) without time zone` | ได้ | — |
| `updated_at` | `timestamp(6) without time zone` | ได้ | — |
| `published_at` | `timestamp(6) without time zone` | ได้ | — |
| `created_by_id` | `integer` | ได้ | — |
| `updated_by_id` | `integer` | ได้ | — |
| `locale` | `character varying(255)` | ได้ | — |

**ข้อบังคับของตาราง**

- `strapi_workflows_stages_pkey` `PRIMARY KEY (id)`
- `strapi_workflows_stages_created_by_id_fk` `FOREIGN KEY (created_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`
- `strapi_workflows_stages_updated_by_id_fk` `FOREIGN KEY (updated_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX strapi_workflows_stages_created_by_id_fk ON public.strapi_workflows_stages USING btree (created_by_id);`
- `CREATE INDEX strapi_workflows_stages_documents_idx ON public.strapi_workflows_stages USING btree (document_id, locale, published_at);`
- `CREATE INDEX strapi_workflows_stages_updated_by_id_fk ON public.strapi_workflows_stages USING btree (updated_by_id);`

## strapi_workflows_stages_permissions_lnk

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.strapi_workflows_stages_permissions_lnk_id_seq'::regclass)` |
| `workflow_stage_id` | `integer` | ได้ | — |
| `permission_id` | `integer` | ได้ | — |
| `permission_ord` | `double precision` | ได้ | — |

**ข้อบังคับของตาราง**

- `strapi_workflows_stages_permissions_lnk_pkey` `PRIMARY KEY (id)`
- `strapi_workflows_stages_permissions_lnk_uq` `UNIQUE (workflow_stage_id, permission_id)`
- `strapi_workflows_stages_permissions_lnk_fk` `FOREIGN KEY (workflow_stage_id) REFERENCES public.strapi_workflows_stages(id) ON DELETE CASCADE`
- `strapi_workflows_stages_permissions_lnk_ifk` `FOREIGN KEY (permission_id) REFERENCES public.admin_permissions(id) ON DELETE CASCADE`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX strapi_workflows_stages_permissions_lnk_fk ON public.strapi_workflows_stages_permissions_lnk USING btree (workflow_stage_id);`
- `CREATE INDEX strapi_workflows_stages_permissions_lnk_ifk ON public.strapi_workflows_stages_permissions_lnk USING btree (permission_id);`
- `CREATE INDEX strapi_workflows_stages_permissions_lnk_ofk ON public.strapi_workflows_stages_permissions_lnk USING btree (permission_ord);`

## strapi_workflows_stages_workflow_lnk

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.strapi_workflows_stages_workflow_lnk_id_seq'::regclass)` |
| `workflow_stage_id` | `integer` | ได้ | — |
| `workflow_id` | `integer` | ได้ | — |
| `workflow_stage_ord` | `double precision` | ได้ | — |

**ข้อบังคับของตาราง**

- `strapi_workflows_stages_workflow_lnk_pkey` `PRIMARY KEY (id)`
- `strapi_workflows_stages_workflow_lnk_uq` `UNIQUE (workflow_stage_id, workflow_id)`
- `strapi_workflows_stages_workflow_lnk_fk` `FOREIGN KEY (workflow_stage_id) REFERENCES public.strapi_workflows_stages(id) ON DELETE CASCADE`
- `strapi_workflows_stages_workflow_lnk_ifk` `FOREIGN KEY (workflow_id) REFERENCES public.strapi_workflows(id) ON DELETE CASCADE`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX strapi_workflows_stages_workflow_lnk_fk ON public.strapi_workflows_stages_workflow_lnk USING btree (workflow_stage_id);`
- `CREATE INDEX strapi_workflows_stages_workflow_lnk_ifk ON public.strapi_workflows_stages_workflow_lnk USING btree (workflow_id);`
- `CREATE INDEX strapi_workflows_stages_workflow_lnk_oifk ON public.strapi_workflows_stages_workflow_lnk USING btree (workflow_stage_ord);`

## up_permissions

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.up_permissions_id_seq'::regclass)` |
| `document_id` | `character varying(255)` | ได้ | — |
| `action` | `character varying(255)` | ได้ | — |
| `created_at` | `timestamp(6) without time zone` | ได้ | — |
| `updated_at` | `timestamp(6) without time zone` | ได้ | — |
| `published_at` | `timestamp(6) without time zone` | ได้ | — |
| `created_by_id` | `integer` | ได้ | — |
| `updated_by_id` | `integer` | ได้ | — |
| `locale` | `character varying(255)` | ได้ | — |

**ข้อบังคับของตาราง**

- `up_permissions_pkey` `PRIMARY KEY (id)`
- `up_permissions_created_by_id_fk` `FOREIGN KEY (created_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`
- `up_permissions_updated_by_id_fk` `FOREIGN KEY (updated_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX up_permissions_created_by_id_fk ON public.up_permissions USING btree (created_by_id);`
- `CREATE INDEX up_permissions_documents_idx ON public.up_permissions USING btree (document_id, locale, published_at);`
- `CREATE INDEX up_permissions_updated_by_id_fk ON public.up_permissions USING btree (updated_by_id);`

## up_permissions_role_lnk

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.up_permissions_role_lnk_id_seq'::regclass)` |
| `permission_id` | `integer` | ได้ | — |
| `role_id` | `integer` | ได้ | — |
| `permission_ord` | `double precision` | ได้ | — |

**ข้อบังคับของตาราง**

- `up_permissions_role_lnk_pkey` `PRIMARY KEY (id)`
- `up_permissions_role_lnk_uq` `UNIQUE (permission_id, role_id)`
- `up_permissions_role_lnk_fk` `FOREIGN KEY (permission_id) REFERENCES public.up_permissions(id) ON DELETE CASCADE`
- `up_permissions_role_lnk_ifk` `FOREIGN KEY (role_id) REFERENCES public.up_roles(id) ON DELETE CASCADE`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX up_permissions_role_lnk_fk ON public.up_permissions_role_lnk USING btree (permission_id);`
- `CREATE INDEX up_permissions_role_lnk_ifk ON public.up_permissions_role_lnk USING btree (role_id);`
- `CREATE INDEX up_permissions_role_lnk_oifk ON public.up_permissions_role_lnk USING btree (permission_ord);`

## up_roles

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.up_roles_id_seq'::regclass)` |
| `document_id` | `character varying(255)` | ได้ | — |
| `name` | `character varying(255)` | ได้ | — |
| `description` | `character varying(255)` | ได้ | — |
| `type` | `character varying(255)` | ได้ | — |
| `created_at` | `timestamp(6) without time zone` | ได้ | — |
| `updated_at` | `timestamp(6) without time zone` | ได้ | — |
| `published_at` | `timestamp(6) without time zone` | ได้ | — |
| `created_by_id` | `integer` | ได้ | — |
| `updated_by_id` | `integer` | ได้ | — |
| `locale` | `character varying(255)` | ได้ | — |

**ข้อบังคับของตาราง**

- `up_roles_pkey` `PRIMARY KEY (id)`
- `up_roles_created_by_id_fk` `FOREIGN KEY (created_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`
- `up_roles_updated_by_id_fk` `FOREIGN KEY (updated_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX up_roles_created_by_id_fk ON public.up_roles USING btree (created_by_id);`
- `CREATE INDEX up_roles_documents_idx ON public.up_roles USING btree (document_id, locale, published_at);`
- `CREATE INDEX up_roles_updated_by_id_fk ON public.up_roles USING btree (updated_by_id);`

## up_users

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.up_users_id_seq'::regclass)` |
| `document_id` | `character varying(255)` | ได้ | — |
| `username` | `character varying(255)` | ได้ | — |
| `email` | `character varying(255)` | ได้ | — |
| `provider` | `character varying(255)` | ได้ | — |
| `password` | `character varying(255)` | ได้ | — |
| `reset_password_token` | `character varying(255)` | ได้ | — |
| `confirmation_token` | `character varying(255)` | ได้ | — |
| `confirmed` | `boolean` | ได้ | — |
| `blocked` | `boolean` | ได้ | — |
| `created_at` | `timestamp(6) without time zone` | ได้ | — |
| `updated_at` | `timestamp(6) without time zone` | ได้ | — |
| `published_at` | `timestamp(6) without time zone` | ได้ | — |
| `created_by_id` | `integer` | ได้ | — |
| `updated_by_id` | `integer` | ได้ | — |
| `locale` | `character varying(255)` | ได้ | — |

**ข้อบังคับของตาราง**

- `up_users_pkey` `PRIMARY KEY (id)`
- `up_users_created_by_id_fk` `FOREIGN KEY (created_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`
- `up_users_updated_by_id_fk` `FOREIGN KEY (updated_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX up_users_created_by_id_fk ON public.up_users USING btree (created_by_id);`
- `CREATE INDEX up_users_documents_idx ON public.up_users USING btree (document_id, locale, published_at);`
- `CREATE INDEX up_users_updated_by_id_fk ON public.up_users USING btree (updated_by_id);`

## up_users_role_lnk

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.up_users_role_lnk_id_seq'::regclass)` |
| `user_id` | `integer` | ได้ | — |
| `role_id` | `integer` | ได้ | — |
| `user_ord` | `double precision` | ได้ | — |

**ข้อบังคับของตาราง**

- `up_users_role_lnk_pkey` `PRIMARY KEY (id)`
- `up_users_role_lnk_uq` `UNIQUE (user_id, role_id)`
- `up_users_role_lnk_fk` `FOREIGN KEY (user_id) REFERENCES public.up_users(id) ON DELETE CASCADE`
- `up_users_role_lnk_ifk` `FOREIGN KEY (role_id) REFERENCES public.up_roles(id) ON DELETE CASCADE`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX up_users_role_lnk_fk ON public.up_users_role_lnk USING btree (user_id);`
- `CREATE INDEX up_users_role_lnk_ifk ON public.up_users_role_lnk USING btree (role_id);`
- `CREATE INDEX up_users_role_lnk_oifk ON public.up_users_role_lnk USING btree (user_ord);`

## upload_folders

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.upload_folders_id_seq'::regclass)` |
| `document_id` | `character varying(255)` | ได้ | — |
| `name` | `character varying(255)` | ได้ | — |
| `path_id` | `integer` | ได้ | — |
| `path` | `character varying(255)` | ได้ | — |
| `created_at` | `timestamp(6) without time zone` | ได้ | — |
| `updated_at` | `timestamp(6) without time zone` | ได้ | — |
| `published_at` | `timestamp(6) without time zone` | ได้ | — |
| `created_by_id` | `integer` | ได้ | — |
| `updated_by_id` | `integer` | ได้ | — |
| `locale` | `character varying(255)` | ได้ | — |

**ข้อบังคับของตาราง**

- `upload_folders_path_id_index` `UNIQUE (path_id)`
- `upload_folders_path_index` `UNIQUE (path)`
- `upload_folders_pkey` `PRIMARY KEY (id)`
- `upload_folders_created_by_id_fk` `FOREIGN KEY (created_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`
- `upload_folders_updated_by_id_fk` `FOREIGN KEY (updated_by_id) REFERENCES public.admin_users(id) ON DELETE SET NULL`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX upload_folders_created_by_id_fk ON public.upload_folders USING btree (created_by_id);`
- `CREATE INDEX upload_folders_documents_idx ON public.upload_folders USING btree (document_id, locale, published_at);`
- `CREATE INDEX upload_folders_updated_by_id_fk ON public.upload_folders USING btree (updated_by_id);`

## upload_folders_parent_lnk

| คอลัมน์ | ชนิด PostgreSQL | Nullable | Default |
| --- | --- | --- | --- |
| `id` | `integer` | ไม่ได้ | `nextval('public.upload_folders_parent_lnk_id_seq'::regclass)` |
| `folder_id` | `integer` | ได้ | — |
| `inv_folder_id` | `integer` | ได้ | — |
| `folder_ord` | `double precision` | ได้ | — |

**ข้อบังคับของตาราง**

- `upload_folders_parent_lnk_pkey` `PRIMARY KEY (id)`
- `upload_folders_parent_lnk_uq` `UNIQUE (folder_id, inv_folder_id)`
- `upload_folders_parent_lnk_fk` `FOREIGN KEY (folder_id) REFERENCES public.upload_folders(id) ON DELETE CASCADE`
- `upload_folders_parent_lnk_ifk` `FOREIGN KEY (inv_folder_id) REFERENCES public.upload_folders(id) ON DELETE CASCADE`

**ดัชนีที่ประกาศแยก**

- `CREATE INDEX upload_folders_parent_lnk_fk ON public.upload_folders_parent_lnk USING btree (folder_id);`
- `CREATE INDEX upload_folders_parent_lnk_ifk ON public.upload_folders_parent_lnk USING btree (inv_folder_id);`
- `CREATE INDEX upload_folders_parent_lnk_oifk ON public.upload_folders_parent_lnk USING btree (folder_ord);`
