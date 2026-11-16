<script setup lang="ts">
import type { IconName } from '~/types/content'

/** Inline SVG icon set — ไม่มี icon font / CDN / third-party request */
const props = withDefaults(
  defineProps<{ name: IconName, size?: number | string, label?: string }>(),
  { size: 24 },
)

const paths: Record<IconName, string> = {
  'shield': 'M12 3l7 3v5.5c0 4.2-2.9 7.9-7 8.5-4.1-.6-7-4.3-7-8.5V6l7-3z',
  'server': 'M4 5h16v5H4zM4 14h16v5H4zM7.5 7.5h.01M7.5 16.5h.01',
  'document': 'M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5zM14 3v5h5M9 13h6M9 17h4',
  'search': 'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4.2-4.2',
  'graph': 'M6 18a2 2 0 100-4 2 2 0 000 4zM18 8a2 2 0 100-4 2 2 0 000 4zM18 20a2 2 0 100-4 2 2 0 000 4zM7.6 15.2l8.8-8.4M7.9 16.6l8.2 1.8',
  'chat': 'M20 12c0 4-3.6 7-8 7-1 0-2-.2-2.9-.5L4 20l1.6-3.7C4.6 15.1 4 13.6 4 12c0-4 3.6-7 8-7s8 3 8 7z',
  'flow': 'M4 6h6M14 6h6M4 18h6M14 18h6M12 8v8M10 6a2 2 0 104 0 2 2 0 10-4 0M10 18a2 2 0 104 0 2 2 0 10-4 0',
  'plug': 'M9 3v6M15 3v6M7 9h10v3a5 5 0 01-10 0V9zM12 17v4',
  'academy': 'M12 4l9 4.5-9 4.5-9-4.5L12 4zM6 11v4.5c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V11',
  'chart': 'M4 20h16M7 16v-5M12 16V7M17 16v-8',
  'lock': 'M6 11h12v9H6zM9 11V7.5a3 3 0 016 0V11M12 15v2',
  'cpu': 'M7 7h10v10H7zM10 10h4v4h-4zM9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4',
  'stamp': 'M9 4h6v4l1.5 3H7.5L9 8V4zM5 15h14v3H5zM5 20h14',
  'layers': 'M12 3l9 4.5-9 4.5-9-4.5L12 3zM3 12l9 4.5 9-4.5M3 16.5L12 21l9-4.5',
  'route': 'M6 4v10a4 4 0 004 4h4M18 18l-3-3M18 18l-3 3',
  'check': 'M4 12.5l5 5L20 6.5',
  'cross': 'M6 6l12 12M18 6L6 18',
  'alert': 'M12 4l9 16H3l9-16zM12 10v4M12 17h.01',
  'arrow-right': 'M5 12h14M13 6l6 6-6 6',
  'quote': 'M8 6H5a2 2 0 00-2 2v3a2 2 0 002 2h3v3a2 2 0 01-2 2M19 6h-3a2 2 0 00-2 2v3a2 2 0 002 2h3v3a2 2 0 01-2 2',
  'sparkle': 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3zM19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16z',
  'users': 'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM3 20a6 6 0 0112 0M17 11a3 3 0 100-6M18 20a5.5 5.5 0 00-2-4.2',
  'briefcase': 'M4 8h16v11H4zM9 8V6a2 2 0 012-2h2a2 2 0 012 2v2M4 13h16',
  'settings': 'M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.6 1.6 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.6 1.6 0 00-1.8-.3 1.6 1.6 0 00-1 1.5V21a2 2 0 11-4 0v-.1A1.6 1.6 0 008 19.4a1.6 1.6 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.6 1.6 0 00.3-1.8 1.6 1.6 0 00-1.5-1H2a2 2 0 110-4h.1A1.6 1.6 0 004.6 8a1.6 1.6 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.6 1.6 0 001.8.3H9a1.6 1.6 0 001-1.5V2a2 2 0 114 0v.1a1.6 1.6 0 001 1.5 1.6 1.6 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.6 1.6 0 00-.3 1.8V9a1.6 1.6 0 001.5 1H22a2 2 0 110 4h-.1a1.6 1.6 0 00-1.5 1z',
  'scale': 'M12 3v18M7 21h10M6 7l-3 6h6l-3-6zM18 7l-3 6h6l-3-6zM4 7h16',
  'monitor': 'M3 5h18v11H3zM9 20h6M12 16v4',
  'headset': 'M4 13v-1a8 8 0 0116 0v1M4 13h2.5a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-5zM20 13h-2.5a1 1 0 00-1 1v4a1 1 0 001 1H19a1 1 0 001-1v-5z',
  'trending': 'M3 17l6-6 4 4 7-7M15 8h6v6',
  'cloud': 'M7 18a4 4 0 01-.4-8A6 6 0 0118 10.5a3.75 3.75 0 01-.4 7.5H7z',
  'hybrid': 'M8 6h8M8 18h8M6 8v8M18 8v8M4 6a2 2 0 104 0 2 2 0 10-4 0M16 6a2 2 0 104 0 2 2 0 10-4 0M4 18a2 2 0 104 0 2 2 0 10-4 0M16 18a2 2 0 104 0 2 2 0 10-4 0',
  'mail': 'M3 6h18v12H3zM3 7l9 6 9-6',
  'phone': 'M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a1 1 0 01-1 1A16 16 0 013 5a1 1 0 011-1z',
  'pin': 'M12 21s7-5.6 7-11a7 7 0 10-14 0c0 5.4 7 11 7 11zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',
  'rocket': 'M5 15l-2 6 6-2M9 15l-3-3a9 9 0 0112-8 9 9 0 01-8 12l-3-3zM14 10a1.5 1.5 0 100-3 1.5 1.5 0 000 3z',
  'code': 'M9 8l-5 4 5 4M15 8l5 4-5 4M13 5l-2 14',
  'box': 'M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3zM4 7.5l8 4.5 8-4.5M12 12v9',
}

const d = computed(() => paths[props.name] ?? paths.check)
</script>

<template>
  <svg
    :width="size" :height="size" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"
    :aria-hidden="label ? undefined : 'true'" :aria-label="label" :role="label ? 'img' : undefined"
    focusable="false"
  >
    <path :d="d" />
  </svg>
</template>
