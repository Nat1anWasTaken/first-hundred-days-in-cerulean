<script setup lang="ts">
import type { SceneRange } from '../../../composables/useScene'
import type { StopId } from './timelineLayout'
import { computed } from 'vue'
import { useScene } from '../../../composables/useScene'
import { TIMELINE } from '../../../data/timeline'
import SceneStage from '../../stage/SceneStage.vue'
import TimeAxis from '../shared/TimeAxis.vue'
import { pullBackTransform } from './camera'
import EarlierPictures from './EarlierPictures.vue'
import { axisExtent, stopPositions, timelineMonths } from './timelineLayout'
import TimelineStop from './TimelineStop.vue'

/** From the midterm result back to the whole semester, then Lab 7 alone */
const props = defineProps<SceneRange>()

const scene = useScene([
  'midterm-result', // prelude
  'axis',
  'september',
  'october',
  'first-half',
  'whole-semester',
  'lab7',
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
const BRIGHTNESS = { lit: 1, passed: 0.5, waiting: 0.22, hidden: 0 }

const lights = scene.keyframes<{ lit: StopId[], passed?: StopId[] }>({
  'midterm-result': { lit: ['start'] },
  'september': { lit: SEPTEMBER, passed: ['start'] },
  'october': { lit: OCTOBER, passed: ['start', ...SEPTEMBER] },
  'first-half': { lit: FIRST_HALF },
  'whole-semester': { lit: ALL },
  'lab7': { lit: ['lab7'], passed: ALL },
})

function brightness(id: StopId) {
  if (lights.value.lit.includes(id))
    return BRIGHTNESS.lit
  if (lights.value.passed?.includes(id))
    return BRIGHTNESS.passed
  return FIRST_HALF.includes(id) ? BRIGHTNESS.waiting : BRIGHTNESS.hidden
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
