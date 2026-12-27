<script setup lang="ts">
import type { SceneRange } from '../../../composables/useScene'
import type { StopId } from './timelineLayout'
import { computed } from 'vue'
import { useScene } from '../../../composables/useScene'
import { TIMELINE } from '../../../data/timeline'
import Fade from '../../stage/Fade.vue'
import SceneStage from '../../stage/SceneStage.vue'
import { LAB7_HEADING } from '../shared/lab7Heading'
import Lab7Heading from '../shared/Lab7Heading.vue'
import TimeAxis from '../shared/TimeAxis.vue'
import { pullBackTransform } from './camera'
import EarlierPictures from './EarlierPictures.vue'
import { axisExtent, STOP, stopBaselines, stopPositions, timelineMonths } from './timelineLayout'
import TimelineStop from './TimelineStop.vue'

/** From the midterm result back to the whole semester, then on to Lab 7 */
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
  'lab7': { lit: [] },
})

function brightness(id: StopId) {
  if (lights.value.lit.includes(id))
    return BRIGHTNESS.lit
  if (lights.value.passed?.includes(id))
    return BRIGHTNESS.passed
  return FIRST_HALF.includes(id) && !scene.at('lab7') ? BRIGHTNESS.waiting : BRIGHTNESS.hidden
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

// — 「Data Curation」 travels from its stop to the page header
const LAB_7_ORDER = ALL.indexOf('lab7')
const lab7Title = scene.tween({
  'midterm-result': { x: stopPositions(true)[LAB_7_ORDER], y: stopBaselines(LAB_7_ORDER).title[0], size: STOP.titleSize },
  'lab7': { x: LAB7_HEADING.x, y: LAB7_HEADING.titleY, size: LAB7_HEADING.titleSize },
}, { duration: 1000, delay: 400 })
const headingBeats = scene.beats('lab7', [1100, 1800])
const isHeadingReady = computed(() => scene.at('lab7') && headingBeats.value >= 2)
</script>

<template>
  <SceneStage>
    <g class="camera" :transform="pullBackTransform(pullBack)">
      <TimeAxis :months="months" :extent="axisExtent(isWhole)" :show="!scene.at('lab7')" />
      <TimelineStop
        v-for="(node, order) in TIMELINE"
        :key="node.id"
        :node="node"
        :order="order"
        :x="positions[order]"
        :opacity="brightness(node.id)"
        :show-text="arrival >= 2"
        :own-title="node.id !== 'lab7'"
        :delay="newStopDelay(node.id)"
      />
      <EarlierPictures :show="arrival < 1" />
    </g>

    <!-- The finished heading is the first picture of the November note -->
    <Lab7Heading v-if="isHeadingReady" />
    <template v-else>
      <Fade :show="isWhole" :delay="newStopDelay('lab7')" :duration="500">
        <text class="t-title" :x="lab7Title.x" :y="lab7Title.y" :style="{ fontSize: `${lab7Title.size}px` }">{{ LAB7_HEADING.title }}</text>
      </Fade>
      <Fade :show="scene.at('lab7') && headingBeats >= 1">
        <text class="t-body muted" :x="LAB7_HEADING.x" :y="LAB7_HEADING.noteY">{{ LAB7_HEADING.note }}</text>
      </Fade>
    </template>
  </SceneStage>
</template>

<style scoped>
/* Otherwise the browser lays out every text again for each frame of the zoom */
.camera {
  text-rendering: geometricPrecision;
}
</style>
