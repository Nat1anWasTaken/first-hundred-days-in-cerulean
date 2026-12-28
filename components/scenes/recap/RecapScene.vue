<script setup lang="ts">
import type { SceneRange } from '../../../composables/useScene'
import type { StopId } from '../shared/timelineLayout'
import { computed } from 'vue'
import { useScene } from '../../../composables/useScene'
import { TIMELINE } from '../../../data/timeline'
import SceneStage from '../../stage/SceneStage.vue'
import GeometryStop from '../shared/GeometryStop.vue'
import TimeAxis from '../shared/TimeAxis.vue'
import { axisExtent, BRIGHTNESS, stopPositions, timelineMonths } from '../shared/timelineLayout'
import TimelineStop from '../shared/TimelineStop.vue'
import { pullBackTransform } from './camera'
import EarlierPictures from './EarlierPictures.vue'

/** From the midterm result back to the whole semester */
const props = defineProps<SceneRange>()

const scene = useScene([
  'midterm-result', // prelude
  'axis',
  'september',
  'october',
  'first-half',
  'whole-semester',
  'geometry',
  'geometry-grown', // ModelScene zooms into the dot from here
], props)

// — Camera: rest on the result for a moment, then pull back
const pullBack = scene.tween({ 'midterm-result': 0, 'axis': 1 }, { duration: 1700, delay: 500 })
/** Earlier pictures fade first, then the names take their place */
const arrival = scene.beats('axis', [1850, 2150])

// — Which stops are lit
const SEPTEMBER: StopId[] = ['lab1', 'lab2', 'lab3']
const OCTOBER: StopId[] = ['lab4', 'lab5', 'midterm']
const FIRST_HALF: StopId[] = ['start', ...SEPTEMBER, ...OCTOBER]
const ALL = TIMELINE.map(node => node.id)

const lights = scene.keyframes<{ lit: StopId[], passed?: StopId[] }>({
  'midterm-result': { lit: ['start'] },
  'september': { lit: SEPTEMBER, passed: ['start'] },
  'october': { lit: OCTOBER, passed: ['start', ...SEPTEMBER] },
  'first-half': { lit: FIRST_HALF },
  'whole-semester': { lit: ALL },
  'geometry-grown': { lit: [] },
})

function brightness(id: StopId) {
  if (lights.value.lit.includes(id))
    return BRIGHTNESS.lit
  if (lights.value.passed?.includes(id))
    return BRIGHTNESS.passed
  return isWhole.value || FIRST_HALF.includes(id) ? BRIGHTNESS.waiting : BRIGHTNESS.hidden
}

// — Room for November and December
const isWhole = computed(() => scene.since('whole-semester'))
const positions = scene.tween({
  'midterm-result': stopPositions(false),
  'whole-semester': stopPositions(true),
}, { duration: 1000 })
const months = computed(() => timelineMonths(isWhole.value))
/** The new labs wait until the line has reached them */
const newStopDelay = (id: StopId) => scene.at('whole-semester') && !FIRST_HALF.includes(id) ? 700 : 0
</script>

<template>
  <SceneStage>
    <g class="camera" :transform="pullBackTransform(pullBack)">
      <TimeAxis :months="months" :extent="axisExtent(isWhole)" />
      <TimelineStop
        v-for="(node, order) in TIMELINE"
        :key="node.id"
        :node="node"
        :order="order"
        :x="positions[order]"
        :opacity="brightness(node.id)"
        :show-text="arrival >= 2"
        :delay="newStopDelay(node.id)"
      />
      <GeometryStop :show="scene.since('geometry')" :grown="scene.since('geometry-grown')" />
      <EarlierPictures :show="arrival < 1" />
    </g>
  </SceneStage>
</template>

<style scoped>
/* Otherwise the browser lays out every text again for each frame of the zoom */
.camera {
  text-rendering: geometricPrecision;
}
</style>
