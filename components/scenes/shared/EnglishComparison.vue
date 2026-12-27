<script setup lang="ts">
import type { Score } from '../../../data/geometry'
import { computed } from 'vue'
import { FLORES_LABEL } from '../../../data/geometry'
import TranslationChart from '../../charts/TranslationChart.vue'
import Fade from '../../stage/Fade.vue'
import StageNote from '../../stage/StageNote.vue'
import { CHART_WIDTH, CHART_X, CHART_Y, ROW_GAP, SIGN_X } from './englishLayout'

/**
 * How much the correct Chinese sentence helps two models to predict the English
 * one. Rows are unlabelled: the scene keeps its model signs next to them.
 */
export interface ComparedModel {
  id: string
  scores: { unrelated: Score, correct: Score }
  /** What has been revealed so far */
  reveal: 'nothing' | 'unrelated' | 'correct'
}

const props = withDefaults(defineProps<{
  models: ComparedModel[]
  seed?: number
  show?: boolean
}>(), { seed: 42, show: true })

const shown = computed(() => props.models.flatMap(({ id, reveal }) => ({
  nothing: [],
  unrelated: [`${id}-unrelated`],
  correct: [`${id}-unrelated`, `${id}-correct`],
}[reveal])))
</script>

<template>
  <g>
    <Fade :show="show">
      <TranslationChart
        :series="models"
        :shown="shown"
        :x="CHART_X"
        :y="CHART_Y"
        :width="CHART_WIDTH"
        :label-width="CHART_X - SIGN_X"
        :row-gap="ROW_GAP"
      />
    </Fade>
    <StageNote side="left" :show="show">{{ FLORES_LABEL }} · seed {{ seed }}</StageNote>
  </g>
</template>
