<script setup lang="ts">
import AppHeader from '~/components/AppHeader.vue'
import HeroSection from '~/components/HeroSection.vue'
import AboutSection from '~/components/AboutSection.vue'
import KineticBand from '~/components/KineticBand.vue'
import HomeProducts from '~/components/HomeProducts.vue'
import HomeHighlights from '~/components/HomeHighlights.vue'
import HomeProductBand from '~/components/HomeProductBand.vue'
import HomeAskAi from '~/components/HomeAskAi.vue'
import NewsSection from '~/components/NewsSection.vue'
import ContactFooter from '~/components/ContactFooter.vue'
</script>

<template>
  <main class="min-h-screen relative selection:bg-[#00D26A] selection:text-[#022C22]">
    <!-- 1. แถบเมนูด้านบนแบบมาตรฐาน ใช้งานง่าย สบายตา (Modern Top Navbar) -->
    <AppHeader />

    <!-- 2. ส่วนหัว: แบนเนอร์หลักและไฮไลต์สำคัญ -->
    <HeroSection />

    <!-- 3. กลุ่มผู้ใช้ผลิตภัณฑ์และพันธมิตร (Clients & Partner Ecosystem) -->
    <KineticBand />

    <!-- 4. แคตตาล็อกสินค้าและผลิตภัณฑ์ (Product Catalog) -->
    <HomeProducts />

    <!-- 4.1 กล่องไฮไลต์บริษัทแบบ Bento (รางวัล มาตรฐาน ลูกค้า ผลงานจริง) -->
    <HomeHighlights />

    <!-- 5. ข่าวสารและกิจกรรมล่าสุด (News & Updates) -->
    <NewsSection />

    <!-- 5.1 แถบชื่อผลิตภัณฑ์ตัวใหญ่วิ่ง -->
    <HomeProductBand />

    <!-- 6. เกี่ยวกับเรา: บริษัท ไอเจนโก้ จำกัด (About IGENCO) -->
    <AboutSection />

    <!-- 6.1 กล่องถามผู้ช่วย AI ก่อนฟอร์มติดต่อ -->
    <HomeAskAi />

    <!-- 7. ฟอร์มติดต่อ สอบถามสินค้า หรือขอคำปรึกษา (Contact & Consultation) -->
    <ContactFooter />
  </main>
</template>
