<script setup lang="ts">
import { MODELS } from '../../../data/models'
import { FIGURE, ROW, rowCenter } from '../../geometry/modelFigure'
import ModelFigure from '../../geometry/ModelFigure.vue'
import Fade from '../../stage/Fade.vue'
import { ARROWS } from './arrows'
import VectorArrow from './VectorArrow.vue'

/** 「書」 leaves the same table at two ends: read by the Transformer, and scored */
defineProps<{
  show?: boolean
  showPredicting?: boolean
  /** Is the vector scaled up at this end? */
  longReading?: boolean
  longPredicting?: boolean
}>()

const MODEL = { x: 78, y: 86, scale: 0.84 }
const LENGTH = { short: 40, long: 160 }
const ROW_Y = rowCenter(ROW.shu)
const LABEL_Y = ROW_Y + 36
/** Where the vector is drawn on each path */
const READING_X = 206
const PREDICTING_X = 670
const RIGHT_END = 784
const TABLE_RIGHT = FIGURE.table.x + FIGURE.table.width
</script>

<template>
  <Fade :show="show">
    <ModelFigure v-bind="MODEL" shu show-input :trained-on="MODELS.masked.languages" :table-trained-on="MODELS.multilingual.languages" :show-output="showPredicting">
      <VectorArrow :x="READING_X" :y="ROW_Y" :length="longReading ? LENGTH.long : LENGTH.short" :angle="ARROWS.shuAngle" color="var(--lang-zh)" />
      <text class="caption middle" :x="(READING_X + FIGURE.table.x) / 2" :y="LABEL_Y">讀取</text>
      <Fade :show="showPredicting">
        <path :d="`M${TABLE_RIGHT + 8} ${ROW_Y}H${RIGHT_END}`" stroke="var(--lang-zh)" stroke-width="3" stroke-linecap="round" />
        <text :x="RIGHT_END + 18" :y="ROW_Y" dominant-baseline="central" font-size="44" font-weight="500">書</text>
        <VectorArrow :x="PREDICTING_X" :y="ROW_Y" :length="longPredicting ? LENGTH.long : LENGTH.short" :angle="ARROWS.shuAngle" color="var(--lang-zh)" />
        <text class="caption middle" :x="(PREDICTING_X + RIGHT_END) / 2" :y="LABEL_Y">預測</text>
      </Fade>
    </ModelFigure>
  </Fade>
</template>

<style scoped>
.stage-root svg .caption {
  font-size: 20px;
  fill: var(--google-muted);
}
</style>
