# ==========================================
# STAGE 1: Build Nuxt 3 App (site + /admin + server API)
# ==========================================
FROM node:20-alpine AS builder

WORKDIR /app

# "npm ci" runs "prisma generate" in postinstall, so the schema must be here first
COPY package.json package-lock.json* ./
COPY prisma ./prisma
RUN npm ci --ignore-scripts && npx prisma generate

COPY . .

RUN npm run build

# ==========================================
# STAGE 2: Production Runner
# ==========================================
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NUXT_HOST=0.0.0.0
ENV NUXT_PORT=3000

COPY --from=builder /app/.output ./.output
# Seed data read on first start (server/utils/db.ts reads server/data/*.json from the working dir)
COPY --from=builder /app/server/data ./server/data

EXPOSE 3000

CMD ["node", ".output/server/index.mjs"]
