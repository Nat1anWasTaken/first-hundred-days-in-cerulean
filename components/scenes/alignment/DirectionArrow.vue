<script setup lang="ts">
import { computed } from 'vue'

/** A vector drawn as its direction; angle in degrees above the horizontal */
const props = defineProps<{ x: number, y: number, angle: number, length: number, color: string }>()

const HEAD = 11
const transform = computed(() => `translate(${props.x} ${props.y}) rotate(${-props.angle})`)
</script>

<template>
  <g :transform="transform">
    <line x1="0" y1="0" :x2="length - HEAD" y2="0" :stroke="color" stroke-width="4" stroke-linecap="round" />
    <path :d="`M${length} 0l${-HEAD - 2} -6v12Z`" :fill="color" />
  </g>
</template>
