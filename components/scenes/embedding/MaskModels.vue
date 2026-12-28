<script setup lang="ts">
import type { ModelsLayout } from './layout'
import { computed } from 'vue'
import { DURATION } from '../../../composables/motion'
import { useTween } from '../../../composables/useTween'
import { TRAINING } from '../../../data/experiments'
import { FOUR_LANGUAGES } from '../../../data/languages'
import { MODELS } from '../../../data/models'
import { FIGURE, rowCenter, UNSEEN_ROWS } from '../../geometry/modelFigure'
import ModelFigure from '../../geometry/ModelFigure.vue'
import Fade from '../../stage/Fade.vue'
import { modelCenters, MODELS_PLACEMENT } from './layout'

/**
 * Two small models around the same fixed embedding. `single` is the large model
 * of the previous part, out of which both are copied.
 */
const props = withDefaults(defineProps<{
  layout: ModelsLayout
  show?: boolean
  /** The right model's softmax without the unseen tokens */
  rightMasked?: boolean
  showNames?: boolean
  /** The same vector 「雨」 in both tables */
  sameVector?: boolean
}>(), { show: true })

/** An unseen row that is not 「書」 */
const RAIN_ROW = UNSEEN_ROWS[1]

/** The names travel with the figures; the result layout leaves room for the scores */
const centers = useTween(() => {
  const { left, right } = modelCenters(props.layout)
  return [left, right, props.layout === 'result' ? 474 : 482]
}, { duration: DURATION.move })
const placement = computed(() => MODELS_PLACEMENT[props.layout])
const scale = useTween(() => placement.value.scale, { duration: DURATION.move })
const rain = computed(() => {
  const { left, right, y, scale } = placement.value
  const { table } = FIGURE
  return {
    y: y + rowCenter(RAIN_ROW) * scale,
    from: left + (table.x + table.width) * scale + 8,
    to: right + table.x * scale - 8,
  }
})
const rainMiddle = computed(() => (rain.value.from + rain.value.to) / 2)

const models = computed(() => [
  { id: 'unmasked', name: '訓練時不加遮罩', x: placement.value.left, center: centers.value[0], masked: false, show: true },
  { id: 'masked', name: '訓練時加遮罩', x: placement.value.right, center: centers.value[1], masked: props.rightMasked, show: props.layout !== 'single' },
])
/** The output side, except while the tables are compared */
const isSetup = computed(() => props.layout !== 'result' && !props.sameVector)
</script>

<template>
  <!-- Small labels keep their size on screen while the figure shrinks -->
  <Fade :show="show" class="models" :style="{ '--label-size': `${16 / scale}px` }">
    <Fade v-for="model in models" :key="model.id" :show="model.show">
      <ModelFigure
        :x="model.x"
        :y="placement.y"
        :scale="placement.scale"
        :size="layout === 'single' ? TRAINING.modelSize : TRAINING.smallModelSize"
        :shu="isSetup"
        :book="isSetup"
        :show-output="isSetup"
        :show-scores="isSetup"
        :masked-rows="model.masked ? UNSEEN_ROWS : []"
        :trained-on="FOUR_LANGUAGES"
        :table-trained-on="MODELS.multilingual.languages"
        pinned
      >
        <Fade :show="sameVector">
          <rect
            :x="FIGURE.table.x - 3"
            :y="rowCenter(RAIN_ROW) - 13"
            :width="FIGURE.table.width + 6"
            height="26"
            rx="5"
            fill="var(--lang-zh)"
            fill-opacity="0.4"
            stroke="var(--lang-zh)"
            stroke-width="3"
          />
        </Fade>
      </ModelFigure>
      <Fade :show="showNames">
        <text class="t-body middle" :x="model.center" :y="centers[2]" style="font-weight: 500">{{ model.name }}</text>
      </Fade>
    </Fade>

    <Fade :show="sameVector">
      <path
        :d="`M${rain.from} ${rain.y}H${rainMiddle - 28}M${rainMiddle + 28} ${rain.y}H${rain.to}`"
        stroke="var(--lang-zh)"
        stroke-width="2.5"
        stroke-linecap="round"
      />
      <text
        class="middle"
        :x="rainMiddle"
        :y="rain.y"
        dominant-baseline="central"
        style="font-size: 36px; font-weight: 500; fill: var(--lang-zh-dark)"
      >雨</text>
    </Fade>
  </Fade>
</template>

<style scoped>
.models :deep(.t-label) {
  font-size: var(--label-size);
}
</style>
