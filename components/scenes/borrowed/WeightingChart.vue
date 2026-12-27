<script setup lang="ts">
import type { ChartPoint, ChartRow } from '../../charts/ScoreChart.vue'
import { computed } from 'vue'
import { chinese } from '../../../data/geometry'
import { DOMAIN, TASK } from '../../charts/layout'
import ScoreChart from '../../charts/ScoreChart.vue'

/** Own embedding: both ways to compute the centre, each starting from the uncentred score */
const props = defineProps<{ showEqual?: boolean }>()

const rows = computed<ChartRow[]>(() => [
  { id: 'uncentered', label: '未置中' },
  { id: 'frequency', label: '按詞頻加權' },
  { id: 'equal', label: '每個向量等權重', show: props.showEqual },
])
const points = computed<ChartPoint[]>(() => [
  { id: 'uncentered', row: 'uncentered', score: chinese.frozen.original, hollow: true, label: 'above' },
  { id: 'frequency', row: 'frequency', score: chinese.frozenCentered.byFrequency, label: 'above' },
  { id: 'equal', row: 'equal', score: chinese.frozenCentered.equalWeight, label: 'above', from: 'uncentered', show: props.showEqual },
])
</script>

<template>
  <ScoreChart
    :task="TASK.chinese"
    :domain="DOMAIN.chinese"
    :rows="rows"
    :points="points"
    :legend="[{ text: '自訓 Embedding', swatch: true }]"
    :axis-slots="3"
  />
</template>
