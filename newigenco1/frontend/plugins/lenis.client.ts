import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export default defineNuxtPlugin((nuxtApp) => {
  if (!import.meta.client) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  gsap.registerPlugin(ScrollTrigger)

  const lenis = new Lenis({
    lerp: 0.085,
    smoothWheel: true,
    prevent: (node) => {
      if (window.location.pathname.startsWith('/admin')) return true
      return Boolean(node.closest('[role="dialog"], [data-news-editor-scroll], .overflow-y-auto'))
    }
  })

  lenis.on('scroll', ScrollTrigger.update)

  const tick = (time: number) => {
    lenis.raf(time * 1000)
  }
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)

  nuxtApp.hook('page:finish', () => {
    ScrollTrigger.refresh()
  })
})
