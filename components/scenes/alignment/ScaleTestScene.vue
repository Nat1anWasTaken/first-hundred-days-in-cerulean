<script setup lang="ts">
import type { Cell } from './ScaleTestChart.vue'
import { useScene } from '../../../composables/useScene'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import RainSentence from '../shared/RainSentence.vue'
import ScaledModel from './ScaledModel.vue'
import ScaleTestChart from './ScaleTestChart.vue'

/** Scaling up the Chinese input, with the original pairing and after shuffling */
const STEPS = [
  'only-reading-longer', // prelude: last picture of ScaleInputScene
  'reference',
  'original-scale',
  'scaled-input',
  'below-reference',
  'improvement',
  'pairing-returns',
  'shuffle-row',
  'shuffle-original-scale',
  'shuffle-scaled-input',
  'column-original-scale',
  'column-scaled-input',
  'columns-become-rows',
] as const

const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)

const cells = scene.keyframes<Cell[]>({
  'only-reading-longer': [],
  'original-scale': ['original'],
  'scaled-input': ['original', 'originalScaled'],
  'shuffle-original-scale': ['original', 'originalScaled', 'shuffle'],
  'shuffle-scaled-input': ['original', 'originalScaled', 'shuffle', 'shuffleScaled'],
})
const dimmed = scene.keyframes<Cell[]>({
  'only-reading-longer': [],
  'below-reference': ['original'],
  'improvement': [],
  'column-original-scale': ['originalScaled', 'shuffleScaled'],
  'column-scaled-input': ['original', 'shuffle'],
  'columns-become-rows': [],
})
const gaps = scene.keyframes<('original' | 'shuffle')[]>({
  'only-reading-longer': [],
  'improvement': ['original'],
  'shuffle-scaled-input': ['original', 'shuffle'],
  'column-original-scale': [],
})
const columns = scene.keyframes<('unscaled' | 'scaled')[]>({
  'only-reading-longer': [],
  'column-original-scale': ['unscaled'],
  'column-scaled-input': ['scaled'],
  'columns-become-rows': ['unscaled', 'scaled'],
})

/** The row is copied first, then the two characters swap their vectors */
const swap = scene.beats('shuffle-row', [900])
</script>

<template>
  <SceneStage>
    <ScaledModel :show="scene.at('only-reading-longer')" show-predicting long-reading />
    <RainSentence answer :show="scene.since('reference')" />
    <ScaleTestChart
      :show="scene.since('reference')"
      :cells="cells"
      :dimmed="dimmed"
      :gaps="gaps"
      :columns="columns"
      :reference="scene.within('reference', 'improvement')"
      :pairings="scene.since('pairing-returns')"
      :shuffle-row="scene.since('shuffle-row')"
      :shuffled="swap > 0"
      :as-models="scene.since('columns-become-rows')"
    />
    <StageNote :show="scene.at('only-reading-longer')" />
    <StageNote :show="scene.within('pairing-returns', 'column-scaled-input')">連線為示意</StageNote>
    <StageNote side="left" :show="scene.since('reference')">seed 42</StageNote>
  </SceneStage>
</template>
