import { defineConfig } from 'vitest/config'

// Plan 2 will extend `include` (server tests etc.). cms/ has its own toolchain.
export default defineConfig({
  test: {
    include: ['scripts/**/*.test.mjs', 'server/**/*.test.ts'],
    exclude: ['**/node_modules/**', 'cms/**'],
  },
})
