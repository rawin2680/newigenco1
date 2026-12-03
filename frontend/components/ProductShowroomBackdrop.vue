<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import * as THREE from 'three'

const wrapRef = ref<HTMLElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)

let renderer: THREE.WebGLRenderer | null = null
let scene: THREE.Scene | null = null
let camera: THREE.PerspectiveCamera | null = null
let cubeGroup: THREE.Group | null = null
let glassCube: THREE.Mesh | null = null
let innerCore: THREE.Mesh | null = null
let particles: THREE.Points | null = null
let rafId: number | null = null
let observer: IntersectionObserver | null = null
let isVisible = true
let mouseX = 0
let mouseY = 0
let smoothX = 0
let smoothY = 0
let scrollProgress = 0

const onPointerMove = (e: MouseEvent) => {
  if (!wrapRef.value) return
  const rect = wrapRef.value.getBoundingClientRect()
  mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1
  mouseY = -(((e.clientY - rect.top) / rect.height) * 2 - 1)
}

const onScrollUpdate = () => {
  if (!wrapRef.value) return
  const rect = wrapRef.value.getBoundingClientRect()
  const vh = window.innerHeight || 800
  const raw = (vh - rect.top) / (vh + rect.height)
  scrollProgress = Math.min(1, Math.max(0, raw))
}

