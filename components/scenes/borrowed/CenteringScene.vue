<script setup lang="ts">
import type { Condition } from '../shared/TwoModelChart.vue'
import { computed } from 'vue'
import { DURATION } from '../../../composables/motion'
import { useScene } from '../../../composables/useScene'
import PointClouds from '../../geometry/PointClouds.vue'
import Fade from '../../stage/Fade.vue'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import RainSentence from '../shared/RainSentence.vue'
import TwoModelChart from '../shared/TwoModelChart.vue'
import CloudNames from './CloudNames.vue'

/** Swapping labels leaves every point in place; now the whole Chinese cloud moves */
const STEPS = [
  'shuffle-gap', // prelude: last picture of the previous scene
  'two-points',
  'swap-labels',
  'points-stay',
  'labels-back',
  'training-cloud',
  'weighted-centers',
  'move-cloud',
  'name',
  'rows-return',
  'centered-row',
  'gap-before',
  'gap-after',
] as const

const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)

/** Shows the point (x, y) of the cloud picture at (toX, toY), enlarged by `zoom` */
const view = (x: number, y: number, toX: number, toY: number, zoom: number) =>
  ({ left: toX - x * zoom, top: toY - y * zoom, zoom })
const VIEW = {
  pair: view(335, 322, 490, 385, 2),
  chineseCloud: view(270, 350, 490, 285, 1.4),
  bothClouds: view(0, 0, 0, 0, 1),
}
const camera = scene.tween({
  'shuffle-gap': VIEW.pair,
  'labels-back': VIEW.chineseCloud,
  'training-cloud': VIEW.bothClouds,
}, { duration: DURATION.slow })
/** Keeps the lettering at a similar size in every view */
const labelScale = scene.keyframes({ 'shuffle-gap': 0.65, 'labels-back': 0.85, 'training-cloud': 1 })

/** The two rows wait above the points while the swap is replayed */
const CHART_IN_PLACE = { x: 0, y: 0, scale: 1 }
const CHART_ABOVE = { x: 245, y: -20, scale: 0.5 }
const chartAt = scene.tween({
  'shuffle-gap': CHART_IN_PLACE,
  'two-points': CHART_ABOVE,
  'rows-return': CHART_IN_PLACE,
}, { duration: DURATION.move })
const conditions = scene.keyframes<Condition[]>({
  'shuffle-gap': ['original', 'shuffle'],
  'centered-row': ['original', 'shuffle', 'centered'],
})
const gap = scene.keyframes<Condition | null>({
  'shuffle-gap': 'shuffle',
  'two-points': null,
  'gap-before': 'original',
  'gap-after': 'centered',
})

const showClouds = computed(() => scene.within('two-points', 'name'))
/** First the points grow with their frequency, then the centres appear */
const centersReady = scene.beats('weighted-centers', [800])
/** First the line 書–雨, then the move */
const moved = scene.beats('move-cloud', [500])

const NAME_AT = { x: 650, y: 430 }
</script>

<template>
  <SceneStage>
    <Fade :show="showClouds" :delay="250">
      <g :transform="`translate(${camera.left} ${camera.top}) scale(${camera.zoom})`">
        <PointClouds
          :frequency="scene.since('weighted-centers') ? 1 : 0"
          :shift="moved"
          :swapped="scene.within('swap-labels', 'points-stay')"
          :show-training="scene.since('training-cloud')"
          :show-centers="centersReady > 0"
          :show-distance="scene.since('move-cloud')"
          :show-arrows="scene.since('move-cloud')"
          :label-scale="labelScale"
        />
      </g>
      <CloudNames :show="scene.within('training-cloud', 'weighted-centers')" />
      <Fade :show="scene.since('name')">
        <text class="t-title middle" :x="NAME_AT.x" :y="NAME_AT.y">Mean-Centering</text>
      </Fade>
    </Fade>
    <StageNote :show="showClouds">{{ scene.within('two-points', 'swap-labels') ? '點的位置為示意' : '示意' }}</StageNote>
    <StageNote side="left" :show="scene.within('weighted-centers', 'name')">點越大，出現越多次</StageNote>

    <!-- Comes back once the rows have passed its place -->
    <Fade :show="scene.at('shuffle-gap') || scene.since('rows-return')" :delay="600">
      <RainSentence answer />
    </Fade>
    <g :transform="`translate(${chartAt.x} ${chartAt.y}) scale(${chartAt.scale})`">
      <TwoModelChart
        :show="!scene.within('points-stay', 'name')"
        :conditions="conditions"
        :dimmed="scene.since('centered-row') ? ['shuffle'] : []"
        :gap="gap"
      />
    </g>
  </SceneStage>
</template>
