<script setup lang="ts">
import type { ChartGap, ChartPoint, ChartRow } from '../../charts/ScoreChart.vue'
import { computed } from 'vue'
import { chinese } from '../../../data/geometry'
import { DOMAIN, formatGap, TASK } from '../../charts/layout'
import ScoreChart from '../../charts/ScoreChart.vue'

/**
 * Own embedding against Qwen3's on the same scale: one row per condition, one
 * colour per model, so the length of a line is the gap between the models.
 * Hollow points = untouched embedding.
 */
export type Condition = 'original' | 'shuffle' | 'centered'

const props = withDefaults(defineProps<{
  conditions?: Condition[]
  dimmed?: Condition[]
  /** Condition whose gap is labelled */
  gap?: Condition | null
  showQwen?: boolean
  show?: boolean
}>(), {
  conditions: () => ['original'],
  dimmed: () => [],
  gap: null,
  showQwen: true,
  show: true,
})

const QWEN_COLOR = 'var(--google-ink)'
const OWN = {
  original: chinese.frozen.original,
  shuffle: chinese.frozen.shuffle,
  centered: chinese.frozenCentered.byFrequency,
}
const LABELS: Record<Condition, string> = {
  original: '原配對',
  shuffle: 'Shuffle',
  centered: 'Mean-Centering',
}

const conditions: Condition[] = ['original', 'shuffle', 'centered']
const isShown = (id: Condition) => props.conditions.includes(id)
const isDimmed = (id: Condition) => props.dimmed.includes(id)

const rows = computed<ChartRow[]>(() => conditions.map(id => ({
  id,
  label: LABELS[id],
  show: isShown(id),
  dim: isDimmed(id),
})))
/** Later rows are copied out of the original pairing */
const source = (id: Condition, model: string) => id === 'original' ? undefined : `original-${model}`
const points = computed<ChartPoint[]>(() => conditions.flatMap(id => [
  { id: `${id}-own`, row: id, score: OWN[id], hollow: id === 'original', show: isShown(id), dim: isDimmed(id), from: source(id, 'own'), label: 'above' as const },
  { id: `${id}-qwen`, row: id, score: chinese.qwen[id], hollow: id === 'original', show: isShown(id) && props.showQwen, dim: isDimmed(id), from: source(id, 'qwen'), label: 'below' as const, color: QWEN_COLOR },
]))
const links = computed(() => conditions.map(id => ({
  from: `${id}-own`,
  to: `${id}-qwen`,
  show: isShown(id) && props.showQwen,
  dim: isDimmed(id),
})))
const gaps = computed<ChartGap[]>(() => conditions.map(id => ({
  from: `${id}-own`,
  to: `${id}-qwen`,
  text: formatGap(OWN[id], chinese.qwen[id]),
  show: props.gap === id,
  side: id === 'shuffle' ? 'left' as const : 'right' as const,
})))
</script>

<template>
  <g :style="{ opacity: show ? 1 : 0, transition: 'opacity var(--motion-fade) ease' }">
    <ScoreChart
      :task="TASK.chinese"
      :domain="DOMAIN.chinese"
      :rows="rows"
      :points="points"
      :links="links"
      :gaps="gaps"
      :legend="[
        { text: '自訓 Embedding', swatch: true },
        { text: 'Qwen3 Embedding', color: QWEN_COLOR, swatch: true, show: showQwen },
      ]"
    />
  </g>
</template>
