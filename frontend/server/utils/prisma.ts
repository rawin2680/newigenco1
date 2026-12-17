import { PrismaClient } from '@prisma/client'
import { ensureDbReady } from './db'
import { getDatabaseUrl } from './databaseUrl'

const globalForPrisma = globalThis as unknown as { __igencoPrisma?: PrismaClient }

export const prisma =
  globalForPrisma.__igencoPrisma ||
  new PrismaClient({
    datasourceUrl: getDatabaseUrl(),
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error']
  })

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.__igencoPrisma = prisma
}

export async function getPrisma() {
  await ensureDbReady(prisma)
  return prisma
}
