<script lang="ts">
export const PRIOR_WORK_STEPS = [
  'read-chinese', // prelude: last picture of ModelScene
  'separate', // two groups of word vectors, learned separately
  'aligned', // moved into one space, then fixed
  'one-model', // ours: one table from one multilingual model
  'both-ends', // used for reading and predicting
] as const

/** Position of the model figure in the right half */
export const FIGURE_ON_RIGHT = { x: 239, y: 55, scale: 0.8 }
</script>

<script setup lang="ts">
import { computed } from 'vue'
import { TRAINING } from '../../../data/experiments'
import { FOUR_LANGUAGES } from '../../../data/languages'
import { FIGURE } from '../../geometry/modelFigure'
import ModelFigure from '../../geometry/ModelFigure.vue'
import ModelLabel from '../../geometry/ModelLabel.vue'
import Fade from '../../stage/Fade.vue'
import StageNote from '../../stage/StageNote.vue'
import ReferenceModel from './ReferenceModel.vue'
import WordVectorGroups from './WordVectorGroups.vue'
import WritePath from './WritePath.vue'

const props = defineProps<{ step: typeof PRIOR_WORK_STEPS[number] }>()

const since = (step: typeof PRIOR_WORK_STEPS[number]) =>
  PRIOR_WORK_STEPS.indexOf(props.step) >= PRIOR_WORK_STEPS.indexOf(step)

const isBefore = computed(() => !since('separate'))
const isComplete = computed(() => isBefore.value || since('both-ends'))

/** The multilingual model above the table it hands over, on the right half */
const source = { x: 540, y: 196 }
const tableTop = FIGURE_ON_RIGHT.y + FIGURE.table.y * FIGURE_ON_RIGHT.scale
</script>

<template>
  <g>
    <ReferenceModel :show="isBefore" />
    <Fade :show="!isBefore" :dim="since('one-model')" :delay="500">
      <WordVectorGroups :aligned="since('aligned')" />
      <text class="t-label muted middle" x="198" y="467">詞向量</text>
    </Fade>

    <Fade :dim="since('separate') && !since('one-model')">
      <ModelFigure
        v-bind="isBefore ? {} : FIGURE_ON_RIGHT"
        pinned
        :shu="isComplete"
        :show-input="isComplete"
        :show-output="since('both-ends')"
        :show-scores="since('both-ends')"
        :show-transformer="isComplete"
        :trained-on="FOUR_LANGUAGES"
        :show-band="isComplete"
        :band-languages="FOUR_LANGUAGES"
        :band-amount="isBefore ? TRAINING.amount : undefined"
      >
        <WritePath :show="since('both-ends')" />
      </ModelFigure>
    </Fade>

    <Fade :show="since('one-model') && !since('both-ends')" :delay="200">
      <g :transform="`translate(${source.x} ${source.y})`">
        <ModelLabel model="multilingual" />
      </g>
      <path
        :d="`M${source.x + 18} ${source.y + 30}V${tableTop - 10}m-6 -8l6 8l6 -8`"
        fill="none" stroke="var(--google-gray)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
      />
    </Fade>
    <StageNote :show="!isBefore" />
  </g>
</template>
