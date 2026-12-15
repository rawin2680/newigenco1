<script setup lang="ts">
// กล่องไฮไลต์แบบ Bento ใต้แคตตาล็อกสินค้าบนหน้าแรก
// ข้อมูล: ผลงานจริงจาก CMS (portfolio cases), โลโก้ลูกค้าจาก shared/clientLogos, ที่เหลือเป็นข้อเท็จจริงของบริษัทที่มีในเว็บอยู่แล้ว
import { computed } from 'vue'
import { Award, BadgeCheck, Building2, Sparkles, MapPin, Landmark } from 'lucide-vue-next'
import { useStrapiContent } from '~/composables/useStrapiContent'
import { useStablePublishedData } from '~/composables/useStablePublishedData'
import { clientLogos } from '~/shared/clientLogos'

import { isPathPublished, mergeNavbarConfig } from '~/shared/navbarConfig'

const { t } = useSiteText()
const { getPortfolioCases, getProducts } = useStrapiContent()
const cases = await useStablePublishedData('home-highlight-cases', getPortfolioCases)

const products = await useStablePublishedData('home-highlight-products', getProducts)
const requestFetch = useRequestFetch()
const { data: navbar, refresh: refreshNavbar } = await useAsyncData('home-highlight-navbar', () =>
  requestFetch<{ data: unknown }>('/api/navbar-config')
)
useLiveRefresh(async () => { await refreshNavbar() })
const showHrAi = computed(() => products.value?.some(product => product.slug === 'hr-ai')
  && isPathPublished(mergeNavbarConfig(navbar.value?.data).items, '/products/hr-ai'))

const caseList = computed(() => (cases.value || []).filter(c => c.clientName))
const logoPreview = clientLogos.slice(0, 6)
const fill = (text: string, count: number) => text.replace('{count}', String(count))
</script>

