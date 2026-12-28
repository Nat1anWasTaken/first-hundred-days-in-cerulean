<script setup lang="ts">
import type { ModelsLayout } from './layout'
import { useScene } from '../../../composables/useScene'
import { maskEffect, maskEffectRatio } from '../../../data/geometry'
import { BPB_UNIT, formatScore, TASK } from '../../charts/layout'
import Fade from '../../stage/Fade.vue'
import { MARGIN } from '../../stage/layout'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import { modelCenters } from './layout'
import MaskModels from './MaskModels.vue'
import ProbabilityLayer from './ProbabilityLayer.vue'
import { scoresNormal } from './softmax'
import RainProbability from '../shared/RainProbability.vue'
import RainReading from './RainReading.vue'
import SharedTrainingData from './SharedTrainingData.vue'

/**
 * Without the mask, for comparison: a second model comes out of the masked one,
 * their error, then the
 * sentence about the rain, which says what that error measured and leads on to
 * reading Chinese and predicting English
 */
const STEPS = [
  'one-model', // prelude: last picture of SoftmaxScene
  'two-models', // one with the mask, one where 「書」 is still pushed down
  'scores',
  'ratio', // the difference as probability of the right character
  'rain-blank',
  'rain-answer',
  'share-of-chinese',
  'share-of-rain',
  'rain-again',
  'predicts-chinese', // the output half ends here
  'reads-chinese', // then what comes before it: understanding the context
  'predicts-english',
] as const

const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)

const HEADING_Y = 62
const SCORE_Y = 514
/** Below the two tables in the `result` layout */
const result = modelCenters('result')
/** Bracket between the two scores, clear of the score text */
const RATIO = { from: result.left + 74, to: result.right - 104, y: SCORE_Y - 12 }
const SCORES = [
  { x: result.left, score: maskEffect.unmasked },
  { x: result.right, score: maskEffect.masked },
]

const layout = scene.keyframes<ModelsLayout>({ 'one-model': 'single', 'two-models': 'setup', 'scores': 'result' })
/** The new model first looks like the other one, then only one gets the mask */
const split = scene.beats('two-models', [900])
</script>

<template>
  <SceneStage>
    <!-- The probabilities of the evaluation, as SoftmaxScene left them -->
    <Fade :show="scene.at('one-model')">
      <ProbabilityLayer :scores="scoresNormal" :masked-rows="[]" caption="評測時，整張詞表一起分" />
    </Fade>
    <SharedTrainingData :show="!scene.since('scores')" :split="scene.since('two-models')" />
    <MaskModels
      :layout="layout"
      :show="!scene.since('rain-blank')"
      :training="scene.since('two-models') && split > 0"
    />

    <RainReading
      :show="scene.since('rain-blank')"
      :answer="scene.since('rain-answer')"
      :raised="scene.within('share-of-chinese', 'share-of-rain')"
      :reads="scene.since('reads-chinese')"
      :predicts="scene.since('predicts-chinese')"
      :english="scene.since('predicts-english')"
    />
    <RainProbability :show="scene.within('share-of-chinese', 'share-of-rain')" :within-chinese="scene.since('share-of-rain')" />
    <StageNote :show="scene.at('one-model', 'two-models') || scene.within('share-of-chinese', 'share-of-rain')" />

    <Fade :show="scene.within('scores', 'ratio')">
      <text :x="MARGIN" :y="HEADING_Y">
        <tspan class="t-heading">{{ BPB_UNIT }}</tspan>
        <tspan class="t-heading task" dx="12">{{ TASK.chinese }}</tspan>
      </text>
      <text class="t-label muted" :x="MARGIN" :y="HEADING_Y + 28">平均每個 byte 需要多少 bit</text>
    </Fade>
    <Fade :show="scene.at('ratio')">
      <path
        :d="`M${RATIO.from} ${RATIO.y - 7}V${RATIO.y}H${RATIO.to}V${RATIO.y - 7}`"
        fill="none"
        stroke="var(--google-muted)"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <text class="t-label middle" :x="(RATIO.from + RATIO.to) / 2" :y="RATIO.y - 16">正確的字分到的機率，約差 {{ maskEffectRatio.toFixed(1) }} 倍</text>
    </Fade>
    <Fade v-for="{ x, score } in SCORES" :key="x" :show="scene.within('scores', 'ratio')">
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
}

.score {
  font-size: 38px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
</style>
