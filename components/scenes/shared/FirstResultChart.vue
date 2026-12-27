<script setup lang="ts">
import type { ModelId } from '../../../data/models'
import { computed } from 'vue'
import { english } from '../../../data/geometry'
import TranslationChart from '../../charts/TranslationChart.vue'
import ModelLabel from '../../geometry/ModelLabel.vue'

/** English scores of the full multilingual model and of the retrained one */
export type FirstResultPoint = 'multilingual-unrelated' | 'multilingual-correct' | 'frozen-unrelated' | 'frozen-correct'

const props = withDefaults(defineProps<{
  /** Points already revealed */
  points?: FirstResultPoint[]
  showFrozen?: boolean
  /** The second model still lacks its Transformer */
  frozenEmbeddingOnly?: boolean
}>(), {
  points: () => ['multilingual-unrelated', 'multilingual-correct', 'frozen-unrelated', 'frozen-correct'],
  showFrozen: true,
})

const SERIES = [
  { id: 'multilingual', scores: english.multilingual },
  { id: 'frozen', scores: english.frozen },
]

/** The second model waits on the first one, so it appears as a copy moving down */
const rows = computed(() => [
  { id: 'multilingual', slot: 0 },
  { id: 'frozen', slot: props.showFrozen ? 1 : 0, show: props.showFrozen },
])
</script>

<template>
  <TranslationChart :series="SERIES" :shown="points" :rows="rows" :axis-slots="2">
    <template #row="{ row }">
      <ModelLabel :model="row.id as ModelId" :embedding-only="row.id === 'frozen' && frozenEmbeddingOnly" />
    </template>
  </TranslationChart>
</template>
