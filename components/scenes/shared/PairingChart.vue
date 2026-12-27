<script setup lang="ts">
import type { Score } from '../../../data/geometry'
import type { ModelId } from '../../../data/models'
import { computed } from 'vue'
import { chinese, chineseSeed43, fakeFrench } from '../../../data/geometry'
import { FROZEN_MASK_NOTE } from '../../../data/models'
import { DOMAIN, TASK } from '../../charts/layout'
import ScoreChart from '../../charts/ScoreChart.vue'
import ModelLabel from '../../geometry/ModelLabel.vue'

/**
 * Picking the right token before and after shuffling, one row per model. The
 * length of a line shows how much a model relies on the original pairing.
 */
export type PairingModel = 'frozen' | 'unmasked' | 'masked' | 'maskedScaled' | 'directionOnly'

const props = withDefaults(defineProps<{
  /** Rows from top to bottom; a model keeps its points when it changes rows */
  models: PairingModel[]
  /** Models whose original score is visible; defaults to all */
  originals?: PairingModel[]
  /** Models whose shuffled score is visible */
  shuffled?: PairingModel[]
  dimmed?: PairingModel[]
  /** Rows that keep their place but are still empty */
  pending?: PairingModel[]
  language?: 'zh' | 'fakeFrench'
  seed?: 42 | 43
  /** Header, legend and axis; false leaves only the model names */
  showScale?: boolean
  show?: boolean
}>(), {
  originals: undefined,
  shuffled: () => [],
  dimmed: () => [],
  pending: () => [],
  language: 'zh',
  seed: 42,
  showScale: true,
  show: true,
})

const ALL: PairingModel[] = ['frozen', 'unmasked', 'masked', 'maskedScaled', 'directionOnly']

const scores = computed(() => {
  const table = props.language === 'fakeFrench' ? fakeFrench : props.seed === 43 ? chineseSeed43 : chinese
  return table as Partial<Record<PairingModel, { original: Score, shuffle: Score }>>
})
const isZh = computed(() => props.language === 'zh')

/** Second lines that differ from data/models.ts */
const notes = computed<Partial<Record<string, string>>>(() => ({
  frozen: FROZEN_MASK_NOTE,
  maskedScaled: isZh.value ? undefined : '放大輸入',
}))

const isVisible = (id: PairingModel) => props.models.includes(id) && !props.pending.includes(id)

const rows = computed(() => ALL.map(id => ({
  id,
  slot: Math.max(props.models.indexOf(id), 0),
  show: isVisible(id),
  dim: props.dimmed.includes(id),
})))

const points = computed(() => ALL.filter(id => scores.value[id]).flatMap((id) => {
  const { original, shuffle } = scores.value[id]!
  const visible = isVisible(id)
  const dim = props.dimmed.includes(id)
  return [
    { id: `${id}-original`, row: id, score: original, hollow: true, dim, show: visible && (props.originals ?? props.models).includes(id) },
    { id: `${id}-shuffle`, row: id, score: shuffle, dim, from: `${id}-original`, show: visible && props.shuffled.includes(id) },
  ]
}))

const links = computed(() => ALL.filter(id => scores.value[id]).map(id => ({
  from: `${id}-original`,
  to: `${id}-shuffle`,
  show: isVisible(id) && props.shuffled.includes(id),
  dim: props.dimmed.includes(id),
})))
</script>

<template>
  <g :style="{ opacity: show ? 1 : 0, transition: 'opacity var(--motion-fade) ease' }">
    <ScoreChart
      :task="isZh ? TASK.chinese : TASK.fakeFrench"
      :domain="isZh ? DOMAIN.chinese : DOMAIN.fakeFrench"
      :color="isZh ? 'var(--lang-zh)' : 'var(--lang-fake-fr)'"
      :legend="[{ text: '原配對', hollow: true }, { text: 'Shuffle', show: shuffled.length > 0 }]"
      :rows="rows"
      :points="points"
      :links="links"
      :show-header="showScale"
      :show-axis="showScale"
      :axis-slots="Math.max(models.length, 2)"
    >
      <template #row="{ row }">
        <ModelLabel :model="row.id as ModelId" :note="notes[row.id]" />
      </template>
    </ScoreChart>
  </g>
</template>
