<script setup lang="ts">
import { RAIN_ANSWER, RAIN_CONTEXT } from '../../../data/prompts'

/** 「今天下了一場大＿」 with the answer appearing in the blank. Origin: left end of the baseline. */
withDefaults(defineProps<{
  x?: number
  y?: number
  size?: number
  show?: boolean
  answer?: boolean
}>(), { x: 64, y: 62, size: 26, show: true, answer: false })
</script>

<template>
  <g
    :transform="`translate(${x} ${y})`"
    :style="{ fontSize: `${size}px`, fontWeight: 500, opacity: show ? 1 : 0, transition: 'opacity var(--motion-fade) ease' }"
  >
    <text>{{ RAIN_CONTEXT }}</text>
    <line
      :x1="size * RAIN_CONTEXT.length + size * 0.12"
      :x2="size * (RAIN_CONTEXT.length + 1.05)"
      :y1="size * 0.24"
      :y2="size * 0.24"
      stroke="var(--lang-zh)"
      :stroke-width="size * 0.09"
      stroke-linecap="round"
    />
    <text
      :x="size * (RAIN_CONTEXT.length + 0.1)"
      :style="{ fill: 'var(--lang-zh-dark)', opacity: answer ? 1 : 0, transition: 'opacity var(--motion-fade) ease' }"
    >{{ RAIN_ANSWER }}</text>
  </g>
</template>
