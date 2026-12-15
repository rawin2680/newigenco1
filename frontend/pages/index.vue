<script setup lang="ts">
import AppHeader from '~/components/AppHeader.vue'
import HeroSection from '~/components/HeroSection.vue'
import AboutSection from '~/components/AboutSection.vue'
import KineticBand from '~/components/KineticBand.vue'
import HomeProducts from '~/components/HomeProducts.vue'
import NewsSection from '~/components/NewsSection.vue'
import ContactFooter from '~/components/ContactFooter.vue'
import HomePopup from '~/components/HomePopup.vue'
import { isPathPublished, isSectionPublished, mergeNavbarConfig } from '~/shared/navbarConfig'
import type { CoverLocale, HeroByLocale } from '~/shared/siteCover'
const requestFetch = useRequestFetch()
const { data: navbar, refresh: refreshNavbar } = await useAsyncData('home-visibility', () =>
  requestFetch<{ data: unknown }>('/api/navbar-config')
)
const navItems = computed(() => mergeNavbarConfig(navbar.value?.data).items)
const showSection = (section: string) => isSectionPublished(navItems.value, section)
// ข้อความหน้าปกและ Popup วันสำคัญที่เผยแพร่จากหลังบ้าน
const siteCover = useSiteCover()
const { locale } = useLocale()
const { data: coverData, refresh: refreshCover } = await useAsyncData('home-cover', () =>
  requestFetch<{ hero: HeroByLocale | null; popups: { id: string; title: Record<CoverLocale, string>; image: string; updatedAt: string }[] }>('/api/site-cover')
)
siteCover.value = coverData.value?.hero ?? null
watch(coverData, value => { siteCover.value = value?.hero ?? null })
const livePopup = computed(() => coverData.value?.popups?.[0] ?? null)
useLiveRefresh(async () => { await Promise.all([refreshNavbar(), refreshCover()]) })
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

    <!-- 4.1 ส่วน "IGENCO ในภาพเดียว" (HomeHighlights) ถูกซ่อนจากหน้าแรกตามคำขอ คืนได้โดยเพิ่ม <HomeHighlights /> กลับตรงนี้ -->

    <!-- 5. ข่าวสารและกิจกรรมล่าสุด (News & Updates) -->
    <NewsSection v-if="showSection('news')" />

    <!-- 6. เกี่ยวกับเรา: บริษัท ไอเจนโก้ จำกัด (About IGENCO) -->
    <AboutSection v-if="showSection('about')" />

    <!-- 6.1 กล่องถามผู้ช่วย AI ก่อนฟอร์มติดต่อ -->

    <!-- 7. ฟอร์มติดต่อ สอบถามสินค้า หรือขอคำปรึกษา (Contact & Consultation) -->
    <ContactFooter />

    <ClientOnly><HomePopup :popup="livePopup" :locale="locale" /></ClientOnly>
  </main>
</template>
<style src="~/assets/css/home-depth.css"></style>


