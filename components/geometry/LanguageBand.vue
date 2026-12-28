<script setup lang="ts">
import type { LanguageId } from '../../data/languages'
import { computed } from 'vue'
import { LANGUAGES, languageSegments } from '../../data/languages'

/** Training data as one strip, split by how much of each language it contains */
const props = withDefaults(defineProps<{
  x?: number
  y?: number
  width?: number
  height?: number
  languages: LanguageId[]
  /** Part of the width, at the end, that shows Chinese as locked: not in this data */
  lockedShare?: number
  /** Total amount, e.g. "20B tokens". Written to the right of the band. */
  amount?: string
}>(), {
  x: 0,
  y: 0,
  width: 400,
  height: 26,
  lockedShare: 0,
})

/** Scaled instead of given a new font size, which would cost a layout per frame while the band shrinks */
const FONT_SIZE = 16
const textScale = computed(() => Math.min(props.height * 0.62, 56) / FONT_SIZE)

const segments = computed(() => languageSegments(props.languages, props.width * (1 - props.lockedShare)))
const locked = computed(() => {
  const width = props.width * props.lockedShare
  return { x: props.width - width + 1.5, width: Math.max(width - 1.5, 0) }
})
/** Lock and character are about this wide at FONT_SIZE; they fade before the part gets too narrow for them */
const LOCK_WIDTH = 32
const lockOpacity = computed(() => {
  const room = locked.value.width / (LOCK_WIDTH * textScale.value)
  return Math.min(Math.max((room - 1) * 4, 0), 1)
})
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
    <g v-if="lockedShare > 0" :transform="`translate(${locked.x} 0)`" role="img" aria-label="沒有中文">
      <rect
        x="0.75" y="0.75" :width="Math.max(locked.width - 1.5, 0)" :height="height - 1.5" rx="4"
        fill="var(--lang-zh)" fill-opacity="0.1" stroke="var(--lang-zh)" stroke-opacity="0.55" stroke-width="1.5"
      />
      <g :transform="`translate(${locked.width / 2} ${height / 2}) scale(${textScale})`" :opacity="lockOpacity">
        <g transform="translate(-10 0)">
          <rect x="-5" y="-1.5" width="10" height="8" rx="1.6" fill="var(--lang-zh-dark)" />
          <path d="M-3.1 -1.5V-4a3.1 3.1 0 0 1 6.2 0v2.5" fill="none" stroke="var(--lang-zh-dark)" stroke-width="1.8" />
        </g>
        <text class="middle locked" x="8" dominant-baseline="central" :style="{ fontSize: `${FONT_SIZE}px`, fontWeight: 600 }">{{ LANGUAGES.zh.short }}</text>
      </g>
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

<style scoped>
.stage-root svg .locked {
  fill: var(--lang-zh-dark);
}
</style>
