<script setup lang="ts">
// อนุภาคสามเหลี่ยม 3D (three.js) ประกอบเป็นโลโก้ IGENCO แล้วเปลี่ยนรูปตามการเลื่อนหน้า: โลโก้ → วงแหวน → คลื่น
// ใช้ Points + shader เดียว (เบา) ขยับหนีเมาส์ได้ และวาดภาพนิ่งเมื่อผู้ใช้ตั้งค่าลดการเคลื่อนไหว
// restAlpha: ความเข้มของอนุภาคเมื่อเลื่อนพ้นส่วนบนของหน้า (ค่าเดิม 0.35)
const props = defineProps<{ accent: string; restAlpha?: number }>()
const host = ref<HTMLElement | null>(null)
let dispose: (() => void) | undefined

onMounted(async () => {
  const el = host.value
  if (!el) return
  const THREE = await import('three')
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const mobile = window.innerWidth < 768
  const COUNT = mobile ? 3000 : 6500
  let shape = 'logo'
  // โลโก้ IGENCO: สุ่มพิกเซลจากไฟล์โลโก้จริง (รูปโปร่งใส) แล้วใช้เป็นตำแหน่งและสีของอนุภาค
  type LogoPt = { x: number; y: number; lum: number; r: number; g: number; b: number }
  const loadLogo = () => new Promise<LogoPt[] | null>((resolve) => {
    const img = new Image()
    img.onload = () => {
      const w = 183, h = Math.round(183 * img.naturalHeight / img.naturalWidth)
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h
      const c = cv.getContext('2d', { willReadFrequently: true })
      if (!c) return resolve(null)
      c.imageSmoothingQuality = 'high'; c.drawImage(img, 0, 0, w, h)
      const d = c.getImageData(0, 0, w, h).data
      const pts: LogoPt[] = []
      for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
        const o = (py * w + px) * 4
        if (d[o + 3]! > 150) pts.push({ x: px / w - 0.5, y: 0.5 - py / h, lum: (d[o]! * 0.3 + d[o + 1]! * 0.59 + d[o + 2]! * 0.11) / 255, r: d[o]! / 255, g: d[o + 1]! / 255, b: d[o + 2]! / 255 })
      }
      resolve(pts.length > 200 ? pts : null)
    }
    img.onerror = () => resolve(null)
    img.src = '/images/igenco-logo-3d.png'
  })
  const logoPts = shape === 'logo' ? await loadLogo() : null
  if (!logoPts) shape = 'blob'
  const logoCol = new Float32Array(COUNT * 3)

  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'high-performance' })
  const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
  renderer.setPixelRatio(dpr)
  el.appendChild(renderer.domElement)
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 50)
  camera.position.set(0, 0, 7)

  // ---- เป้าหมายรูปทรง 3 แบบ ----
  const rand = () => Math.random()
  const gauss = () => (rand() + rand() + rand() - 1.5) / 1.5
  const A = new Float32Array(COUNT * 3) // สมอง
  const B = new Float32Array(COUNT * 3) // วงแหวน
  const C = new Float32Array(COUNT * 3) // คลื่น
  for (let i = 0; i < COUNT; i++) {
    const k = i * 3
    const side = i % 2 ? 1 : -1
    const u = rand() * Math.PI * 2
    const v = Math.acos(2 * rand() - 1)
    let x = Math.sin(v) * Math.cos(u)
    let y = Math.cos(v)
    let z = Math.sin(v) * Math.sin(u)
    const x0 = x, y0 = y, z0 = z
    const fold = 1 + 0.07 * Math.sin(x * 9 + z * 5) * Math.cos(y * 7 + x * 3) + 0.04 * gauss()
    x = x * 1.15 * fold + side * 0.12
    y = y * fold * (y < -0.4 ? 0.8 : 1)
    z = z * 1.5 * fold
    A[k] = x * 1.25; A[k + 1] = y * 1.25; A[k + 2] = z * 1.25
    if (shape === 'logo' && logoPts) {
      let p = logoPts[Math.floor(rand() * logoPts.length)]!
      for (let t = 0; t < 6 && rand() > Math.min(1, Math.max(0.04, (p.lum - 0.08) / 0.26)); t++) p = logoPts[Math.floor(rand() * logoPts.length)]!
      A[k] = (p.x + (rand() - 0.5) * 0.0035) * 3.7
      A[k + 1] = (p.y + (rand() - 0.5) * 0.0035) * 3.7
      A[k + 2] = (p.lum - 0.4) * 0.3 + gauss() * 0.015
      const sh = 0.9 + rand() * 0.2
      const bo = 0.75 + p.lum * 0.6; logoCol[k] = Math.min(1, p.r * sh * bo); logoCol[k + 1] = Math.min(1, p.g * sh * bo); logoCol[k + 2] = Math.min(1, p.b * sh * bo)
    }
    const a = rand() * Math.PI * 2
    const b = rand() * Math.PI * 2
    const R = 1.7
    const r = 0.55 + 0.1 * gauss()
    B[k] = (R + r * Math.cos(b)) * Math.cos(a)
    B[k + 1] = r * Math.sin(b) * 1.1
    B[k + 2] = (R + r * Math.cos(b)) * Math.sin(a)
    const gx = (rand() - 0.5) * 7.5
    const gz = (rand() - 0.5) * 5
    C[k] = gx
    C[k + 1] = Math.sin(gx * 1.3) * 0.35 + Math.cos(gz * 1.7) * 0.3 - 0.9
    C[k + 2] = gz
  }
  // สี: ขาว / เหลือง / สีหลักของสินค้า
  const accent = new THREE.Color(props.accent)
  const yellow = new THREE.Color('#f59e0b')
  const white = new THREE.Color('#1e2a4a')
  const colors = new Float32Array(COUNT * 3)
  const seeds = new Float32Array(COUNT * 2)
  for (let i = 0; i < COUNT; i++) {
    const r = rand()
    const c = r < 0.46 ? white : r < 0.78 ? yellow : accent
    if (shape === 'logo') colors.set([logoCol[i * 3]!, logoCol[i * 3 + 1]!, logoCol[i * 3 + 2]!], i * 3)
    else colors.set([c.r, c.g, c.b], i * 3)
    seeds[i * 2] = rand() * Math.PI * 2
    seeds[i * 2 + 1] = 0.6 + rand() * 0.9
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(A, 3))
  geometry.setAttribute('aB', new THREE.BufferAttribute(B, 3))
  geometry.setAttribute('aC', new THREE.BufferAttribute(C, 3))
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 2))

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uMorph: { value: 0 },
      uTime: { value: 0 },
      uSize: { value: (mobile ? 13 : 19) * dpr * (shape === 'brain' ? 0.62 : shape === 'logo' ? 0.42 : 0.5) },
      uMouse: { value: new THREE.Vector2(9999, 9999) },
      uAlpha: { value: 1 }
    },
    vertexShader: `
      attribute vec3 aB; attribute vec3 aC; attribute vec3 aColor; attribute vec2 aSeed;
      uniform float uMorph; uniform float uTime; uniform float uSize; uniform vec2 uMouse;
      varying vec3 vColor; varying float vRot; varying float vDepth;
      void main() {
        float m1 = smoothstep(0.0, 1.0, clamp(uMorph, 0.0, 1.0));
        float m2 = smoothstep(0.0, 1.0, clamp(uMorph - 1.0, 0.0, 1.0));
        vec3 p = mix(mix(position, aB, m1), aC, m2);
        float mid = sin(3.14159 * fract(uMorph)) * step(0.001, fract(uMorph));
        p += vec3(sin(uTime * 0.6 + aSeed.x * 3.0), cos(uTime * 0.5 + aSeed.x * 5.0), sin(uTime * 0.4 + aSeed.x)) * (0.035 + mid * 0.35);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vec2 d = mv.xy - uMouse;
        float len = length(d);
        float push = smoothstep(1.3, 0.0, len);
        mv.xy += normalize(d + 0.0001) * push * 0.55;
        mv.z += push * 0.4;
        gl_Position = projectionMatrix * mv;
        float depth = clamp((-mv.z - 4.5) / 5.0, 0.0, 1.0);
        gl_PointSize = uSize * aSeed.y * (1.0 - depth * 0.5) * (5.5 / -mv.z) * (1.0 + push * 0.8);
        vColor = aColor; vRot = aSeed.x + uTime * 0.35 * aSeed.y; vDepth = depth;
      }`,
    fragmentShader: `
      varying vec3 vColor; varying float vRot; varying float vDepth; uniform float uAlpha;
      void main() {
        vec2 p = gl_PointCoord * 2.0 - 1.0;
        float c = cos(vRot), s = sin(vRot);
        p = mat2(c, -s, s, c) * p;
        float d = max(abs(p.x) * 0.866 + p.y * 0.5, -p.y) - 0.5;
        float edge = abs(d) - 0.07;
        float a = 1.0 - smoothstep(0.0, 0.1, edge);
        if (a < 0.02) discard;
        gl_FragColor = vec4(vColor, a * (1.0 - vDepth * 0.55) * uAlpha);
      }`
  })
  const points = new THREE.Points(geometry, material)
  const group = new THREE.Group()
  group.add(points)
  scene.add(group)

  const state = { morph: 0, x: 0, y: 0, scale: 1, alpha: 1 }
  const mouse = { x: 9999, y: 9999 }
  const size = () => {
    const w = window.innerWidth
    const h = window.innerHeight
    renderer.setSize(w, h)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  size()

  const target = () => {
    const doc = document.documentElement
    const max = Math.max(1, doc.scrollHeight - window.innerHeight)
    const p = Math.min(1, Math.max(0, window.scrollY / max))
    const wide = window.innerWidth >= 1024
    // 0 = สมอง (ฮีโร่) → 1 = วงแหวน (กลางหน้า) → 2 = คลื่น (ท้ายหน้า)
    const morph = p < 0.08 ? 0 : p < 0.45 ? (p - 0.08) / 0.37 : p < 0.62 ? 1 : p < 0.92 ? 1 + (p - 0.62) / 0.3 : 2
    const inHero = window.scrollY < window.innerHeight * 0.6
    // ช่วงอ่านเนื้อหา: ลดอนุภาคให้จางมาก เพื่อให้อ่านตัวหนังสือสบาย
    const firstChapter = document.querySelector('.pm-chapter')
    const cta = document.querySelector('.pm-cta')
    const reading = !!firstChapter && firstChapter.getBoundingClientRect().top < window.innerHeight * 0.7 && (!cta || cta.getBoundingClientRect().top > window.innerHeight * 0.9)
    return {
      morph,
      x: wide ? (inHero ? 2.15 : 0) : 0,
      scale: wide ? (inHero ? (shape === 'logo' ? 1 : shape === 'brain' ? 1.1 : 0.85) : 1) : (inHero ? 0.62 : 0.8),
      y: wide ? 0 : (inHero ? 1.35 : 0),
      alpha: reading ? 0.06 : window.scrollY < window.innerHeight * 0.5 ? 0.85 : (props.restAlpha ?? 0.35)
    }
  }

  const clock = new THREE.Clock()
  let frame = 0
  let running = false
  const render = () => {
    const t = target()
    const k = reduce ? 1 : 0.06
    state.morph += (t.morph - state.morph) * k
    state.x += (t.x - state.x) * k
    state.scale += (t.scale - state.scale) * k
    state.y += (t.y - state.y) * k
    state.alpha += (t.alpha - state.alpha) * k
    const time = reduce ? 0 : clock.getElapsedTime()
    material.uniforms.uMorph!.value = state.morph
    material.uniforms.uTime!.value = time
    material.uniforms.uAlpha!.value = state.alpha
    group.position.x = state.x
    group.position.y = state.y
    group.scale.setScalar(state.scale)
    group.rotation.y = shape === 'logo' ? (reduce ? -0.25 : Math.sin(time * 0.35) * 0.12 + window.scrollY * 0.0005) : reduce ? -0.5 : time * 0.12 + window.scrollY * 0.0012 - 0.5
    group.rotation.x = (shape === 'galaxy' ? 0.85 : 0.1) + (reduce ? 0 : Math.sin(time * 0.2) * 0.05)
    const halfH = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z
    const mx = mouse.x === 9999 ? 9999 : mouse.x * halfH * camera.aspect
    const my = mouse.y === 9999 ? 9999 : mouse.y * halfH
    ;(material.uniforms.uMouse!.value as InstanceType<typeof THREE.Vector2>).set(mx, my)
    renderer.render(scene, camera)
    if (running) frame = requestAnimationFrame(render)
  }
  const start = () => { if (!running && !reduce) { running = true; frame = requestAnimationFrame(render) } }
  const stop = () => { running = false; cancelAnimationFrame(frame) }
  const onMove = (e: PointerEvent) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1
    mouse.y = -((e.clientY / window.innerHeight) * 2 - 1)
  }
  const onLeave = () => { mouse.x = 9999; mouse.y = 9999 }
  const onVis = () => (document.hidden ? stop() : start())
  const onResize = () => { size(); if (reduce) render() }
  const onScroll = () => { if (reduce) render() }
  window.addEventListener('pointermove', onMove, { passive: true })
  document.addEventListener('pointerleave', onLeave)
  document.addEventListener('visibilitychange', onVis)
  window.addEventListener('resize', onResize)
  window.addEventListener('scroll', onScroll, { passive: true })
  render()
  start()
  dispose = () => {
    stop()
    window.removeEventListener('pointermove', onMove)
    document.removeEventListener('pointerleave', onLeave)
    document.removeEventListener('visibilitychange', onVis)
    window.removeEventListener('resize', onResize)
    window.removeEventListener('scroll', onScroll)
    geometry.dispose()
    material.dispose()
    renderer.dispose()
    renderer.domElement.remove()
  }
})
onBeforeUnmount(() => dispose?.())
</script>

<template>
  <div ref="host" class="pointer-events-none fixed inset-0 z-0" aria-hidden="true" />
</template>
