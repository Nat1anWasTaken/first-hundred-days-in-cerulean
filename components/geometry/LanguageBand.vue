<script setup lang="ts">
import type { LanguageId } from '../../data/languages'
import { computed } from 'vue'
import { languageSegments } from '../../data/languages'

/** Training data as one strip, split by how much of each language it contains */
const props = withDefaults(defineProps<{
  x?: number
  y?: number
  width?: number
  height?: number
  languages: LanguageId[]
  /** Total amount, e.g. "20B tokens". Written to the right of the band. */
  amount?: string
}>(), {
  x: 0,
  y: 0,
  width: 400,
  height: 26,
})

/** Scaled instead of given a new font size, which would cost a layout per frame while the band shrinks */
const FONT_SIZE = 16
const textScale = computed(() => Math.min(props.height * 0.62, 56) / FONT_SIZE)

const segments = computed(() => languageSegments(props.languages, props.width))
</script>

<template>
  <g :transform="`translate(${x} ${y})`">
    <g v-for="(segment, i) in segments" :key="segment.id">
      <rect
        :x="segment.x + (i ? 1.5 : 0)"
        :width="segment.width - (i ? 1.5 : 0) - (i < segments.length - 1 ? 1.5 : 0)"
        :height="height"
        rx="4"
        :style="{ fill: segment.color }"
      />
      <text
        class="middle"
        :class="{ 'on-color': segment.id !== 'es' }"
        :transform="`translate(${segment.x + segment.width / 2} ${height / 2}) scale(${textScale})`"
        dominant-baseline="central"
        :style="{ fontSize: `${FONT_SIZE}px`, fontWeight: 600 }"
      >{{ segment.short }}</text>
    </g>
    <text
      v-if="amount"
      class="t-label muted"
      :x="width + 14"
      :y="height / 2"
      dominant-baseline="central"
    >{{ amount }}</text>
  </g>
</template>
