<script setup lang="ts">
withDefaults(
  defineProps<{
    code?: number
    title?: string
    body?: string
    /** true = ใช้ clearError (มี error state ต้องล้าง) · false = ลิงก์ธรรมดา */
    useClearError?: boolean
  }>(),
  {
    code: 404,
    title: 'ไม่พบหน้าที่ต้องการ',
    body: 'ลิงก์อาจถูกย้ายหรือพิมพ์ไม่ถูกต้อง ลองกลับไปที่หน้าแรกเพื่อเริ่มใหม่',
    useClearError: false,
  },
)

function goHome() {
  clearError({ redirect: '/' })
}
</script>

<template>
  <IgSection tone="soft" grid>
    <div class="mx-auto max-w-lg py-14 text-center">
      <p class="font-mono text-sm font-bold tracking-[0.2em] text-accent-fg">
        {{ code }}
      </p>
      <h1 class="mt-4 text-3xl">
        {{ title }}
      </h1>
      <p class="mt-4 text-fg-muted">
        {{ body }}
      </p>
      <div class="mt-8 flex flex-wrap justify-center gap-3">
        <IgButton v-if="useClearError" size="lg" @click="goHome">
          กลับหน้าแรก
        </IgButton>
        <IgButton v-else to="/" size="lg">
          กลับหน้าแรก
        </IgButton>
        <IgButton to="/contact" variant="secondary" size="lg">
          ติดต่อทีม
        </IgButton>
      </div>
    </div>
  </IgSection>
</template>
