// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: false },

  ...(process.env.NUXT_LOCAL_BUILD_DIR && {
    nitro: { output: { dir: process.env.NUXT_LOCAL_BUILD_DIR } }
  }),

  modules: [
    '@nuxtjs/tailwindcss'
  ],

  runtimeConfig: {
    public: {
      strapiUrl: '',
      siteName: 'IGENCO',
      siteDescription: 'บริษัท ไอเจนโก้ จำกัด (IGENCO) ผู้พัฒนาซอฟต์แวร์องค์กรและโซลูชันดิจิทัลครบวงจร มาตรฐานสากล ISO/IEC 29110'
    }
  },

  css: [
    '~/assets/css/main.css'
  ],

  app: {
    head: {
      title: 'IGENCO | บริษัท ไอเจนโก้ จำกัด — ซอฟต์แวร์องค์กรและโซลูชันดิจิทัล',
      htmlAttrs: {
        lang: 'th',
        class: 'scroll-smooth'
      },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'บริษัท ไอเจนโก้ จำกัด (IGENCO) ผู้พัฒนาซอฟต์แวร์องค์กรและโซลูชันดิจิทัลครบวงจร มาตรฐานสากล ISO/IEC 29110' },
        { name: 'theme-color', content: '#00C864' }
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.cdnfonts.com/css/sf-pro-display'
        },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Anuphan:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700;800;900&display=swap'
        }
      ]
    }
  },

  typescript: {
    strict: true,
    typeCheck: false
  },

  devServer: {
    host: '0.0.0.0',
    port: 3000
  },

  vite: {
    server: {
      watch: {
        usePolling: true,
        interval: 1000,
        ignored: ['**/node_modules/**', '**/.nuxt/**', '**/.output/**', '**/.git/**', '**/public/uploads/**'],
      },
      hmr: {
        clientPort: Number(process.env.FRONTEND_PORT) || 3001,
      },
    },
  },

  experimental: {
    defaults: {
      nuxtLink: {
        // โหลดล่วงหน้าเฉพาะตอนเอาเมาส์ชี้/โฟกัส ไม่ยิง prefetch ทุกเมนูทันทีที่เปิดหน้า
        prefetchOn: { visibility: false, interaction: true }
      }
    }
  },

  hooks: {
    'build:manifest'(manifest) {
      for (const item of Object.values(manifest)) {
        item.prefetch = false
      }
    },
    'vite:extendConfig'(config, { isClient }) {
      if (!isClient) return
      config.build ??= {}
      config.build.cssCodeSplit = false
      config.build.rollupOptions ??= {}
      config.build.rollupOptions.output ??= {}
      const output = config.build.rollupOptions.output
      if (!Array.isArray(output)) {
        // รวม chunk ขนาดเล็กเข้าด้วยกันอัตโนมัติโดยไม่ทำให้เกิด circular chunk
        output.experimentalMinChunkSize = 200_000
      }
    }
  }
})
