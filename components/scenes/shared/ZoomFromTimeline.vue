<script setup lang="ts">
import { computed } from 'vue'
import { TIMELINE } from '../../../data/timeline'
import { CENTER } from '../../stage/layout'
import GeometryStop from './GeometryStop.vue'
import { AXIS } from './timeAxis'
import TimeAxis from './TimeAxis.vue'
import { axisExtent, BRIGHTNESS, GEOMETRY_STOP, stopPositions, timelineMonths } from './timelineLayout'
import TimelineStop from './TimelineStop.vue'
import { zoomIntoTransform } from './zoomInto'

/**
 * Starts on the last picture of the recap and flies into the dot of "Seen
 * Through Geometry". The slot is the stage found inside the dot.
 */
const props = defineProps<{
  /** 0 = time line, 1 = the slot fills the stage */
  progress: number
}>()

/** Radius of the dot in units of the stage inside it; has to reach past the corners */
const REACH = 600
const SCALE = GEOMETRY_STOP.grownRadius / REACH
const origin = { x: GEOMETRY_STOP.x - CENTER.x * SCALE, y: AXIS.y - CENTER.y * SCALE }

const positions = stopPositions(true)
const months = timelineMonths(true)

/** The colour of the dot clears once the dot is large enough to look into */
const cover = computed(() => 1 - Math.min(Math.max((props.progress - 0.4) / 0.35, 0), 1))
</script>

<template>
  <g class="camera" :transform="zoomIntoTransform(origin, SCALE, progress)">
    <template v-if="progress < 1">
      <TimeAxis :months="months" :extent="axisExtent(true)" />
      <TimelineStop
        v-for="(node, order) in TIMELINE" :key="node.id"
        :node="node" :order="order" :x="positions[order]" :opacity="BRIGHTNESS.waiting"
      />
      <GeometryStop show grown />
      <circle :cx="GEOMETRY_STOP.x" :cy="AXIS.y" :r="GEOMETRY_STOP.grownRadius - 0.5" fill="white" />
    </template>
    <g :transform="`translate(${origin.x} ${origin.y}) scale(${SCALE})`">
      <slot />
    </g>
    <circle
      v-if="progress < 1"
      :cx="GEOMETRY_STOP.x" :cy="AXIS.y" :r="GEOMETRY_STOP.grownRadius" fill="var(--cerulean)" :opacity="cover"
    />
  </g>
</template>

<style scoped>
/* Otherwise the browser lays out every text again for each frame of the zoom */
.camera {
  text-rendering: geometricPrecision;
}
</style>
