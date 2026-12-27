<script setup lang="ts">
import type { ModelsLayout } from './layout'
import { useScene } from '../../../composables/useScene'
import { maskEffect } from '../../../data/geometry'
import { BPB_UNIT, formatScore, TASK } from '../../charts/layout'
import Fade from '../../stage/Fade.vue'
import { MARGIN } from '../../stage/layout'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import { modelCenters } from './layout'
import MaskModels from './MaskModels.vue'
import RainProbability from '../shared/RainProbability.vue'
import RainReading from './RainReading.vue'
import SharedTrainingData from './SharedTrainingData.vue'

/** How much the output mask matters: two small models, and the sentence about the rain */
const STEPS = [
  'one-model', // prelude: last picture of the previous part
  'two-models',
  'mask-right',
  'full-vocabulary',
  'rain-blank',
  'rain-answer',
  'share-of-chinese',
  'share-of-rain',
  'bpb',
  'models-return',
  'task',
  'score-unmasked',
  'score-masked',
  'same-vector',
  'rain-again',
  'reads-chinese',
  'predicts-chinese',
  'predicts-english',
] as const

const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)

const HEADING_Y = 62
const SCORE_Y = 514
/** Halfway between the two tables in the `setup` layout, on a whole pixel */
const setup = modelCenters('setup')
const BETWEEN_MODELS = Math.floor((setup.left + setup.right) / 2)
/** Below the two tables in the `result` layout */
const result = modelCenters('result')
const SCORES = [
  { step: 'score-unmasked', x: result.left, score: maskEffect.unmasked },
  { step: 'score-masked', x: result.right, score: maskEffect.masked },
] as const

// The layout changes while the models are out of sight
const layout = scene.keyframes<ModelsLayout>({ 'one-model': 'single', 'two-models': 'setup', 'share-of-chinese': 'result' })
</script>

<template>
  <SceneStage>
    <SharedTrainingData :show="!scene.since('rain-blank')" :split="scene.since('two-models')" />
    <MaskModels
      :layout="layout"
      :show="!scene.since('rain-blank') || scene.within('models-return', 'same-vector')"
      :left-masked="scene.at('one-model')"
      :right-masked="scene.at('one-model', 'mask-right')"
      :show-names="scene.since('mask-right')"
      :same-vector="scene.at('same-vector')"
    />
    <Fade :show="scene.at('full-vocabulary')">
      <text class="t-label muted middle" :x="BETWEEN_MODELS" y="516">評測都用完整詞表</text>
    </Fade>

    <RainReading
      :show="scene.within('rain-blank', 'bpb') || scene.since('rain-again')"
      :answer="scene.since('rain-answer')"
      :raised="scene.within('share-of-chinese', 'models-return')"
      :reads="scene.since('reads-chinese')"
      :predicts="scene.since('predicts-chinese')"
      :english="scene.since('predicts-english')"
    />
    <RainProbability :show="scene.within('share-of-chinese', 'bpb')" :within-chinese="scene.since('share-of-rain')" />
    <StageNote :show="scene.within('share-of-chinese', 'bpb')" />

    <Fade :show="scene.within('bpb', 'same-vector')">
      <text :x="MARGIN" :y="HEADING_Y">
        <tspan class="t-heading">{{ BPB_UNIT }}</tspan>
        <tspan class="t-heading task" dx="12" :class="{ shown: scene.since('task') }">{{ TASK.chinese }}</tspan>
      </text>
      <text class="t-label muted" :x="MARGIN" :y="HEADING_Y + 28">平均每個 byte 需要多少 bit</text>
    </Fade>
    <Fade v-for="{ step, x, score } in SCORES" :key="step" :show="scene.within(step, 'same-vector')">
      <text class="middle" :x="x" :y="SCORE_Y">
        <tspan v-if="score.approx" class="t-label muted">約 </tspan>
        <tspan class="score">{{ formatScore(score) }}</tspan>
      </text>
    </Fade>
  </SceneStage>
</template>

<style scoped>
.task {
  fill: var(--lang-zh-dark);
  fill-opacity: 0;
  transition: fill-opacity var(--motion-fade) ease;
}

.task.shown {
  fill-opacity: 1;
}

.score {
  font-size: 38px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
</style>
