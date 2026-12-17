<script setup lang="ts">
const { tr } = useSiteText()
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { MessageSquare, X, Send, Sparkles, ArrowUpRight } from 'lucide-vue-next'
import { useLocale } from '~/composables/useLocale'

interface ChatMessage {
  role: 'bot' | 'user'
  text: string
  link?: { label: string; href: string }
}

const { locale } = useLocale()
const isOpen = ref(false)
const input = ref('')

const copy = computed(() => {
  if (locale.value === 'en') {
    return {
      title: 'IGENCO AI Assistant',
      subtitle: 'Ask about products, solutions, or contact sales',
      placeholder: 'Type your question (e.g., queue system, HR, ERP)...',
      greeting: 'Hello! Welcome to IGENCO. How can I help you find the right software solution today?',
      quick: [
        { label: 'Queue System (iGenQ)', q: 'iGenQ' },
        { label: 'Document System (i-SmartSoft)', q: 'i-SmartSoft' },
        { label: 'HR.ai & Regist.ai', q: 'HR' },
        { label: 'Contact Sales / Demo', q: 'contact' }
      ],
      fallback: 'Thank you for your interest! You can explore all 11 IGENCO systems or contact our team directly for a free consultation.',
      fallbackLink: { label: 'Contact Our Team', href: '/contact' }
    }
  }
  if (locale.value === 'zh') {
    return {
      title: 'IGENCO 智能助手',
      subtitle: '咨询产品方案、系统功能或预约演示',
      placeholder: '输入您想了解的内容（例如：排队系统、HR、ERP）...',
      greeting: '您好！欢迎来到 IGENCO。我可以帮您推荐最适合贵公司的软件解决方案。',
      quick: [
        { label: '智能排队系统 (iGenQ)', q: 'iGenQ' },
        { label: '电子公文系统 (i-SmartSoft)', q: 'i-SmartSoft' },
        { label: 'HR.ai 与 Regist.ai', q: 'HR' },
        { label: '联系销售 / 预约演示', q: 'contact' }
      ],
      fallback: '感谢您的咨询！您可以查看全部 11 套系统，或直接联系我们的顾问团队获取免费方案建议。',
      fallbackLink: { label: '联系顾问团队', href: '/contact' }
    }
  }
  return {
    title: computed(() => tr('ผู้ช่วยอัจฉริยะ IGENCO')),
    subtitle: 'สอบถามข้อมูลผลิตภัณฑ์ แนะนำระบบ หรือขอคำปรึกษา',
    placeholder: 'พิมพ์คำถาม เช่น ระบบคิว, สารบรรณ, HR, ติดต่อ...',
    greeting: 'สวัสดีครับ! ยินดีต้อนรับสู่ บริษัท ไอเจนโก้ จำกัด สนใจสอบถามระบบงานหรือโซลูชันด้านไหน แจ้งได้เลยครับ',
    quick: [
      { label: 'ระบบคิวอัจฉริยะ (iGenQ)', q: 'iGenQ' },
      { label: 'ระบบสารบรรณ (i-SmartSoft)', q: 'i-SmartSoft' },
      { label: 'ระบบบุคคล (HR.ai)', q: 'HR' },
      { label: 'ติดต่อฝ่ายขาย / ขอใบเสนอราคา', q: 'contact' }
    ],
    fallback: 'ขอบคุณที่สนใจครับ สามารถดูผลิตภัณฑ์ทั้งหมด 11 ระบบ หรือติดต่อทีมผู้เชี่ยวชาญเพื่อขอคำปรึกษาฟรีได้ทันทีเลยครับ',
    fallbackLink: { label: 'ติดต่อขอคำปรึกษาฟรี', href: '/contact' }
  }
})

const customMessages = ref<ChatMessage[]>([])
const messages = computed<ChatMessage[]>(() => [
  { role: 'bot', text: copy.value.greeting },
  ...customMessages.value
])

