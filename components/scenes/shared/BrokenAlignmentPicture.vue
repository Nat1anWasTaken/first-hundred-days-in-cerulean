<script setup lang="ts">
import { TRAINING } from '../../../data/experiments'
import { FOUR_LANGUAGES } from '../../../data/languages'
import { MODELS } from '../../../data/models'
import ModelFigure from '../../geometry/ModelFigure.vue'
import { FIGURE, ROW, rowCenter, UNSEEN_ROWS } from '../../geometry/modelFigure'
import Fade from '../../stage/Fade.vue'
import TwoVectors from './TwoVectors.vue'

/**
 * Training on the step whose answer is book. What reaches 「書」 depends on the
 * mask and the lock. The defaults are the first picture of part 2.
 */
withDefaults(defineProps<{
  x?: number
  y?: number
  scale?: number
  masked?: boolean
  pinned?: boolean
  gradient?: 'none' | 'transformer' | 'table'
  /** Training has moved the vectors; 「書」 only moves without the mask */
  trained?: boolean
  /** Name book as the right answer */
  answer?: boolean
  /** The Transformer has left */
  tableOnly?: boolean
}>(), { x: 0, y: 0, scale: 1, masked: true, pinned: true, gradient: 'none' })

/** Free corner next to the Transformer, then next to the table */
const VECTORS = { x: 690, y: 98 }
const VECTORS_BY_TABLE = { x: 690, y: 335 }
</script>

<template>
  <ModelFigure
    :x="x"
    :y="y"
    :scale="scale"
    shu
    book
    :show-output="!tableOnly && gradient === 'none'"
    :show-scores="!tableOnly"
    :show-band="!tableOnly"
    :show-transformer="!tableOnly"
    :band-amount="TRAINING.amount"
    :band-languages="FOUR_LANGUAGES"
    :trained-on="trained ? FOUR_LANGUAGES : []"
    :table-trained-on="MODELS.multilingual.languages"
    :pinned="pinned"
    :masked-rows="masked ? UNSEEN_ROWS : []"
    :gradient-row="masked ? ROW.book : ROW.shu"
    :gradient="tableOnly ? 'none' : gradient"
    :drift="trained ? 1 : 0"
    :locked-rows="masked ? UNSEEN_ROWS : []"
  >
    <TwoVectors v-bind="tableOnly ? VECTORS_BY_TABLE : VECTORS" :shu-moved="trained && !masked" :book-moved="trained" />
    <Fade :show="answer">
      <text class="t-label answer" :x="FIGURE.scoreLabelX + 64" :y="rowCenter(ROW.book)" dominant-baseline="central">正解</text>
    </Fade>
  </ModelFigure>
</template>

<style scoped>
.stage-root svg .answer {
  fill: var(--lang-en-dark);
}
</style>
