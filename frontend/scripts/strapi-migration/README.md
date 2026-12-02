# Strapi -> new CMS tables (cms_*)

Copies the real content from the old Strapi database (`strapi_db`) into the tables the Nuxt server uses
(`cms_products`, `cms_news_articles`, `cms_portfolio_cases`, `cms_inquiries`, `cms_contact_page`,
`cms_media_files`, `activity_logs`). Strapi is only read, never changed.

## Run (local Docker, Mac)

```bash
cd /Users/m2/Downloads/newigenco1-main
mkdir -p backups
docker exec verdant_postgres pg_dump -U strapi_user -Fc igenco_cms > backups/igenco_cms-before-strapi-import-$(date +%Y%m%d-%H%M%S).dump

# old Strapi images (docker volume) -> frontend/.strapi-migration/uploads
mkdir -p frontend/.strapi-migration/uploads
docker run --rm -v verdant_strapi_uploads:/u:ro -v "$PWD/frontend/.strapi-migration/uploads":/out postgres:16-alpine sh -c 'cp -a /u/. /out/'

docker exec -w /app -e DRY_RUN=1 verdant_frontend node scripts/strapi-migration/migrate.mjs   # rehearsal (rolls back)
docker exec -w /app verdant_frontend node scripts/strapi-migration/migrate.mjs                # real run
docker exec -w /app verdant_frontend npx prisma generate && docker restart verdant_frontend
```

Running it again is safe: rows are matched by Strapi `document_id` (then slug / title), so it updates instead of adding copies.
Report: `frontend/.strapi-migration/report.json`.

## Mapping

| Strapi | New |
|---|---|
| products (published row per document) | cms_products (+ seo_title, seo_description, detail_route, fallback_image_url) |
| news_articles | cms_news_articles (+ seo_title, seo_description, blocks, legacy_id) |
| portfolio_cases: highlight / description | cms_portfolio_cases: metric_highlight / summary (+ location, service_points, queue_mode, results, tags, fallback_image_url) |
| inquiries: follow_up_status | cms_inquiries: status (+ blueprint_spec, admin_note) |
| contact_pages (columns) | cms_contact_page.data (JSON, camelCase keys) |
| files + public/uploads | cms_media_files (bytes in DB, `/api/media/<id>`); old `/uploads/...` links are rewritten |
| activity_logs | activity_logs (meta.source = "strapi") |
| admin_users | not copied (bcrypt vs scrypt; existing login kept) |
| capabilities, cases | not copied (empty in Strapi; components not used by any page) |

## Undo

```bash
docker exec -i verdant_postgres pg_restore -U strapi_user -d igenco_cms --clean --if-exists < backups/igenco_cms-before-strapi-import-<time>.dump
```