function resolveReply(query: string): ChatMessage {
  const q = query.toLowerCase()
  if (/igenq|คิว|queue|โรงพยาบาล|hospital|排队/.test(q)) {
    return {
      role: 'bot',
      text: locale.value === 'en'
        ? 'iGenQ is our smart queue management system used by leading hospitals and government agencies.'
        : locale.value === 'zh'
          ? 'iGenQ 是我们的智能排队管理系统，广泛应用于各大医院和政府机构。'
          : 'แนะนำระบบ iGenQ ระบบบริหารจัดการคิวอัจฉริยะ รองรับทั้งโรงพยาบาล หน่วยงานราชการ และศูนย์บริการครับ',
      link: { label: 'ดูรายละเอียด iGenQ', href: '/products/igenq' }
    }
  }
  if (/smartsoft|สารบรรณ|เอกสาร|e-office|doc|公文/.test(q)) {
    return {
      role: 'bot',
      text: locale.value === 'en'
        ? 'i-SMARTSOFT is our complete e-Office & electronic document management system.'
        : locale.value === 'zh'
          ? 'i-SMARTSOFT 是完整的电子政务与无纸化办公系统。'
          : 'แนะนำ i-SMARTSOFT โปรแกรมระบบบริหารสำนักงานอิเล็กทรอนิกส์ (e-Office) และงานสารบรรณครบวงจรครับ',
      link: { label: 'ดูรายละเอียด i-SMARTSOFT', href: '/products/i-smartsoft' }
    }
  }
  if (/hr|บุคคล|เงินเดือน|ลงทะเบียน|regist|人事/.test(q)) {
    return {
      role: 'bot',
      text: locale.value === 'en'
        ? 'HR.ai streamlines human resources & payroll, while Regist.ai handles smart event registration.'
        : locale.value === 'zh'
          ? 'HR.ai 助力高效人力资源管理，Regist.ai 提供智能会议与活动签到方案。'
          : 'แนะนำ HR.ai สำหรับบริหารงานบุคคลและองค์กรยุคใหม่ (หรือ Regist.ai สำหรับระบบลงทะเบียนอัจฉริยะ) ครับ',
      link: { label: 'ดูรายละเอียด HR.ai', href: '/products/hr-ai' }
    }
  }
  if (/erp|finsoft|บัญชี|การเงิน|pos|อสังหา|ecommerce|ค้าขาย/.test(q)) {
    return {
      role: 'bot',
      text: locale.value === 'en'
        ? 'We offer i-FINSOFT ERP for enterprise finance and iPOS / iMme / i-RealEstate for commerce.'
        : locale.value === 'zh'
          ? '我们提供 i-FINSOFT ERP 财务系统以及 iPOS / iMme 电商解决方案。'
          : 'แนะนำ i-FINSOFT – ERP สำหรับงานบริหารองค์กร/การเงิน หรือ iPOS สำหรับงานขายหน้าร้านครับ',
      link: { label: 'ดูรายละเอียด i-FINSOFT – ERP', href: '/products/i-finsoft' }
    }
  }
  if (/ติดต่อ|ราคา|สาธิต|โทร|contact|demo|price|联系/.test(q)) {
    return {
      role: 'bot',
      text: locale.value === 'en'
        ? 'You can contact our sales team directly for a free demo or quotation (Tel: 0-2523-3559).'
        : locale.value === 'zh'
          ? '您可以直接联系我们的销售团队预约免费演示或获取报价（电话：0-2523-3559）。'
          : 'ติดต่อฝ่ายขายหรือนัดสาธิตระบบได้ฟรีครับ โทร 0-2523-3559 หรือกรอกฟอร์มติดต่อออนไลน์ได้เลยครับ',
      link: { label: 'ไปหน้าติดต่อเรา', href: '/contact' }
    }
  }
  return {
    role: 'bot',
    text: copy.value.fallback,
    link: copy.value.fallbackLink
  }
}

function sendQuery(raw?: string) {
  const text = (raw ?? input.value).trim()
  if (!text) return
  if (!raw) input.value = ''
  customMessages.value.push({ role: 'user', text })
  customMessages.value.push(resolveReply(text))
}

// เปิดหน้าต่างพร้อมคำถามจากที่อื่นในหน้า (เช่น กล่อง "ถาม AI" บนหน้าแรก)
function onAskEvent(e: Event) {
  const text = String((e as CustomEvent<string>).detail || '').trim()
  isOpen.value = true
  if (text) sendQuery(text)
}
onMounted(() => window.addEventListener('igenco:ask-ai', onAskEvent))
onBeforeUnmount(() => window.removeEventListener('igenco:ask-ai', onAskEvent))
</script>

