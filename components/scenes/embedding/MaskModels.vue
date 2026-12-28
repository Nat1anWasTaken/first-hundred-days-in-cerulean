<script setup lang="ts">
import type { ModelsLayout } from './layout'
import { computed } from 'vue'
import { DURATION } from '../../../composables/motion'
import { useTween } from '../../../composables/useTween'
import { TRAINING } from '../../../data/experiments'
import { FOUR_LANGUAGES } from '../../../data/languages'
import { MODELS } from '../../../data/models'
import { FIGURE, ROW, rowCenter, UNSEEN_ROWS } from '../../geometry/modelFigure'
import ModelFigure from '../../geometry/ModelFigure.vue'
import Fade from '../../stage/Fade.vue'
import { modelCenters, MODELS_PLACEMENT } from './layout'
import ProbabilityLayer from './ProbabilityLayer.vue'
import { scoresNormal } from './softmax'

/**
 * Two small models around the same fixed embedding. `single` is the large model
 * of the previous part; the one without the mask comes out of it.
 */
const props = withDefaults(defineProps<{
  layout: ModelsLayout
  show?: boolean
  /** Mask on the right; on the left 「書」 stays a candidate and is pushed down */
  training?: boolean
}>(), { show: true })

/** The names travel with the figures; the result layout leaves room for the scores */
const centers = useTween(() => {
  const { left, right } = modelCenters(props.layout)
  return [left, right, props.layout === 'result' ? 474 : 482]
}, { duration: DURATION.move })
const placement = computed(() => MODELS_PLACEMENT[props.layout])
const scale = useTween(() => placement.value.scale, { duration: DURATION.move })

const models = computed(() => [
  { id: 'unmasked', name: '不加遮罩', x: placement.value.left, center: centers.value[0], masked: false, pushed: !!props.training, show: props.layout !== 'single' },
  { id: 'masked', name: '加遮罩', x: placement.value.right, center: centers.value[1], masked: !!props.training, pushed: false, show: true },
])

/** Covers the whole output of 「書」, score bar and label */
const PLATE = { x: FIGURE.scoreX - 6, width: FIGURE.scoreLabelX + 42 - FIGURE.scoreX, height: 32 }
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
        shu
        book
        show-scores
        :show-output="!model.pushed"
        :scores="scoresNormal"
        :gradient="model.pushed ? 'transformer' : 'none'"
        :masked-rows="model.masked ? UNSEEN_ROWS : []"
        :trained-on="FOUR_LANGUAGES"
        :table-trained-on="MODELS.multilingual.languages"
        pinned
      >
        <ProbabilityLayer :scores="scoresNormal" :masked-rows="model.masked ? UNSEEN_ROWS : []" caption="" />
        <Fade :show="model.masked" :dx="60">
          <rect
            :x="PLATE.x"
            :y="rowCenter(ROW.shu) - PLATE.height / 2"
            :width="PLATE.width"
            :height="PLATE.height"
            rx="6"
            fill="var(--google-ink)"
          />
          <text
            class="middle"
            :x="PLATE.x + PLATE.width / 2"
            :y="rowCenter(ROW.shu)"
            dominant-baseline="central"
            style="font-size: 23px; font-weight: 500; letter-spacing: 4px; fill: white"
          >遮罩</text>
        </Fade>
      </ModelFigure>
      <Fade :show="layout !== 'single'">
        <text class="t-body middle" :x="model.center" :y="centers[2]" style="font-weight: 500">{{ model.name }}</text>
      </Fade>
    </Fade>
  </Fade>
</template>

<style scoped>
.models :deep(.t-label) {
  font-size: var(--label-size);
}
</style>
