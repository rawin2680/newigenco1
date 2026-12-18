<script setup lang="ts">
import { inlineNewsText } from '~/shared/newsBlocks'

const { tr } = useSiteText()

defineProps<{ text?: string | null; links?: boolean }>()
</script>

<template>
  <span class="whitespace-pre-line"><component
    :is="part.tag === 'a' && (!links || !part.href) ? 'span' : part.tag"
    v-for="(part, index) in inlineNewsText(tr(text ?? ''))"
    :key="index"
    :href="links ? part.href : undefined"
    :style="part.style"
    :class="{ underline: links && part.href }"
  >{{ part.text }}</component></span>
</template>
