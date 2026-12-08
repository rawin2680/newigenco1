// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: false },

  ...(process.env.NUXT_LOCAL_BUILD_DIR && {
    nitro: { output: { dir: process.env.NUXT_LOCAL_BUILD_DIR } }
  }),

  modules: [
    '@nuxtjs/tailwindcss',
    '@nuxtjs/i18n'
  ],

  // 3 languages: Thai stays on the old URLs (/products), English on /en/..., Chinese on /zh/...
  // UI text lives in i18n/locales/{th,en,zh}.json
  i18n: {
    locales: [
      { code: 'th', language: 'th-TH', name: 'ไทย', file: 'th.json' },
      { code: 'en', language: 'en-US', name: 'English', file: 'en.json' },
      { code: 'zh', language: 'zh-CN', name: '中文', file: 'zh.json' }
    ],
    defaultLocale: 'th',
    strategy: 'prefix_except_default',
    langDir: 'locales',
    // Site address for hreflang/canonical links, e.g. https://www.igenco.co.th (set NUXT_PUBLIC_I18N_BASE_URL)
    baseUrl: process.env.NUXT_PUBLIC_I18N_BASE_URL || '',
    bundle: { optimizeTranslationDirective: false },
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'igenco_lang',
      redirectOn: 'root',
      fallbackLocale: 'th'
    }
  },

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
  }
})
