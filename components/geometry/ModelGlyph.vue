<script setup lang="ts">
import type { LanguageId } from '../../data/languages'
import { computed } from 'vue'
import { languageSegments } from '../../data/languages'
import PinMark from './PinMark.vue'

/**
 * A model as a small sign: embedding on the left, Transformer on the right.
 * The strip on the Transformer shows which languages it has read. Origin is the
 * left edge at half height; size 104 × 40.
 */
const props = withDefaults(defineProps<{
  /** Where the embedding comes from */
  embedding?: 'multilingual' | 'random' | 'qwen'
  /** Languages the Transformer was trained on */
  languages: LanguageId[]
  pinned?: boolean
  showTransformer?: boolean
}>(), { embedding: 'multilingual', pinned: false, showTransformer: true })

const CELL = 9
const shades = [0.9, 0.45, 0.7, 0.35, 0.6, 1, 0.4, 0.8, 0.5, 0.75, 0.95, 0.4, 0.85, 0.5, 0.65, 0.9]
const embeddingColor = computed(() => ({
  multilingual: 'var(--lang-zh)',
  qwen: 'var(--google-ink)',
  random: 'var(--google-gray)',
}[props.embedding]))
const strip = computed(() => languageSegments(props.languages, 44))
</script>

<template>
  <g>
    <g transform="translate(0 -18)">
      <rect
        v-for="(shade, i) in shades"
        :key="i"
        :x="(i % 4) * CELL"
        :y="Math.floor(i / 4) * CELL"
        :width="CELL - 1.5"
        :height="CELL - 1.5"
        rx="1.5"
        :style="{ fill: embeddingColor }"
        :opacity="shade"
      />
    </g>
    <g :style="{ opacity: showTransformer ? 1 : 0, transition: 'opacity var(--motion-fade) ease' }">
      <path d="M37 0H46" stroke="var(--google-gray)" stroke-width="2" />
      <rect x="48" y="-18" width="56" height="36" rx="7" fill="white" stroke="var(--google-gray)" stroke-width="1.8" />
      <rect
        v-for="segment in strip"
        :key="segment.id"
        :x="54 + segment.x"
        y="4"
        :width="segment.width"
        height="7"
        :style="{ fill: segment.color }"
      />
      <path d="M56 -9h40M56 -3h40" stroke="var(--stage-line)" stroke-width="2.4" stroke-linecap="round" />
    </g>
    <PinMark v-if="pinned" :x="0" :y="-18" :size="19" />
  </g>
</template>
