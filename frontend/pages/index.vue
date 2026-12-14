<script setup lang="ts">
import AppHeader from '~/components/AppHeader.vue'
import HeroSection from '~/components/HeroSection.vue'
import AboutSection from '~/components/AboutSection.vue'
import KineticBand from '~/components/KineticBand.vue'
import HomeProducts from '~/components/HomeProducts.vue'
import HomeHighlights from '~/components/HomeHighlights.vue'
import NewsSection from '~/components/NewsSection.vue'
import ContactFooter from '~/components/ContactFooter.vue'
import { isPathPublished, isSectionPublished, mergeNavbarConfig } from '~/shared/navbarConfig'
const requestFetch = useRequestFetch()
const { data: navbar, refresh: refreshNavbar } = await useAsyncData('home-visibility', () =>
  requestFetch<{ data: unknown }>('/api/navbar-config')
)
const navItems = computed(() => mergeNavbarConfig(navbar.value?.data).items)
const showSection = (section: string) => isSectionPublished(navItems.value, section)
useLiveRefresh(async () => { await refreshNavbar() })
</script>

<template>
  <main class="home-depth min-h-screen relative selection:bg-[#00D26A] selection:text-[#022C22]">
    <!-- พื้นหลังอนุภาคสามเหลี่ยม 3D แบบเดียวกับหน้าสินค้า (โลโก้ → วงแหวน → คลื่น ตามการเลื่อนหน้า) -->
    <ProductParticleField accent="#00a854" :rest-alpha="0.3" />

    <!-- 1. แถบเมนูด้านบนแบบมาตรฐาน ใช้งานง่าย สบายตา (Modern Top Navbar) -->
    <AppHeader />

    <!-- 2. ส่วนหัว: แบนเนอร์หลักและไฮไลต์สำคัญ -->
    <HeroSection :show-products="showSection('products')" :show-contact="isPathPublished(navItems, '/contact')" />

    <!-- 3. กลุ่มผู้ใช้ผลิตภัณฑ์และพันธมิตร (Clients & Partner Ecosystem) -->
    <KineticBand />

    <!-- 4. แคตตาล็อกสินค้าและผลิตภัณฑ์ (Product Catalog) -->
    <HomeProducts v-if="showSection('products')" />

    <!-- 4.1 กล่องไฮไลต์บริษัทแบบ Bento (รางวัล มาตรฐาน ลูกค้า ผลงานจริง) -->
    <HomeHighlights />

    <!-- 5. ข่าวสารและกิจกรรมล่าสุด (News & Updates) -->
    <NewsSection v-if="showSection('news')" />

    <!-- 6. เกี่ยวกับเรา: บริษัท ไอเจนโก้ จำกัด (About IGENCO) -->
    <AboutSection v-if="showSection('about')" />

    <!-- 6.1 กล่องถามผู้ช่วย AI ก่อนฟอร์มติดต่อ -->

    <!-- 7. ฟอร์มติดต่อ สอบถามสินค้า หรือขอคำปรึกษา (Contact & Consultation) -->
    <ContactFooter />
  </main>
</template>
<style>
/* ตัวหนังสือมีมิติ (เฉพาะหน้าแรก): เงาซ้อนชั้นแบบนูน + ไล่สี + แสงเรือง
   ใช้หน่วย em ให้ความหนาของเงาปรับตามขนาดตัวอักษร และใช้ filter/text-shadow จึงไม่ขยับเลย์เอาต์ */

/* หัวข้อใหญ่บนแบนเนอร์เขียว: ตัวขาวนูนเป็นชั้นสีเขียว */
.home-depth .hero-title-3d {
  color: #fff;
  text-shadow:
    0 .012em 0 #dcf7e9,
    0 .024em 0 #b9ebd0,
    0 .036em 0 #90d7b2,
    0 .048em 0 #64bd90,
    0 .06em 0 #3e9b70,
    0 .072em 0 #237152,
    0 .09em .04em rgb(0 0 0 / .35),
    0 .18em .3em rgb(0 0 0 / .45),
    0 0 .9em rgb(0 255 136 / .18);
}

/* คำโปรยสีเขียว: ไล่สีเงา ๆ วิ่งช้า ๆ + เงานูน + แสงเรือง */
.home-depth .hero-tagline-3d {
  background: linear-gradient(100deg, #a7f3d0 0%, #00ff88 40%, #ecfdf5 55%, #6ee7b7 75%, #34d399 100%);
  background-size: 220% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  filter:
    drop-shadow(0 .03em 0 #0e6b45)
    drop-shadow(0 .03em 0 #074a30)
    drop-shadow(0 .12em .18em rgb(0 0 0 / .5))
    drop-shadow(0 0 .35em rgb(0 255 136 / .28));
  animation: home-depth-shine 7s ease-in-out infinite;
}

/* ตัวเลขในแถบข้อมูลบริษัท */
.home-depth .hero-kpi-3d {
  text-shadow: 0 .05em 0 #065f3c, 0 .1em .15em rgb(0 0 0 / .4), 0 0 .6em rgb(0 255 136 / .45);
}

/* หัวข้อของแต่ละส่วนบนพื้นสว่าง: เงานูนสีเขียวอ่อน + เงาตกนุ่ม ๆ */
.home-depth .heading-unified:not(.heading-on-dark) .heading-title,
.home-depth .pl-title,
.home-depth .hh-title,
.home-depth .aa-title {
  filter:
    drop-shadow(0 .025em 0 #c7eed9)
    drop-shadow(0 .025em 0 #a3dcbf)
    drop-shadow(0 .12em .16em rgb(2 44 34 / .16))
    drop-shadow(0 .3em .5em rgb(0 168 84 / .1));
}
.home-depth .pl-title {
  background: linear-gradient(180deg, #0b1424 30%, #0a3d2a 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  /* เผื่อที่ให้สระ/วรรณยุกต์ไทยด้านบน-ล่างไม่ถูกตัด โดยไม่ขยับเลย์เอาต์ */
  padding: .16em 0 .1em;
  margin-top: calc(.75rem - .16em);
  margin-bottom: -.1em;
}

/* หัวข้อบนพื้นเข้ม (เช่น กลุ่มลูกค้า) */
.home-depth .heading-on-dark .heading-title {
  filter:
    drop-shadow(0 .025em 0 #2f8a63)
    drop-shadow(0 .025em 0 #155c3f)
    drop-shadow(0 .14em .2em rgb(0 0 0 / .45))
    drop-shadow(0 0 .5em rgb(0 255 136 / .18));
}

/* โหมดมืด: หัวข้อที่อยู่บนพื้นเข้มใช้เงาสีเขียวเข้มแทน */
:root.dark .home-depth .heading-unified:not(.heading-on-dark) .heading-title,
:root.dark .home-depth .hh-title,
:root.dark .home-depth .aa-title {
  filter:
    drop-shadow(0 .025em 0 #0f5a3b)
    drop-shadow(0 .025em 0 #083a26)
    drop-shadow(0 .14em .2em rgb(0 0 0 / .55))
    drop-shadow(0 0 .45em rgb(0 255 136 / .16));
}

@keyframes home-depth-shine {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}
@media (prefers-reduced-motion: reduce) {
  .home-depth .hero-tagline-3d { animation: none; }
}
/* พื้นหลังอนุภาค: ให้ส่วนสีอ่อนโปร่งใสในโหมดสว่าง เพื่อให้เห็นอนุภาคด้านหลัง (ส่วนสีเข้มยังทึบเหมือนเดิม) */
:root:not(.dark) .home-depth > section:not(:first-of-type) {
  background-color: transparent !important;
}
</style>

