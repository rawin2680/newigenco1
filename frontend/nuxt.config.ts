// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: false },

  modules: [
    '@nuxtjs/tailwindcss'
  ],

  runtimeConfig: {
    // Server-only Strapi address (e.g. http://backend:1337 inside Docker).
    // Set with NUXT_STRAPI_INTERNAL_URL. Empty means "use public.strapiUrl".
    strapiInternalUrl: '',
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
