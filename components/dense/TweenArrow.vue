<script setup lang="ts">
import { computed } from 'vue'

/**
 * An arrow from `origin` that turns and grows smoothly: angle and length are
 * CSS transitions, so both animate when they change. `still` turns the
 * transitions off, for exports and jumps.
 */
const props = withDefaults(defineProps<{
  origin: { x: number, y: number }
  /** Counterclockwise from the x axis, in degrees */
  angle: number
  length: number
  color: string
  width?: number
  dashed?: boolean
  opacity?: number
  duration?: number
  still?: boolean
}>(), { width: 3, dashed: false, opacity: 1, duration: 900, still: false })

const HEAD = 6
const wing = (side: 1 | -1) => {
  const turned = side * Math.PI * 0.8
  return `${(Math.cos(turned) * HEAD).toFixed(2)} ${(Math.sin(turned) * HEAD).toFixed(2)}`
}
const HEAD_PATH = `M${wing(1)}L0 0L${wing(-1)}`

const transition = computed(() => props.still ? 'none' : `transform ${props.duration}ms var(--motion-ease)`)
</script>

<template>
  <g :transform="`translate(${origin.x} ${origin.y})`" :opacity="opacity">
    <g :style="{ transform: `rotate(${-angle}deg)`, transformOrigin: '0 0', transition }">
      <line
        x1="0" y1="0" x2="1" y2="0"
        :stroke="color" :stroke-width="width" :stroke-dasharray="dashed ? '5 4' : undefined"
        vector-effect="non-scaling-stroke"
        :style="{ transform: `scaleX(${length})`, transformOrigin: '0 0', transition }"
      />
      <path
        :d="HEAD_PATH" fill="none" :stroke="color" :stroke-width="width"
        :style="{ transform: `translateX(${length}px)`, transition }"
      />
    </g>
  </g>
</template>
