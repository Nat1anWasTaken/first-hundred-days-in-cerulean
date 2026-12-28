<script setup lang="ts">
import type { SceneRange } from '../../../composables/useScene'
import { useScene } from '../../../composables/useScene'
import { TRAINING } from '../../../data/experiments'
import { FOUR_LANGUAGES } from '../../../data/languages'
import { MODELS } from '../../../data/models'
import { FIGURE, ROW, rowCenter, UNSEEN_ROWS } from '../../geometry/modelFigure'
import ModelFigure from '../../geometry/ModelFigure.vue'
import Fade from '../../stage/Fade.vue'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import InnerProduct from './InnerProduct.vue'
import ProbabilityLayer from './ProbabilityLayer.vue'
import { scoresAvoiding, scoresNormal, scoresPushedDown } from './softmax'
import TokenCountPicture from './TokenCountPicture.vue'

/**
 * 「書」 is never read, yet softmax gives it a share at every step. It is never
 * the answer, so training keeps pushing it down, until the model avoids every
 * unseen token. Masking them out of the softmax during training stops that.
 */
const STEPS = [
  'fake-unread', // prelude: last picture of TokenCountScene
  'never-read', // 0 times at the input
  'candidate', // the other 「書」, at the output: one score per row
  'softmax', // the scores become probabilities that add up to 1
  'answer', // the right answer is book
  'never-answer', // always a candidate, never right
  'gradient', // every step pushes the probability of 「書」 down
  'two-vectors', // the inner product behind the score
  'push-down', // the table is fixed, the Transformer's output turns away
  'avoid', // after training: the unseen tokens get almost nothing
  'mask', // unseen rows leave the softmax during training
  'evaluate', // full vocabulary again
] as const

const props = defineProps<SceneRange>()
const scene = useScene(STEPS, props)

const scores = scene.keyframes({
  'fake-unread': scoresNormal,
  'push-down': scoresPushedDown,
  'avoid': scoresAvoiding,
  // Trained with the mask, nothing pushes the unseen rows down
  'mask': scoresNormal,
})
const maskedRows = scene.keyframes<number[]>({
  'fake-unread': [],
  'mask': UNSEEN_ROWS,
  'evaluate': [],
})
const caption = scene.keyframes({
  'fake-unread': '機率，全部加起來是 1',
  'avoid': '練完以後，中文幾乎分不到機率',
  'mask': '訓練時，只在出現過的 token 之間分',
  'evaluate': '評測時，整張詞表一起分',
})

/** Runs against the output arrow and takes its place */
const isGradientShown = () => scene.within('gradient', 'push-down')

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
        pinned
        :trained-on="FOUR_LANGUAGES"
        :table-trained-on="MODELS.multilingual.languages"
        :show-band="scene.since('never-read') && bandArrived > 0"
        :band-languages="FOUR_LANGUAGES"
        :band-amount="TRAINING.amount"
      />
      <Fade :show="scene.within('never-read', 'never-answer')">
        <text class="t-label muted end" :x="FIGURE.inputX" :y="shuY + 48">訓練資料裡 0 次</text>
      </Fade>
      <Fade :show="scene.within('answer', 'gradient')">
        <text class="t-label answer" :x="FIGURE.scoreLabelX + 64" :y="bookY" dominant-baseline="central">正解</text>
      </Fade>
      <Fade :show="scene.within('never-answer', 'gradient')">
        <text class="t-label muted" :x="FIGURE.scoreLabelX" :y="shuY + 34">正解 0 次</text>
      </Fade>
    </Fade>

    <Fade :show="scene.within('softmax', 'gradient') || scene.since('avoid')">
      <ProbabilityLayer :scores="scores" :masked-rows="maskedRows" :caption="caption" :show-loss="scene.within('answer', 'gradient')" />
    </Fade>
    <Fade :show="scene.within('two-vectors', 'push-down')" :delay="300">
      <InnerProduct :turned-away="scene.since('push-down')" />
    </Fade>
    <StageNote :show="scene.since('candidate')" />
  </SceneStage>
</template>

<style scoped>
.stage-root svg .answer {
  fill: var(--lang-en-dark);
}
</style>
