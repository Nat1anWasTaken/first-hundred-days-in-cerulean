<script setup lang="ts">
import type { MonthRegion } from '../shared/timeAxis'
import type { SceneRange } from '../../../composables/useScene'
import { computed } from 'vue'
import { DURATION } from '../../../composables/motion'
import { useScene } from '../../../composables/useScene'
import { resolveAssetUrl } from '../../../theme/layoutHelper'
import Fade from '../../stage/Fade.vue'
import SceneStage from '../../stage/SceneStage.vue'
import TimeAxis from '../shared/TimeAxis.vue'
import { AXIS, axisX } from '../shared/timeAxis'

/** Avatar and name; the avatar then becomes the start of the time line. */
const STEPS = ['who', 'axis', 'september', 'october', 'november'] as const

const props = defineProps<SceneRange>()
const scene = useScene(STEPS, props)

const PORTRAIT = { x: 364, y: AXIS.y, radius: 100 }
const NAME = { x: 508, y: AXIS.y + 22 }
/** Text baselines above the line */
const TOPIC_Y = AXIS.y - 44
const LEAD_Y = AXIS.y - 88

const TOPICS = {
  september: 'GPT-2 實作與論文重現',
  october: '第一次從頭訓練語言模型',
  november: '第一次自己主導研究',
} as const
const NOVEMBER_TITLE = 'Seen Through Geometry'

/** Where October and November begin on the line; November gets more room in the end */
const EVEN = [1 / 3, 2 / 3]
const NOVEMBER_WIDE = [0.26, 0.57]
const RESIZE = { duration: 1000 }

const borderFrames = { who: EVEN, november: NOVEMBER_WIDE }
const targetBorders = scene.keyframes(borderFrames)
const borders = scene.tween(borderFrames, RESIZE)

/** Months appear as the line reaches them */
const drawnMonths = scene.beats('axis', [250, 500, 650])

const months = computed<MonthRegion[]>(() => {
  const [october, november] = targetBorders.value
  return [
    { label: '九月', from: 0, to: october, show: drawnMonths.value >= 1 },
    { label: '十月', from: october, to: november, show: drawnMonths.value >= 2 },
    { label: '十一月', from: november, to: 1, show: drawnMonths.value >= 3 },
  ]
})

const centers = computed(() => {
  const [october, november] = borders.value
  return {
    september: axisX(october / 2),
    october: axisX((october + november) / 2),
    november: axisX((november + 1) / 2),
  }
})

/** The part of the line being talked about */
const current = scene.tween({
  who: [0, EVEN[0]],
  october: EVEN,
  november: [NOVEMBER_WIDE[1], 1],
}, RESIZE)

const portrait = scene.tween({
  who: PORTRAIT,
  axis: { x: AXIS.x, y: AXIS.y, radius: 0 },
}, { duration: DURATION.move })
const portraitStyle = computed(() => {
  const { x, y, radius } = portrait.value
  return {
    left: `${x - radius}px`,
    top: `${y - radius}px`,
    width: `${radius * 2}px`,
    height: `${radius * 2}px`,
  }
})
</script>

<template>
  <SceneStage>
    <Fade :show="scene.at('who')" :duration="300">
      <text class="t-display" :x="NAME.x" :y="NAME.y">Nathan</text>
    </Fade>

    <TimeAxis :months="months" :show="scene.since('axis')" :extent="scene.since('axis') ? 1 : 0" />

    <Fade :show="scene.since('september')">
      <line
        :x1="axisX(current[0])" :x2="axisX(current[1])" :y1="AXIS.y" :y2="AXIS.y"
        stroke="var(--google-ink)" stroke-width="5" stroke-linecap="round"
      />
    </Fade>

    <Fade :show="scene.since('september')" :dim="scene.since('october')" :dim-to="0.35" :dy="8">
      <text class="t-body middle" :x="centers.september" :y="TOPIC_Y">{{ TOPICS.september }}</text>
    </Fade>
    <Fade :show="scene.since('october')" :dim="scene.since('november')" :dim-to="0.35" :dy="8" :delay="300">
      <text class="t-body middle" :x="centers.october" :y="TOPIC_Y">{{ TOPICS.october }}</text>
    </Fade>
    <Fade :show="scene.since('november')" :dy="8" :delay="500">
      <text class="t-body middle" :x="centers.november" :y="LEAD_Y">{{ TOPICS.november }}</text>
      <text class="t-title middle" :x="centers.november" :y="TOPIC_Y">{{ NOVEMBER_TITLE }}</text>
    </Fade>

    <template #html>
      <img class="portrait" :src="resolveAssetUrl('/images/nathan.jpg')" alt="Nathan" :style="portraitStyle">
    </template>
  </SceneStage>
</template>

<style scoped>
.portrait {
  position: absolute;
  max-width: none;
  margin: 0;
  border: 0;
  border-radius: 50%;
  object-fit: cover;
}
</style>
