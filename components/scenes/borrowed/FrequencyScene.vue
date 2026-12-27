<script setup lang="ts">
import { useScene } from '../../../composables/useScene'
import PointClouds from '../../geometry/PointClouds.vue'
import Fade from '../../stage/Fade.vue'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import RainSentence from '../shared/RainSentence.vue'
import CenteringDifference from './CenteringDifference.vue'
import CloudNames from './CloudNames.vue'
import WeightingChart from './WeightingChart.vue'

/** Centering without Chinese word frequencies, then back to the weighted version */
const STEPS = [
  'difference', // prelude: last picture of LanguageShareScene
  'weighted-centers',
  'equal-weights',
  'move-cloud',
  'weighted-score',
  'equal-score',
  'pair-before',
  'pair-moved',
] as const

const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)

// Both return to the weighted, unmoved cloud while the chart covers it
const frequency = scene.keyframes({ 'difference': 1, 'equal-weights': 0, 'equal-score': 1 })
const shift = scene.keyframes({ 'difference': 0, 'move-cloud': 1, 'equal-score': 0, 'pair-moved': 1 })

/** The equal-weight row leaves first, then the chart */
const chartLeft = scene.beats('pair-before', [600])
</script>

<template>
  <SceneStage>
    <RainSentence answer :show="scene.at('difference') || (scene.since('weighted-score') && !chartLeft)" />
    <CenteringDifference :show="scene.at('difference')" />
    <Fade :show="scene.since('weighted-score') && !chartLeft">
      <WeightingChart :show-equal="scene.at('equal-score')" />
    </Fade>

    <Fade :show="scene.within('weighted-centers', 'move-cloud') || chartLeft > 0" :delay="250">
      <PointClouds
        :frequency="frequency"
        :shift="shift"
        :show-arrows="scene.at('move-cloud')"
        :show-distance="scene.since('pair-before')"
        :show-book-link="scene.since('pair-before')"
      />
      <CloudNames :show="scene.within('weighted-centers', 'equal-weights') || scene.at('pair-before')" />
    </Fade>
    <StageNote :show="scene.within('weighted-centers', 'move-cloud') || scene.since('pair-before')" />
    <StageNote side="left" :show="scene.at('difference')">seed 42</StageNote>
    <StageNote side="left" :show="scene.at('weighted-centers') || scene.since('pair-before')">點越大，出現越多次</StageNote>
    <StageNote side="left" :show="scene.within('equal-weights', 'move-cloud')">每個向量等權重</StageNote>
  </SceneStage>
</template>