<template>
  <section id="highlights" class="hh-section no-heading-bar scroll-mt-20">
    <div class="hh-wrap">
      <div class="hh-head">
        <p class="hh-eyebrow">{{ t('hlEyebrow') }}</p>
        <h2 class="hh-title">IGENCO <em>{{ t('hlTitleHighlight') }}</em></h2>
      </div>

      <div class="hh-grid">
        <!-- รางวัล HR.ai -->
        <NuxtLink v-if="showHrAi" to="/products/hr-ai" class="hh-tile hh-tile--photo hh-span2 hh-row2">
          <img src="/images/products/hr-ai-award-ceremony.jpg" alt="" loading="lazy" class="hh-photo">
          <div class="hh-photo-shade" />
          <div class="hh-photo-body">
            <span class="hh-pill hh-pill--dark"><Award class="size-3.5" />AWARD</span>
            <h3 class="hh-award-title">{{ t('hlAwardTitle') }}</h3>
            <p>{{ t('hlAwardText') }}</p>
          </div>
        </NuxtLink>

        <!-- ประสบการณ์ -->
        <div class="hh-tile hh-tile--green">
          <span class="hh-pill hh-pill--light">{{ t('hlYearsPill') }}</span>
          <div class="hh-big">14+</div>
          <p>{{ t('hlYearsText') }}</p>
        </div>

        <!-- ISO -->
        <div class="hh-tile">
          <div class="hh-iso-head">
            <span class="hh-pill"><BadgeCheck class="size-3.5" />CERTIFIED</span>
            <img src="/images/news/tuv-nord-iso29110-logo.png" alt="TÜV NORD ISO/IEC 29110" loading="lazy" class="hh-iso-logo">
          </div>
          <h3>ISO/IEC 29110</h3>
          <p>{{ t('hlIsoText') }}</p>
        </div>

        <!-- ลูกค้า -->
        <a href="#clients" class="hh-tile">
          <span class="hh-pill"><Building2 class="size-3.5" />TRUSTED BY</span>
          <h3>{{ fill(t('hlClientsTitle'), clientLogos.length) }}</h3>
          <p>{{ t('hlClientsText') }}</p>
          <div class="hh-avatars">
            <span v-for="logo in logoPreview" :key="logo.id"><img :src="logo.image" :alt="logo.name" loading="lazy"></span>
          </div>
        </a>

        <!-- ผู้ช่วย AI -->
        <div class="hh-tile hh-tile--dark">
          <span class="hh-pill hh-pill--dark"><Sparkles class="size-3.5" />AI ASSISTANT</span>
          <h3>{{ t('hlAiTitle') }}</h3>
          <div class="hh-chat" aria-hidden="true">
            <div class="hh-chat-q">{{ t('hlAiQuestion') }}</div>
            <div class="hh-chat-a">{{ t('hlAiAnswer') }}</div>
          </div>
        </div>

        <!-- ผลงานจริงจาก CMS -->
        <div v-if="caseList.length" class="hh-tile hh-span2 hh-cases">
          <div class="min-w-0 flex-1">
            <span class="hh-pill"><MapPin class="size-3.5" />{{ t('hlCasesPill') }}</span>
            <h3>{{ fill(t('hlCasesTitle'), caseList.length) }}</h3>
            <ul class="hh-case-list">
              <li v-for="item in caseList.slice(0, 4)" :key="item.id">{{ item.clientName }}</li>
            </ul>
          </div>
        </div>

        <!-- BOI -->
        <div class="hh-tile hh-tile--green" :class="caseList.length ? 'hh-span2' : 'hh-span4'">
          <span class="hh-pill hh-pill--light"><Landmark class="size-3.5" />BOI · 4232</span>
          <h3 class="hh-boi-title">{{ t('hlBoiTitle') }}</h3>
          <p>{{ t('hlBoiText') }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hh-section { position: relative; z-index: 10; background: #f8fafc; padding: 6rem 0; color: #0a2e21; }
:root.dark .hh-section { background: #020c08; color: #e8f5ee; }
.hh-wrap { margin: 0 auto; max-width: 1280px; padding: 0 2.5rem; }
.hh-head { text-align: center; }
.hh-eyebrow { margin-bottom: .6rem; font-size: .8rem; font-weight: 700; letter-spacing: .25em; text-transform: uppercase; color: #00a854; }
.hh-title { margin: 0; font-size: clamp(2rem, 4vw, 2.75rem); font-weight: 900; line-height: 1.2; }
.hh-title em { font-style: normal; color: #00a854; }
:root.dark .hh-title em, :root.dark .hh-eyebrow { color: #6eebb0; }

.hh-grid { margin-top: 2.9rem; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); grid-auto-rows: minmax(210px, auto); gap: 1.1rem; }
.hh-span2 { grid-column: span 2; }
.hh-span4 { grid-column: span 4; }
.hh-row2 { grid-row: span 2; }

.hh-tile { position: relative; display: block; overflow: hidden; border-radius: 1.75rem; border: 1px solid #e2e8f0; background: #fff; padding: 1.6rem; box-shadow: 0 12px 34px rgb(2 44 34 / .06); color: inherit; transition: transform .25s, box-shadow .25s; }
a.hh-tile:hover { transform: translateY(-4px); box-shadow: 0 18px 44px rgb(2 44 34 / .12); }
:root.dark .hh-tile { border-color: rgb(110 235 176 / .14); background: #0c1d16; box-shadow: none; }
.hh-tile h3 { position: relative; z-index: 2; margin: 0 0 .35rem; font-size: 1.25rem; font-weight: 800; }
.hh-tile p { position: relative; z-index: 2; margin: 0; font-size: .875rem; line-height: 1.6; color: #64748b; }
:root.dark .hh-tile p { color: rgb(232 245 238 / .7); }

/* กล่องเขียว (14+ / BOI): แบบ C เขียวเข้ม + แสงเขียวจากมุม + ลายตารางจาง */
.hh-section .hh-tile.hh-tile--green { border: 1px solid rgb(110 235 176 / .28); color: #ecfdf4; box-shadow: 0 24px 50px -22px rgb(0 60 35 / .7);
  background:
    radial-gradient(70% 110% at 105% -5%, rgb(0 230 118 / .9), transparent 58%),
    radial-gradient(40% 60% at 60% 0%, rgb(110 235 176 / .35), transparent 70%),
    radial-gradient(70% 90% at -10% 120%, rgb(110 235 176 / .35), transparent 60%),
    linear-gradient(160deg, #03261b, #063d29); }
.hh-tile--green::before { content: ""; position: absolute; inset: 0; z-index: 1; opacity: .5; pointer-events: none;
  background-image: linear-gradient(rgb(110 235 176 / .12) 1px, transparent 1px), linear-gradient(90deg, rgb(110 235 176 / .12) 1px, transparent 1px);
  background-size: 28px 28px;
  -webkit-mask-image: radial-gradient(80% 80% at 80% 20%, #000, transparent 75%); mask-image: radial-gradient(80% 80% at 80% 20%, #000, transparent 75%); }
.hh-tile--green::after { content: ""; position: absolute; inset: -40%; z-index: 1; pointer-events: none;
  background: conic-gradient(from 200deg at 70% 30%, transparent 0 70%, rgb(110 235 176 / .18) 80%, transparent 90%); }
.hh-tile--green h3 { color: #ecfdf4; }
.hh-tile--green p { color: rgb(232 245 238 / .78) !important; }
.hh-tile--green .hh-pill--light { border: 1px solid rgb(110 235 176 / .3); background: rgb(110 235 176 / .16) !important; color: #6eebb0 !important; }
.hh-tile--green .hh-big { position: relative; z-index: 2; background: linear-gradient(180deg, #fff, #6eebb0); -webkit-background-clip: text; background-clip: text; color: transparent; filter: drop-shadow(0 0 18px rgb(0 200 100 / .45)); }
.hh-tile--dark { border: none; background: linear-gradient(150deg, #022c22, #05663f); color: #fff; }
:root.dark .hh-tile--dark { border: 1px solid rgb(110 235 176 / .2); }

.hh-pill { position: relative; z-index: 2; margin-bottom: .6rem; display: inline-flex; align-items: center; gap: .3rem; border-radius: 9999px; background: rgb(0 200 100 / .12); padding: .25rem .65rem; font-size: .72rem; font-weight: 700; color: #007a42; }
:root.dark .hh-pill { background: rgb(110 235 176 / .14); color: #6eebb0; }
.hh-pill--light { background: rgb(255 255 255 / .2) !important; color: #fff !important; }
.hh-pill--dark { background: rgb(110 235 176 / .18) !important; color: #6eebb0 !important; }

.hh-big { font-size: 4rem; font-weight: 900; line-height: 1; letter-spacing: -.03em; }

.hh-tile--photo { padding: 0; border: none; background: #022c22; color: #fff; }
.hh-photo { position: absolute; inset: 0; height: 100%; width: 100%; object-fit: cover; opacity: .55; transition: transform .6s; }
.hh-tile--photo:hover .hh-photo { transform: scale(1.04); }
.hh-photo-shade { position: absolute; inset: 0; background: linear-gradient(0deg, #022c22 15%, rgb(2 44 34 / .2) 70%); }
.hh-photo-body { position: absolute; left: 1.9rem; right: 1.9rem; bottom: 1.75rem; }
.hh-photo-body p { color: rgb(236 253 244 / .78) !important; }
.hh-award-title { font-size: clamp(1.4rem, 2.2vw, 1.9rem) !important; line-height: 1.3; }

.hh-iso-head { display: flex; align-items: flex-start; justify-content: space-between; gap: .75rem; }
.hh-iso-logo { position: relative; z-index: 2; margin-top: -.4rem; height: 3.6rem; width: auto; flex: none; }

.hh-avatars { position: relative; z-index: 2; margin-top: .9rem; display: flex; }
.hh-avatars span { margin-left: -.6rem; display: flex; height: 3.1rem; width: 3.1rem; align-items: center; justify-content: center; overflow: hidden; border-radius: 9999px; border: 2px solid #fff; background: #fff; box-shadow: 0 4px 10px rgb(0 0 0 / .1); }
.hh-avatars span:first-child { margin-left: 0; }
.hh-avatars img { max-height: 2.3rem; max-width: 2.3rem; object-fit: contain; }

.hh-chat { position: relative; z-index: 2; margin-top: .5rem; display: flex; flex-direction: column; gap: .45rem; }
.hh-chat-q, .hh-chat-a { max-width: 92%; border-radius: 1rem; padding: .45rem .75rem; font-size: .82rem; line-height: 1.45; }
.hh-chat-q { align-self: flex-end; border-bottom-right-radius: .25rem; background: #00c864; font-weight: 600; color: #022c22; }
.hh-chat-a { border: 1px solid rgb(110 235 176 / .25); border-bottom-left-radius: .25rem; background: rgb(255 255 255 / .1); color: #ecfdf4; }

.hh-cases { display: flex; gap: 1.4rem; align-items: center; }
.hh-case-list { margin: .4rem 0 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr)); gap: .35rem 1.2rem; }
.hh-case-list li { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: .85rem; color: #475569; }
.hh-case-list li::before { content: '●'; margin-right: .45rem; font-size: .6rem; color: #00c864; vertical-align: middle; }
:root.dark .hh-case-list li { color: rgb(232 245 238 / .75); }
.hh-boi-title { font-size: 1.5rem !important; }

@media (max-width: 1023px) {
  .hh-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .hh-span4 { grid-column: span 2; }
}
@media (max-width: 639px) {
  .hh-section { padding: 4rem 0; }
  .hh-wrap { padding: 0 1.25rem; }
  .hh-grid { grid-template-columns: minmax(0, 1fr); grid-auto-rows: auto; }
  .hh-span2, .hh-span4 { grid-column: auto; }
  .hh-tile { min-height: 190px; }
  .hh-row2 { grid-row: auto; min-height: 320px; }
}
</style>
