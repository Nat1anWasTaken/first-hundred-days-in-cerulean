<script setup lang="ts">
import type { PairingModel } from '../shared/PairingChart.vue'
import { computed } from 'vue'
import { chinese, UNMASKED_SHUFFLE_INCREASE } from '../../../data/geometry'
import { DOMAIN, TASK } from '../../charts/layout'
import ScoreChart from '../../charts/ScoreChart.vue'
import Fade from '../../stage/Fade.vue'

/**
 * Original pairing, Mean and Shuffle in one row per model; same positions as
 * `PairingChart`. The names are drawn by `ModelRows`.
 */
export type Visibility = 'hidden' | 'dimmed' | 'shown'

const props = withDefaults(defineProps<{
  show?: boolean
  showOriginals?: boolean
  mean?: Visibility
  /** Models whose shuffled score is visible */
  shuffled?: PairingModel[]
  dimShuffle?: boolean
  showDifference?: boolean
}>(), { mean: 'hidden', shuffled: () => [] })

const MEAN_COLOR = 'var(--google-muted)'
const models = ['frozen', 'unmasked'] as const
const rows = models.map(id => ({ id }))

const meanState = computed(() => ({ show: props.mean !== 'hidden', dim: props.mean === 'dimmed' }))
const shuffleState = (id: PairingModel) => ({ show: props.shuffled.includes(id), dim: props.dimShuffle })

const points = computed(() => models.flatMap((id) => {
  const original = `${id}-original`
  return [
    // Above the row once Shuffle needs the space below
    { id: `${id}-mean`, row: id, score: chinese[id].mean, from: original, color: MEAN_COLOR, label: 'above' as const, ...meanState.value },
    { id: original, row: id, score: chinese[id].original, hollow: true, show: props.showOriginals },
    { id: `${id}-shuffle`, row: id, score: chinese[id].shuffle, from: original, ...shuffleState(id) },
  ]
}))
const links = computed(() => models.flatMap(id => [
  { from: `${id}-original`, to: `${id}-mean`, ...meanState.value },
  { from: `${id}-original`, to: `${id}-shuffle`, ...shuffleState(id) },
]))
const gaps = computed(() => [{
  from: 'unmasked-original',
  to: 'unmasked-shuffle',
  text: `相差 ${UNMASKED_SHUFFLE_INCREASE} BPB`,
  side: 'left' as const,
  show: props.showDifference,
}])
const legend = computed(() => [
  { text: '原配對', hollow: true },
  { text: 'Mean', color: MEAN_COLOR, ...meanState.value },
  { text: 'Shuffle', show: props.shuffled.length > 0, dim: props.dimShuffle },
])
</script>

<template>
  <Fade :show="show">
    <ScoreChart
      :task="TASK.chinese"
      :domain="DOMAIN.chinese"
      :rows="rows"
      :points="points"
      :links="links"
      :gaps="gaps"
      :legend="legend"
    />
  </Fade>
</template>