<template>
  <div class="fixed bottom-5 right-5 z-40">
    <!-- Chat Panel -->
    <div
      v-if="isOpen"
      class="mb-3 w-[min(330px,calc(100vw-2.5rem))] sm:w-[360px] max-h-[calc(100dvh-10.5rem)] rounded-2xl bg-white/95 dark:bg-[#041a11]/95 backdrop-blur-xl border border-[#00C864]/30 shadow-2xl overflow-hidden flex flex-col"
    >
      <!-- Header -->
      <div class="shrink-0 px-4 py-3 bg-gradient-to-r from-[#033222] to-[#008A45] text-white flex items-center justify-between">
        <div class="flex items-center gap-2.5">
          <span class="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center">
            <Sparkles class="w-4 h-4 text-[#00FF88]" />
          </span>
          <div>
            <div class="text-xs font-extrabold tracking-wide">{{ tr(copy.title) }}</div>
            <div class="text-[11px] text-emerald-100/80">{{ tr(copy.subtitle) }}</div>
          </div>
        </div>
        <button
          type="button"
          aria-label="Close assistant"
          class="p-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
          @click="isOpen = false"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- Messages -->
      <div class="min-h-0 flex-1 p-3.5 space-y-2.5 max-h-[290px] overflow-y-auto text-xs">
        <div
          v-for="(msg, idx) in messages"
          :key="idx"
          :class="msg.role === 'user' ? 'flex justify-end' : 'flex justify-start'"
        >
          <div
            :class="[
              'max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed space-y-1.5',
              msg.role === 'user'
                ? 'bg-[#00994C] text-white rounded-br-sm'
                : 'bg-black/5 dark:bg-white/10 text-[#0F172A] dark:text-slate-100 rounded-bl-sm'
            ]"
          >
            <p>{{ tr(msg.text) }}</p>
            <NuxtLink
              v-if="msg.link"
              :to="msg.link.href"
              class="inline-flex items-center gap-1 font-bold text-[#008A45] dark:text-[#00FF88] hover:underline"
              @click="isOpen = false"
            >
              <span>{{ tr(msg.link.label) }}</span>
              <ArrowUpRight class="w-3.5 h-3.5" />
            </NuxtLink>
          </div>
        </div>

        <!-- Quick Chips -->
        <div class="flex flex-wrap gap-1.5 pt-1">
          <button
            v-for="item in copy.quick"
            :key="item.label"
            type="button"
            class="px-2.5 py-1 rounded-full border border-[#00C864]/30 bg-[#00C864]/10 hover:bg-[#00C864]/20 text-[11px] font-semibold text-[#008A45] dark:text-[#00FF88] transition-colors cursor-pointer"
            @click="sendQuery(item.label)"
          >
            {{ tr(item.label) }}
          </button>
        </div>
      </div>

      <!-- Input -->
      <form class="shrink-0 p-2.5 border-t border-black/10 dark:border-white/10 flex items-center gap-2" @submit.prevent="sendQuery()">
        <input
          v-model="input"
          type="text"
          :placeholder="tr(copy.placeholder)"
          class="flex-1 px-3 py-2 rounded-xl bg-black/5 dark:bg-white/10 text-xs focus:outline-none focus:ring-2 focus:ring-[#00C864]/50"
        >
        <button
          type="submit"
          aria-label="Send message"
          class="p-2 rounded-xl bg-[#00C864] text-[#022C22] hover:bg-[#00FF88] transition-colors cursor-pointer"
        >
          <Send class="w-4 h-4" />
        </button>
      </form>
    </div>

    <!-- Floating Toggle Button -->
    <button
      type="button"
      aria-label="Open IGENCO AI Assistant"
      class="ml-auto flex items-center gap-2 px-4 py-3 rounded-full bg-[#00994C] hover:bg-[#00C864] text-white font-bold text-xs shadow-xl shadow-[#00994C]/30 hover:scale-105 active:scale-95 transition-all cursor-pointer"
      @click="isOpen = !isOpen"
    >
      <span class="relative flex h-2.5 w-2.5">
        <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00FF88] opacity-75" />
        <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#00FF88]" />
      </span>
      <MessageSquare class="w-4 h-4" />
      <span class="hidden sm:inline">AI Assistant</span>
    </button>
  </div>
</template>
