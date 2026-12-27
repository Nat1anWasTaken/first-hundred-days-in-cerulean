<script setup lang="ts">
import type { SceneRange } from '../../../composables/useScene'
import { useScene } from '../../../composables/useScene'
import { TRAINING } from '../../../data/experiments'
import { FOUR_LANGUAGES } from '../../../data/languages'
import { FIGURE, ROW, rowCenter, UNSEEN_ROWS } from '../../geometry/modelFigure'
import ModelFigure from '../../geometry/ModelFigure.vue'
import Fade from '../../stage/Fade.vue'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import InnerProduct from './InnerProduct.vue'
import ProbabilityLayer from './ProbabilityLayer.vue'
import { scoresNormal, scoresPushedDown, scoresRaised } from './softmax'
import TokenCountPicture from './TokenCountPicture.vue'
import TrainingRun from './TrainingRun.vue'

/** 「書」 is never read, yet it is a candidate at every step; then it is masked */
const STEPS = [
  'fake-unread', // prelude: last picture of TokenCountScene
  'never-read', // 0 times at the input
  'candidate', // the other 「書」, at the output
  'answer', // the right answer is book
  'raise-shu', // book loses probability, the loss grows
  'never-answer', // always a candidate, never right
  'two-vectors', // the inner product behind the score
  'gradient', // only the Transformer can change
  'push-down', // its output turns away from 「書」
  'baseline-590', // the four-language baseline, stopped
  'rewind',
  'mask', // unseen rows leave the softmax during training
  'evaluate', // full vocabulary again
  'mask-frozen', // the same mask with the fixed embedding
] as const

const props = defineProps<SceneRange>()
const scene = useScene(STEPS, props)

const scores = scene.keyframes({
  'fake-unread': scoresNormal,
  'raise-shu': scoresRaised,
  'push-down': scoresPushedDown,
  'baseline-590': scoresNormal,
})
const maskedRows = scene.keyframes<number[]>({
  'fake-unread': [],
  'mask': UNSEEN_ROWS,
  'evaluate': [],
  'mask-frozen': UNSEEN_ROWS,
})

/** Runs against the output arrow and takes its place */
const isGradientShown = () => scene.within('gradient', 'push-down')

/** The baseline learns everything from scratch: own table, no lock */
const isBaseline = () => scene.within('baseline-590', 'evaluate')
const BASELINE_TABLE = { tableColor: 'var(--google-muted)', tableSeed: 23 }
const baselineDrift = scene.keyframes({ 'fake-unread': 0, 'baseline-590': 0.3, 'rewind': 0, 'mask': 1, 'mask-frozen': 0 })
const progress = scene.keyframes<'stopped' | 'rewound' | 'running' | 'finished'>({
  'fake-unread': 'rewound',
  'baseline-590': 'stopped',
  'rewind': 'rewound',
  'mask': 'running',
  'evaluate': 'finished',
})

/** The band travels back from the counting picture before the figure shows its own */
const bandArrived = scene.beats('never-read', [1000])

const shuY = rowCenter(ROW.shu)
const bookY = rowCenter(ROW.book)
</script>

<template>
  <SceneStage>
    <Fade :show="!scene.since('candidate')">
      <TokenCountPicture step="fake-unread" :leaving="scene.since('never-read')" />
    </Fade>

    <Fade :show="scene.since('never-read')" :delay="350">
      <ModelFigure
        shu
        :book="scene.since('answer')"
        :show-input="scene.within('never-read', 'never-answer')"
        :show-output="scene.since('candidate') && !isGradientShown()"
        :show-scores="scene.since('candidate')"
        :scores="scores"
        :masked-rows="maskedRows"
        :gradient="isGradientShown() ? 'transformer' : 'none'"
        :pinned="!isBaseline()"
        v-bind="isBaseline() ? BASELINE_TABLE : {}"
        :drift="baselineDrift"
        :locked-rows="scene.since('mask') ? UNSEEN_ROWS : []"
        :trained-on="scene.at('rewind') ? [] : FOUR_LANGUAGES"
        :show-band="scene.since('never-read') && bandArrived > 0"
        :band-languages="FOUR_LANGUAGES"
        :band-amount="isBaseline() ? undefined : TRAINING.amount"
      />
      <Fade :show="scene.within('never-read', 'never-answer')">
        <text class="t-label muted end" :x="FIGURE.inputX" :y="shuY + 48">訓練資料裡 0 次</text>
      </Fade>
      <Fade :show="scene.within('answer', 'never-answer')">
        <text class="t-label answer" :x="FIGURE.scoreLabelX + 64" :y="bookY" dominant-baseline="central">正解</text>
      </Fade>
      <Fade :show="scene.at('never-answer')">
        <text class="t-label muted" :x="FIGURE.scoreLabelX" :y="shuY + 34">正解 0 次</text>
      </Fade>
    </Fade>

    <Fade :show="scene.within('answer', 'never-answer') || scene.within('mask', 'evaluate')">
      <ProbabilityLayer :scores="scores" :masked-rows="maskedRows" :show-loss="scene.within('answer', 'never-answer')" />
    </Fade>
    <Fade :show="scene.within('two-vectors', 'push-down')" :delay="300">
      <InnerProduct :turned-away="scene.since('push-down')" />
    </Fade>
    <Fade :show="isBaseline()" :delay="300">
      <TrainingRun :progress="progress" :evaluating="scene.since('evaluate')" />
    </Fade>
    <StageNote :show="scene.since('candidate')" />
  </SceneStage>
</template>

<style scoped>
.stage-root svg .answer {
  fill: var(--lang-en-dark);
}
</style>
