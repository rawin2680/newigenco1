import tailwindcss from '@tailwindcss/vite'

/**
 * IGEN Platform — promo site.
 *
 * Rendering strategy: SSR (`nuxt build` → `node .output/server/index.mjs`)
 * เนื้อหาองค์กรอ่านจาก Strapi ตอน request ผ่าน server/utils/cms.ts (server-only)
 * รูปภาพผ่าน proxy ที่ same-origin `/media/*` — ไม่เปิดเผย host ของ CMS ให้ browser
 * ต้องมี Node runtime ใน production และตั้ง NUXT_CMS_URL / NUXT_CMS_TOKEN
 */
export default defineNuxtConfig({
  // cms/ คือโปรเจกต์ Strapi แยก — ห้ามให้ Nuxt สแกน
  ignore: ['cms/**'],
  compatibilityDate: '2026-07-01',
  devtools: { enabled: true },

  future: {
    compatibilityVersion: 4,
  },

  css: [
    // Anuphan = ไทยเรขาคณิตไม่มีหัว (OFL) — ใช้แทน dbHeaven ของเว็บอ้างอิงซึ่งเป็นฟอนต์เชิงพาณิชย์
    '@fontsource-variable/anuphan',
    '@fontsource/ibm-plex-mono/400.css',
    '@fontsource/ibm-plex-mono/500.css',
    '~/assets/css/main.css',
  ],

  vite: {
    plugins: [tailwindcss()],
  },

  typescript: {
    strict: true,
    typeCheck: false, // รันแยกผ่าน `npm run typecheck` เพื่อไม่ให้ dev server ช้า
  },

  app: {
    head: {
      htmlAttrs: { lang: 'th' },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'format-detection', content: 'telephone=no' },
        // ค่าเริ่มต้นเป็นโทนสว่าง (ตรงกับ :root) — inline script ด้านล่างจะแก้เป็นโทนมืดถ้าต้อง
        { name: 'theme-color', content: '#F7F8F6' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
      ],
      script: [
        {
          // ⚠️ ต้องเป็น inline script ใน <head> และรันแบบ blocking เท่านั้น
          //    ถ้าย้ายไป plugin หรือใส่ defer จะเห็นหน้าสว่างวาบก่อนเปลี่ยนเป็นมืด (FOUC)
          //    ตรรกะต้องตรงกับ app/composables/useTheme.ts
          innerHTML: `(function(){try{var m=localStorage.getItem('igen-theme');var d=m==='dark'||(m!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var c=document.documentElement.classList;c.add(d?'dark':'light');c.remove(d?'light':'dark');if(d){var t=document.querySelector('meta[name="theme-color"]');if(t)t.setAttribute('content','#0b1017')}}catch(e){}})()`,
          tagPosition: 'head',
        },
      ],
    },
    pageTransition: { name: 'page', mode: 'out-in' },
  },

  runtimeConfig: {
    // server-only — ตั้งผ่าน NUXT_CONTACT_WEBHOOK_URL / NUXT_CONTACT_INBOX
    contactWebhookUrl: '',
    contactInbox: '',
    // Strapi — ตั้งผ่าน NUXT_CMS_URL / NUXT_CMS_TOKEN / NUXT_CMS_PREVIEW_TOKEN
    cmsUrl: '',
    cmsToken: '',
    cmsPreviewToken: '',
    // NUXT_PREVIEW_SECRET (HMAC ของ cookie igen_preview) / NUXT_REVALIDATE_SECRET
    previewSecret: '',
    revalidateSecret: '',
    public: {
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL || 'https://igen.igenco.co.th',
    },
  },

  nitro: {
    compressPublicAssets: { gzip: true, brotli: true },
  },

  features: {
    // ไม่มี third-party request — inline critical CSS ให้ LCP ดีที่สุด
    inlineStyles: true,
  },
})
