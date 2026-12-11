<script setup lang="ts">
// กล่องอธิบายสั้น ๆ ว่าบล็อกในตัวแก้เนื้อหาไปขึ้นบนหน้าเว็บแบบใหม่อย่างไร (สินค้า ข่าว เกี่ยวกับเรา)
defineProps<{ firstPhotoNote?: boolean }>()
</script>

<template>
  <div class="rounded-xl border border-emerald-600/15 bg-emerald-500/5 p-3 text-[11.5px] leading-relaxed">
    <p class="font-bold text-[#007a3d] dark:text-[#5dffa8]">บล็อกด้านล่างจะไปขึ้นบนหน้าเว็บแบบนี้</p>
    <ul class="mt-1 list-disc space-y-0.5 pl-4 opacity-80">
      <li><b>หัวข้อ</b> = เริ่มบทใหม่ มีเลขใหญ่ 01, 02, … ติดด้านซ้าย และเป็นปุ่มลัดด้านบนของเนื้อหา</li>
      <li><b>หัวข้อย่อย (ข้อความ)</b> = ย่อหน้าในบทนั้น ถ้าทุกบรรทัดขึ้นต้นด้วย "- " จะกลายเป็นการ์ดรายการมีเครื่องหมายถูก</li>
      <li><b>รูปภาพ</b> = รูปในบทนั้น<template v-if="firstPhotoNote"> รูปแรกของหน้าจะใช้เป็นรูปใหญ่ถ้ายังไม่มีรูปหลัก</template></li>
    </ul>
  </div>
</template>
