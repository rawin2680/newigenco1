export function getDatabaseUrl() {
  if (process.env.VERCEL_ENV === 'production' && process.env.NEON_DATABASE_URL) {
    return process.env.NEON_DATABASE_URL
  }
  return process.env.DATABASE_URL
}
