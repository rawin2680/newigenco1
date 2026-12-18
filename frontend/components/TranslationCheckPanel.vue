<script setup lang="ts">
const props = defineProps<{ kinds?: Array<'news' | 'product' | 'page'> }>()
const { items, loaded, refresh } = useTranslationStatus()
const busy = ref(false)
const message = ref('')
const open = ref(false)

const scoped = computed(() => items.value.filter(item => !props.kinds || props.kinds.includes(item.kind)))
const missing = computed(() => scoped.value.filter(item => item.missingEn || item.missingZh))
const kindName: Record<string, string> = { news: 'ข่าว', product: 'สินค้า', page: 'หน้าเว็บ' }

onMounted(() => { if (!loaded.value) refresh() })

const failures = ref<Array<{ key: string; title: string; reason: string }>>([])

async function fillAll() {
  busy.value = true
  message.value = ''
  failures.value = []
  try {
    for (let round = 0; round < 30; round++) {
      const result = await $fetch<{ data: { done: number; remaining: number; failed: Array<{ key: string; title: string; reason: string }> } }>(
        '/api/admin/translation-fill', { method: 'POST', body: { skip: failures.value.map(item => item.key) } })
      failures.value.push(...result.data.failed)
      message.value = result.data.remaining ? `กำลังแปล... เหลืออีก ${result.data.remaining} รายการ` : ''
      if (!result.data.remaining) break
      if (!result.data.done && result.data.failed.length === 0) break
    }
    await refresh()
    message.value = failures.value.length
      ? `แปลไม่สำเร็จ ${failures.value.length} รายการ ดูเหตุผลด้านล่าง (รายการที่แปลได้แล้วถูกบันทึกไว้)`
      : missing.value.length
        ? 'ยังมีรายการที่ขาดคำแปล กดอีกครั้ง'
        : 'แปลครบแล้ว กรุณาเปิดอ่านทวนก่อนเผยแพร่ โดยเฉพาะชื่อ IGENCO และชื่อสินค้า'
  } catch {
    message.value = 'แปลไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วลองใหม่'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section class="rounded-2xl border p-4 space-y-3"
    :class="missing.length ? 'border-amber-500/40 bg-amber-500/10' : 'border-emerald-500/30 bg-emerald-500/10'">
    <div class="flex flex-wrap items-center gap-3">
      <div class="min-w-0 flex-1">
        <h3 class="text-sm font-extrabold">ตรวจคำแปลภาษาอังกฤษ / จีน</h3>
        <p class="text-xs opacity-80">
          <template v-if="!loaded">กำลังตรวจ...</template>
          <template v-else-if="!missing.length">ทุกรายการมีคำแปล EN/ZH แล้ว</template>
          <template v-else>ยังมี {{ missing.length }} รายการที่ขาดคำแปล EN หรือ ZH (หน้าเว็บจะแสดงเป็นภาษาไทยจนกว่าจะแปล)</template>
        </p>
      </div>
      <button v-if="missing.length" type="button" class="rounded-lg border border-current/20 px-3 py-2 text-xs font-bold" @click="open = !open">
        {{ open ? 'ซ่อนรายการ' : 'ดูรายการที่ขาด' }}
      </button>
      <button type="button" :disabled="busy || !missing.length"
        class="rounded-xl bg-[#00A854] px-4 py-2 text-xs font-bold text-white disabled:opacity-50" @click="fillAll">
        {{ busy ? 'กำลังแปล...' : 'แปลให้ทั้งหมด' }}
      </button>
    </div>
    <ul v-if="open && missing.length" class="space-y-1 text-xs">
      <li v-for="item in missing" :key="item.kind + item.id" class="flex flex-wrap items-center gap-2">
        <span class="rounded bg-current/10 px-1.5 py-0.5 text-[10px] font-bold">{{ kindName[item.kind] }}</span>
        <span class="font-semibold">{{ item.title }}</span>
        <TranslationBadge :kind="item.kind" :id="item.id" />
      </li>
    </ul>
    <p v-if="message" class="text-xs font-semibold">{{ message }}</p>
    <ul v-if="failures.length" class="space-y-1 text-xs text-red-600 dark:text-red-300">
      <li v-for="item in failures" :key="item.key">• <b>{{ item.title }}</b>: {{ item.reason }}</li>
    </ul>
    <p class="text-[11px] opacity-70">
      คำแปลเป็นแบบเครื่องแปล ควรอ่านทวนก่อนเผยแพร่ ชื่อบริษัท IGENCO และชื่อสินค้าต้องไม่เปลี่ยน คำแปลที่คุณพิมพ์เองจะไม่ถูกทับ
    </p>
  </section>
</template>
