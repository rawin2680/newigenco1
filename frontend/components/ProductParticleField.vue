<script setup lang="ts">
// พื้นหลังอนุภาคเชื่อมเส้นแบบเครือข่ายประสาท (canvas 2D เบา ไม่ต้องใช้ WebGL)
// หยุดวาดเมื่อเลื่อนพ้นจอ และวาดภาพนิ่งเมื่อผู้ใช้ตั้งค่าลดการเคลื่อนไหว
const props = defineProps<{ accent: string }>()
const canvas = ref<HTMLCanvasElement | null>(null)

let frame = 0
let running = false
let cleanup: (() => void) | undefined

onMounted(() => {
  const el = canvas.value
  const ctx = el?.getContext('2d')
  if (!el || !ctx) return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  let width = 0
  let height = 0
  const pointer = { x: -9999, y: -9999, tx: 0, ty: 0, ox: 0, oy: 0 }
  type P = { x: number; y: number; z: number; vx: number; vy: number }
  let points: P[] = []
  let link = 110

  const resize = () => {
    width = el.clientWidth
    height = el.clientHeight
    el.width = width * dpr
    el.height = height * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    link = Math.min(150, Math.max(90, Math.sqrt(width * height) / 7))
    const count = Math.round(Math.min(110, Math.max(36, (width * height) / 14000)))
    points = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      z: 0.35 + Math.random() * 0.65,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25
    }))
    if (!running) draw()
  }

  const hex = props.accent.replace('#', '')
  const rgb = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16)).join(',')

  function draw() {
    ctx!.clearRect(0, 0, width, height)
    pointer.ox += (pointer.tx - pointer.ox) * 0.05
    pointer.oy += (pointer.ty - pointer.oy) * 0.05
    for (const p of points) {
      if (running) {
        p.x += p.vx
        p.y += p.vy
        if (p.x < -20) p.x = width + 20
        if (p.x > width + 20) p.x = -20
        if (p.y < -20) p.y = height + 20
        if (p.y > height + 20) p.y = -20
        const dx = p.x - pointer.x
        const dy = p.y - pointer.y
        const d = Math.hypot(dx, dy)
        if (d < 140 && d > 0) {
          p.x += (dx / d) * 0.9 * p.z
          p.y += (dy / d) * 0.9 * p.z
        }
      }
    }
    const shift = (p: P) => [p.x + pointer.ox * 24 * p.z, p.y + pointer.oy * 24 * p.z] as const
    for (let i = 0; i < points.length; i++) {
      const [ax, ay] = shift(points[i]!)
      for (let j = i + 1; j < points.length; j++) {
        const [bx, by] = shift(points[j]!)
        const d = Math.hypot(ax - bx, ay - by)
        if (d < link) {
          ctx!.strokeStyle = `rgba(${rgb},${(1 - d / link) * 0.35})`
          ctx!.lineWidth = 0.7
          ctx!.beginPath()
          ctx!.moveTo(ax, ay)
          ctx!.lineTo(bx, by)
          ctx!.stroke()
        }
      }
    }
    for (const p of points) {
      const [x, y] = shift(p)
      ctx!.fillStyle = p.z > 0.8 ? 'rgba(160,255,210,0.9)' : `rgba(${rgb},${0.35 + p.z * 0.5})`
      ctx!.beginPath()
      ctx!.arc(x, y, 0.8 + p.z * 1.6, 0, Math.PI * 2)
      ctx!.fill()
    }
    if (running) frame = requestAnimationFrame(draw)
  }

  const start = () => {
    if (running || reduce) return
    running = true
    frame = requestAnimationFrame(draw)
  }
  const stop = () => {
    running = false
    cancelAnimationFrame(frame)
  }
  const onMove = (event: PointerEvent) => {
    const rect = el.getBoundingClientRect()
    pointer.x = event.clientX - rect.left
    pointer.y = event.clientY - rect.top
    pointer.tx = (event.clientX / window.innerWidth - 0.5) * 2
    pointer.ty = (event.clientY / window.innerHeight - 0.5) * 2
  }
  const onLeave = () => { pointer.x = -9999; pointer.y = -9999 }

  resize()
  const observer = new IntersectionObserver(([entry]) => entry?.isIntersecting ? start() : stop())
  observer.observe(el)
  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(el)
  window.addEventListener('pointermove', onMove, { passive: true })
  document.addEventListener('pointerleave', onLeave)
  const onVisibility = () => document.hidden ? stop() : start()
  document.addEventListener('visibilitychange', onVisibility)
  cleanup = () => {
    stop()
    observer.disconnect()
    resizeObserver.disconnect()
    window.removeEventListener('pointermove', onMove)
    document.removeEventListener('pointerleave', onLeave)
    document.removeEventListener('visibilitychange', onVisibility)
  }
})
onBeforeUnmount(() => cleanup?.())
</script>

<template>
  <canvas ref="canvas" class="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />
</template>
