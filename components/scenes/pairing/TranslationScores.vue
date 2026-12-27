<script setup lang="ts">
import { english, englishFromFakeFrench } from '../../../data/geometry'
import TranslationChart from '../../charts/TranslationChart.vue'
import { AXIS_Y, axisSlotsAt, PAIRING_ROWS, slotAt } from './layout'

/** Errors on the English translation, one row per pairing. Row names are drawn by the scene. */
export type TranslationScore =
  | `zh-${'original' | 'mean' | 'shuffle'}-${'unrelated' | 'correct'}`
  | `fr-${'original' | 'shuffle'}-${'unrelated' | 'correct'}`

defineProps<{ scores: TranslationScore[], show: boolean }>()

const SERIES = [
  { id: 'zh-original', row: 'original', scores: english.frozen },
  { id: 'zh-mean', row: 'mean', scores: english.frozenMean },
  { id: 'zh-shuffle', row: 'shuffle', scores: english.frozenShuffle },
  { id: 'fr-original', row: 'original', scores: englishFromFakeFrench.original },
  { id: 'fr-shuffle', row: 'shuffle', scores: englishFromFakeFrench.shuffle },
]
const ROWS = Object.entries(PAIRING_ROWS).map(([id, y]) => ({ id, slot: slotAt(y) }))
</script>

<template>
  <TranslationChart
    :series="SERIES"
    :shown="scores"
    :rows="ROWS"
    unrelated-name="無關來源句"
    :show-header="show"
    :show-axis="show"
    :axis-slots="axisSlotsAt(AXIS_Y)"
  />
</template>
