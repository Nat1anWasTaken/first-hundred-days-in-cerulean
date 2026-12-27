<script setup lang="ts">
import { useScene } from '../../../composables/useScene'
import { fakeFrenchFull } from '../../../data/geometry'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import CandidateBand from './CandidateBand.vue'
import DifferenceChart from '../shared/DifferenceChart.vue'
import FakeFrenchChart from './FakeFrenchChart.vue'
import TaskSentence from './TaskSentence.vue'

/** The overall error hides the difference: two parts that almost cancel out */
const STEPS = [
  'compare-rows', // prelude: last picture of DirectionOnlyScene
  'cost-of-shuffling',
  'full-vocabulary',
  'overall-scores',
  'overall-gap',
  'share-of-fake-french',
  'share-within',
  'language-improves',
  'within-gets-worse',
  'parts-joined',
] as const

const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)

/** The candidates are first only Fake-French, then the whole vocabulary */
const widen = scene.beats('full-vocabulary', [800])
const size = scene.keyframes<'strip' | 'open' | 'raised'>({
  'compare-rows': 'strip',
  'share-of-fake-french': 'open',
  'language-improves': 'raised',
})
const marked = scene.keyframes<'language' | 'candidate' | undefined>({
  'compare-rows': undefined,
  'share-of-fake-french': 'language',
  'share-within': 'candidate',
  'language-improves': 'language',
  'within-gets-worse': 'candidate',
  'parts-joined': undefined,
})
</script>

<template>
  <SceneStage>
    <TaskSentence language="fakeFrench" :show="!scene.since('full-vocabulary')" />
    <FakeFrenchChart
      :show="!scene.since('share-of-fake-french')"
      :mark-shuffle="scene.at('cost-of-shuffling')"
      :full-vocabulary="scene.since('full-vocabulary')"
      :show-overall="scene.since('overall-scores')"
      :show-gap="scene.since('overall-gap')"
    />
    <CandidateBand
      :show="scene.since('full-vocabulary')"
      :size="size"
      :dim="scene.since('parts-joined')"
      :within-fake-french="widen === 0 || marked === 'candidate'"
      :marked="marked"
    />
    <DifferenceChart
      :show="scene.since('language-improves')"
      title="只改方向 − 固定 Embedding"
      :difference="fakeFrenchFull.difference"
      color="var(--lang-fake-fr)"
      :show-language="scene.since('language-improves')"
      :show-within-language="scene.since('within-gets-worse')"
      :joined="scene.since('parts-joined')"
    />
    <StageNote :show="scene.since('full-vocabulary')">機率為示意</StageNote>
    <StageNote side="left">seed 42</StageNote>
  </SceneStage>
</template>
