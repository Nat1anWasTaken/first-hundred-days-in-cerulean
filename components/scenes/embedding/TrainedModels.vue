<script setup lang="ts">
import { computed } from 'vue'
import { TRAINING } from '../../../data/experiments'
import { MODELS } from '../../../data/models'
import ModelFigure from '../../geometry/ModelFigure.vue'
import Fade from '../../stage/Fade.vue'
import { modelCenters, MODELS_PLACEMENT } from './layout'

/** The two large models side by side: what each one is made of and what it read */
const props = withDefaults(defineProps<{
  show?: boolean
  /** A copy of the left table has moved to the right, locked */
  tableKept?: boolean
  /** The right model has its new Transformer */
  newTransformer?: boolean
  /** The training data of the right model is shown */
  fed?: boolean
  /** The right Transformer has read that data */
  trained?: boolean
}>(), { show: true, tableKept: true, newTransformer: true, fed: true, trained: true })

const NAME_Y = 474
const NOTE_Y = 499
/** Keeps the token amount to the right of the second figure inside the margin */
const SHIFT = -36
const { y, scale } = MODELS_PLACEMENT.result
const left = MODELS_PLACEMENT.result.left + SHIFT
const right = MODELS_PLACEMENT.result.right + SHIFT
const centers = modelCenters('result')

const captions = computed(() => [
  { id: 'multilingual', x: centers.left + SHIFT, name: MODELS.multilingual.name, note: TRAINING.multilingualMix, show: true },
  { id: 'frozen', x: centers.right + SHIFT, name: MODELS.frozen.name, note: '訓練時遮掉未見 token', show: props.fed },
])
</script>

<template>
  <!-- Small labels keep their size on screen although the figures are smaller -->
  <Fade :show="show" class="models" :style="{ '--label-size': `${16 / scale}px` }">
    <ModelFigure
      :x="left"
      :y="y"
      :scale="scale"
      :trained-on="MODELS.multilingual.languages"
      :table-trained-on="MODELS.multilingual.languages"
      band-to-table
      :band-languages="MODELS.multilingual.languages"
      :band-amount="TRAINING.multilingualAmount"
      show-band
    />
    <Fade :show="tableKept">
      <ModelFigure
        :x="tableKept ? right : left"
        :y="y"
        :scale="scale"
        :show-transformer="newTransformer"
        :trained-on="trained ? MODELS.frozen.languages : []"
        :table-trained-on="MODELS.multilingual.languages"
        :band-languages="MODELS.frozen.languages"
        :band-amount="TRAINING.amount"
        :show-band="fed"
        pinned
      />
    </Fade>
    <Fade v-for="caption in captions" :key="caption.id" :show="caption.show">
      <text class="t-body middle" :x="caption.x" :y="NAME_Y" style="font-weight: 500">{{ caption.name }}</text>
      <text class="t-note muted middle" :x="caption.x" :y="NOTE_Y">{{ caption.note }}</text>
    </Fade>
  </Fade>
</template>

<style scoped>
.models :deep(.t-label) {
  font-size: var(--label-size);
}
</style>
