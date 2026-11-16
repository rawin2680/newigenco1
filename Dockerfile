# syntax=docker/dockerfile:1.7
# ============================================================
# igen-web — static build served by nginx
#
# ทำไม static ไม่ใช่ Node SSR:
#   marketing site ไม่มี dynamic data → prerender ได้ทั้งหมด
#   ผลลัพธ์: image เล็ก, ไม่มี Node runtime ใน prod (attack surface น้อยกว่า),
#   deploy ลง Apache/Virtualmin docroot ตรงๆ ก็ได้
#
# ⚠️ ถ้าต้องการให้ /api/contact ทำงาน ให้ใช้ target `ssr` แทน (ดูท้ายไฟล์)
# ============================================================

# ---------- deps ----------
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci --no-audit --no-fund

# ---------- build (static) ----------
FROM node:22-alpine AS build
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ARG NUXT_PUBLIC_SITE_URL=https://igen.igenco.co.th
ENV NUXT_PUBLIC_SITE_URL=${NUXT_PUBLIC_SITE_URL}
RUN npm run generate

# ---------- runtime (nginx) ----------
FROM nginxinc/nginx-unprivileged:1.27-alpine AS runtime
# image นี้รันเป็น uid 101 อยู่แล้ว → ไม่ต้อง root และ listen 8080 ภายใน container
COPY --chown=101:101 deploy/nginx/default.conf /etc/nginx/conf.d/default.conf
# csp.conf ต้องมาจาก stage build (สร้างสดจาก HTML ที่เพิ่ง generate) ไม่ใช่จาก context
# ถ้าคัดลอกจาก context จะได้ hash ของ build เก่า → เบราว์เซอร์บล็อกสคริปต์
COPY --from=build --chown=101:101 /app/deploy/nginx/csp.conf /etc/nginx/conf.d/csp.conf
COPY --from=build --chown=101:101 /app/.output/public /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1
CMD ["nginx", "-g", "daemon off;"]

# ---------- runtime ทางเลือก: SSR (เปิดใช้ /api/contact) ----------
# build ด้วย: docker build --target ssr -t igen-web:ssr .
FROM node:22-alpine AS ssr-build
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:22-alpine AS ssr
WORKDIR /app
ENV NODE_ENV=production \
    NITRO_PORT=3000 \
    NITRO_HOST=0.0.0.0
RUN addgroup -g 10001 -S app && adduser -u 10001 -S app -G app
COPY --from=ssr-build --chown=app:app /app/.output ./.output
USER app
EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