onMounted(() => {
  if (!import.meta.client || !canvasRef.value || !wrapRef.value) return
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const width = wrapRef.value.clientWidth || 320
  const height = wrapRef.value.clientHeight || 260

  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100)
  camera.position.set(0, 0.2, 5.2)

  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.value,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    })
  } catch {
    renderer = null
    return
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
  renderer.setSize(width, height, false)

  // Lighting for crisp 3D isometric shading (matching IGENCO 3D iG logo)
  const ambient = new THREE.AmbientLight(0xffffff, 0.85)
  scene.add(ambient)
  const topLight = new THREE.DirectionalLight(0xffffff, 1.45)
  topLight.position.set(2.5, 5, 3.5)
  scene.add(topLight)
  const keyLight = new THREE.PointLight(0x00ff88, 12, 20)
  keyLight.position.set(3, 3.5, 4)
  scene.add(keyLight)
  const rimLight = new THREE.PointLight(0x00c864, 8, 18)
  rimLight.position.set(-3.5, -2.5, 3)
  scene.add(rimLight)

  // IGENCO 3D Isometric "iG" Cube Logo
  cubeGroup = new THREE.Group()

  const darkEmeraldMat = new THREE.MeshStandardMaterial({
    color: 0x00994c,
    emissive: 0x022c22,
    emissiveIntensity: 0.35,
    roughness: 0.28,
    metalness: 0.12
  })

  const brightGreenMat = new THREE.MeshStandardMaterial({
    color: 0x4cc936,
    emissive: 0x00a854,
    emissiveIntensity: 0.28,
    roughness: 0.24,
    metalness: 0.1
  })

  const edgeLineMat = new THREE.LineBasicMaterial({
    color: 0x00ff88,
    transparent: true,
    opacity: 0.22
  })

  const addBlock = (w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material) => {
    const geo = new THREE.BoxGeometry(w, h, d)
    const mesh = new THREE.Mesh(geo, mat)
    mesh.position.set(x, y, z)
    cubeGroup!.add(mesh)
    cubeGroup!.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeLineMat))
    return mesh
  }

  // 1. Back-left "C / [" frame + "i" stem & floating dot (dark emerald)
  addBlock(0.36, 1.72, 0.36, -0.68, 0, -0.68, darkEmeraldMat)       // Back-left vertical pillar
  addBlock(0.36, 0.36, 1.36, -0.68, 0.68, -0.18, darkEmeraldMat)    // Top-left bar
  addBlock(0.36, 0.36, 1.36, -0.68, -0.68, -0.18, darkEmeraldMat)   // Bottom-left bar
  addBlock(1.0, 0.36, 0.36, -0.18, 0.68, -0.68, darkEmeraldMat)     // Back-top bar
  addBlock(1.0, 0.36, 0.36, -0.18, -0.68, -0.68, darkEmeraldMat)    // Back-bottom bar

  // "i" stem + floating dot on front-left
  addBlock(0.34, 0.96, 0.34, -0.68, -0.16, 0.36, darkEmeraldMat)    // "i" vertical stem
  addBlock(0.34, 0.34, 0.34, -0.68, 0.62, 0.36, brightGreenMat)     // "i" dot

  // 2. Front-right bold "G" (bright IGENCO green)
  addBlock(0.36, 1.72, 0.36, -0.14, 0, 0.68, brightGreenMat)        // "G" left spine
  addBlock(1.02, 0.36, 0.36, 0.36, 0.68, 0.68, brightGreenMat)      // "G" top bar
  addBlock(1.02, 0.36, 0.36, 0.36, -0.68, 0.68, brightGreenMat)     // "G" bottom bar
  addBlock(0.36, 0.96, 0.36, 0.69, -0.2, 0.68, brightGreenMat)      // "G" right lower stem
  addBlock(0.56, 0.34, 0.36, 0.42, 0.11, 0.68, brightGreenMat)      // "G" inner crossbar

  // Invisible reference for scroll emissive pulse
  glassCube = addBlock(0.28, 0.28, 0.28, 0, 0, 0, darkEmeraldMat)

  cubeGroup.rotation.set(0.38, -0.55, 0)
  scene.add(cubeGroup)

  // Subtle Floating Particles
  const count = 48
  const positions = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 6.5
    positions[i * 3 + 1] = (Math.random() - 0.5) * 4.2
    positions[i * 3 + 2] = (Math.random() - 0.5) * 3.0
  }
  const pGeo = new THREE.BufferGeometry()
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  const pMat = new THREE.PointsMaterial({ color: 0x00ff88, size: 0.055, transparent: true, opacity: 0.65 })
  particles = new THREE.Points(pGeo, pMat)
  scene.add(particles)

  const handleResize = () => {
    if (!wrapRef.value || !renderer || !camera) return
    const w = wrapRef.value.clientWidth || 320
    const h = wrapRef.value.clientHeight || 260
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.setSize(w, h, false)
  }

  window.addEventListener('resize', handleResize)
  window.addEventListener('mousemove', onPointerMove, { passive: true })
  window.addEventListener('scroll', onScrollUpdate, { passive: true })
  onScrollUpdate()

  observer = new IntersectionObserver(
    (entries) => {
      isVisible = Boolean(entries[0]?.isIntersecting)
    },
    { threshold: 0.05 }
  )
  observer.observe(wrapRef.value)

  if (reducedMotion) {
    renderer.render(scene, camera)
    return
  }

  const clock = new THREE.Clock()
  const animate = () => {
    rafId = requestAnimationFrame(animate)
    if (!isVisible || !renderer || !scene || !camera || !cubeGroup) return

    const t = clock.getElapsedTime()
    smoothX += (mouseX - smoothX) * 0.06
    smoothY += (mouseY - smoothY) * 0.06

    cubeGroup.rotation.y = -0.55 + Math.sin(t * 0.55) * 0.35 + smoothX * 0.45 + scrollProgress * Math.PI * 0.65
    cubeGroup.rotation.x = 0.38 + Math.sin(t * 0.7) * 0.1 - smoothY * 0.3 + scrollProgress * 0.35
    cubeGroup.position.y = Math.sin(t * 1.4) * 0.08

    if (glassCube) {
      const mat = glassCube.material as THREE.MeshStandardMaterial
      mat.emissiveIntensity = 0.3 + scrollProgress * 0.4
    }

    if (particles) {
      particles.rotation.y = t * 0.06 + smoothX * 0.15 + scrollProgress * 0.4
    }

    renderer.render(scene, camera)
  }
  animate()

  onBeforeUnmount(() => {
    window.removeEventListener('resize', handleResize)
  })
})

onBeforeUnmount(() => {
  if (import.meta.client) {
    window.removeEventListener('mousemove', onPointerMove)
    window.removeEventListener('scroll', onScrollUpdate)
  }
  if (rafId !== null) cancelAnimationFrame(rafId)
  observer?.disconnect()
  renderer?.dispose()
})
</script>

<template>
  <div ref="wrapRef" class="relative w-full h-[240px] sm:h-[290px] flex items-center justify-center select-none pointer-events-none">
    <!-- Glowing Orbital Ring -->
    <div
      aria-hidden="true"
      class="absolute w-52 h-52 sm:w-64 sm:h-64 rounded-full border border-[#00FF88]/25 shadow-[0_0_80px_rgba(0,255,136,0.22)] animate-pulse"
    />
    <div
      aria-hidden="true"
      class="absolute w-64 h-24 rounded-full border border-[#00FF88]/20 rotate-[-16deg] blur-[0.5px]"
    />
    <canvas ref="canvasRef" class="relative z-10 w-full h-full" aria-hidden="true" />
  </div>
</template>
