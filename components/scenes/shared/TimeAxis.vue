<script setup lang="ts">
import type { MonthRegion } from './timeAxis'
import { computed } from 'vue'
import { useTween } from '../../../composables/useTween'
import { AXIS, axisX } from './timeAxis'

/**
 * One line with month regions. Month borders move smoothly, so the axis can
 * make room for later months. Nodes and topics are drawn by the scene.
 */
const props = withDefaults(defineProps<{
  months: MonthRegion[]
  show?: boolean
  /** Drawn part of the line, 0–1 */
  extent?: number
}>(), { show: true, extent: 1 })

const borders = useTween(() => props.months.flatMap(m => [m.from, m.to]), { duration: 1000 })
const extent = useTween(() => props.extent, { duration: 1000 })

const regions = computed(() => props.months.map((month, i) => ({
  ...month,
  start: axisX(borders.value[i * 2]),
  center: axisX((borders.value[i * 2] + borders.value[i * 2 + 1]) / 2),
})))
</script>

<template>
  <g :style="{ opacity: show ? 1 : 0, transition: 'opacity var(--motion-fade) ease' }">
    <line :x1="AXIS.x" :x2="axisX(extent)" :y1="AXIS.y" :y2="AXIS.y" stroke="var(--google-gray)" stroke-width="2.5" stroke-linecap="round" />
    <g
      v-for="region in regions"
      :key="region.label"
      :style="{ opacity: region.show === false ? 0 : region.dim ? 0.3 : 1, transition: 'opacity var(--motion-fade) ease', transitionDelay: `calc(var(--forward, 1) * ${region.show === false ? 0 : region.delay ?? 0}ms)` }"
    >
      <line :x1="region.start" :x2="region.start" :y1="AXIS.y - 7" :y2="AXIS.y + 7" stroke="var(--google-gray)" stroke-width="2.5" stroke-linecap="round" />
      <text
        class="t-label muted middle"
        :x="region.center"
        :y="AXIS.y + 26"
      >{{ region.label }}</text>
    </g>
  </g>
</template>

<style scoped>
/* Leaders of the scene may pass behind the name of a month */
text {
  paint-order: stroke;
  stroke: white;
  stroke-width: 6px;
  stroke-linejoin: round;
}
</style>
