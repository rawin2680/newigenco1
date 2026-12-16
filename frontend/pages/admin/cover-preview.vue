<script setup lang="ts">
import HeroSection from '~/components/HeroSection.vue'
import AppHeader from '~/components/AppHeader.vue'
import HomePopup from '~/components/HomePopup.vue'
import type { CoverLocale, HeroByLocale } from '~/shared/siteCover'

// ตัวอย่างหน้าปกเว็บในหลังบ้าน: ใช้ AppHeader และ HeroSection ตัวจริงของหน้าแรก
// รับข้อความที่กำลังแก้ (และ Popup ที่กำลังดู) จากหลังบ้านผ่าน postMessage
definePageMeta({ layout: false })
useSeoMeta({ robots: 'noindex, nofollow' })

const siteCover = useSiteCover()
const siteLogo = useSiteLogo()
const { locale, setLocale } = useLocale()
const popup = ref<{ id: string; title: Record<CoverLocale, string>; images: string[] } | null>(null)

function receive(event: MessageEvent) {
  if (event.origin !== window.location.origin || event.source !== window.parent || event.data?.type !== 'igenco-cover-preview') return
  siteCover.value = (event.data.hero as HeroByLocale) ?? null
  if (event.data.locale === 'th' || event.data.locale === 'en' || event.data.locale === 'zh') locale.value = event.data.locale
  siteLogo.value = event.data.logo ?? null
  popup.value = event.data.popup ?? null
  document.documentElement.classList.toggle('dark', Boolean(event.data.theme))
}
onMounted(() => {
  window.addEventListener('message', receive)
  if (window.parent !== window) window.parent.postMessage('igenco-cover-preview-ready', window.location.origin)
})
onBeforeUnmount(() => window.removeEventListener('message', receive))
void setLocale
</script>

<template>
  <main class="home-depth relative min-h-screen">
    <AppHeader />
    <HeroSection :show-products="true" :show-contact="true" />
    <HomePopup :popup="popup" :locale="locale" preview />
  </main>
</template>

<style src="~/assets/css/home-depth.css"></style>
