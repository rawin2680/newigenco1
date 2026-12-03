<script setup lang="ts">
// Popup that explains what each admin role can do. The lists mirror the real checks:
// requireAdminUser (admin + adminsystem) and requireAdminSystemUser (adminsystem only)
// in server/utils/auth.ts. Update both together if permissions change.
import { onBeforeUnmount, watch } from 'vue'
import { Check, X, Clock, ShieldCheck, UserCog } from 'lucide-vue-next'

const open = defineModel<boolean>({ default: false })
defineProps<{ currentRole?: string }>()

const roles = [
  {
    id: 'adminsystem',
    title: 'adminsystem',
    subtitle: 'ผู้ดูแลระบบสูงสุด',
    icon: ShieldCheck,
    can: [
      'ทำได้ทุกอย่างที่ admin ทำได้',
      'เปิดเมนู "จัดการผู้ดูแลระบบ": เพิ่มบัญชีใหม่ และอนุมัติคนที่รออนุมัติ',
      'เปลี่ยนตำแหน่งของผู้ดูแลคนอื่น และตั้งรหัสผ่านใหม่ให้',
      'ลบบัญชีผู้ดูแลคนอื่น',
      'ดูประวัติการใช้งาน (ใครแก้อะไร เมื่อไร) ในหน้าแดชบอร์ด'
    ],
    cannot: [
      'ลบบัญชีของตัวเอง',
      'ลดตำแหน่งของตัวเองลงเป็น admin หรือ pending'
    ]
  },
  {
    id: 'admin',
    title: 'admin',
    subtitle: 'ผู้ดูแลเนื้อหา',
    icon: UserCog,
    can: [
      'เพิ่ม แก้ไข และเผยแพร่สินค้าและข่าว',
      'อัปโหลดรูปภาพและไฟล์เอกสาร',
      'แก้เมนูบนหัวเว็บ',
      'แก้หน้าเกี่ยวกับเรา: ประวัติ ค่านิยม นโยบาย PDPA และร่วมงานกับเรา',
      'แก้หน้าติดต่อเราและแผนที่',
      'เปลี่ยนชื่อและรหัสผ่านของตัวเอง ที่ "จัดการโปรไฟล์" (ต้องใส่รหัสเดิม)',
      'อ่านข้อความติดต่อ และอัปเดตสถานะการติดต่อกลับ',
      'ลบสินค้า ข่าว และข้อความติดต่อ (ย้ายไปถังขยะ)',
      'กู้คืนรายการที่ถูกลบ จากเมนู "ถังขยะ"'
    ],
    cannot: [
      'เพิ่ม อนุมัติ หรือลบบัญชีผู้ดูแล',
      'ดูประวัติการใช้งาน',
      'ตั้งรหัสผ่านใหม่ให้ตัวเองเมื่อลืมรหัส (ให้ adminsystem ตั้งให้)'
    ]
  },
  {
    id: 'pending',
    title: 'pending',
    subtitle: 'รออนุมัติ',
    icon: Clock,
    can: [
      'เข้าสู่ระบบได้ แต่เห็นแค่หน้าแจ้งว่ากำลังรออนุมัติ',
      'คนที่เข้าสู่ระบบด้วย Google ครั้งแรกจะได้ตำแหน่งนี้ก่อน'
    ],
    cannot: [
      'ดูหรือแก้ข้อมูลใดๆ จนกว่า adminsystem จะอนุมัติเป็น admin หรือ adminsystem'
    ]
  }
]

const onKey = (e: KeyboardEvent) => {
  if (e.key === 'Escape') open.value = false
}
watch(open, (v) => {
  if (typeof window === 'undefined') return
  if (v) window.addEventListener('keydown', onKey)
  else window.removeEventListener('keydown', onKey)
}, { immediate: true })
onBeforeUnmount(() => {
  if (typeof window !== 'undefined') window.removeEventListener('keydown', onKey)
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      @click.self="open = false"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="roles-guide-title"
        class="w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-3xl bg-white dark:bg-[#061f16] text-[#022C22] dark:text-white border border-[#00C864]/25 shadow-2xl p-5 sm:p-7 space-y-5"
      >
        <div class="flex items-start justify-between gap-4">
          <div>
            <h2 id="roles-guide-title" class="text-lg sm:text-xl font-extrabold">แต่ละตำแหน่งทำอะไรได้บ้าง</h2>
            <p class="text-xs sm:text-sm opacity-70 mt-1">
              ตำแหน่งของคุณตอนนี้: <span class="font-mono font-bold text-[#00A854] dark:text-[#00FF88]">{{ currentRole || 'admin' }}</span>
            </p>
          </div>
          <button
            type="button"
            class="p-2 rounded-xl opacity-70 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            aria-label="ปิดหน้าต่างนี้"
            @click="open = false"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="grid gap-4 md:grid-cols-3">
          <section
            v-for="role in roles"
            :key="role.id"
            :class="[
              'rounded-2xl border p-4 space-y-3',
              role.id === currentRole
                ? 'border-[#00C864] bg-[#00C864]/10'
                : 'border-current/10 bg-black/[0.02] dark:bg-white/[0.03]'
            ]"
          >
            <div class="flex items-center gap-2">
              <component :is="role.icon" class="w-5 h-5 text-[#00A854] dark:text-[#00FF88] shrink-0" />
              <div class="min-w-0">
                <div class="font-mono font-extrabold text-sm">{{ role.title }}</div>
                <div class="text-xs opacity-70">{{ role.subtitle }}</div>
              </div>
              <span
                v-if="role.id === currentRole"
                class="ml-auto text-[10px] font-bold rounded-full px-2 py-0.5 bg-[#00C864] text-[#022C22]"
              >คุณ</span>
            </div>

            <div>
              <div class="text-xs font-bold mb-1.5">ทำได้</div>
              <ul class="space-y-1.5">
                <li v-for="item in role.can" :key="item" class="flex gap-2 text-xs leading-relaxed">
                  <Check class="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#00A854] dark:text-[#00FF88]" />
                  <span>{{ item }}</span>
                </li>
              </ul>
            </div>

            <div>
              <div class="text-xs font-bold mb-1.5">ทำไม่ได้</div>
              <ul class="space-y-1.5">
                <li v-for="item in role.cannot" :key="item" class="flex gap-2 text-xs leading-relaxed opacity-80">
                  <X class="w-3.5 h-3.5 mt-0.5 shrink-0 text-red-500" />
                  <span>{{ item }}</span>
                </li>
              </ul>
            </div>
          </section>
        </div>

        <p class="text-[11px] opacity-60">
          ต้องการเปลี่ยนตำแหน่งหรือรหัสผ่าน ติดต่อผู้ที่มีตำแหน่ง adminsystem
        </p>
      </div>
    </div>
  </Teleport>
</template>
