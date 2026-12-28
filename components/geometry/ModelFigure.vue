<script setup lang="ts">
import type { LanguageId } from '../../data/languages'
import { computed } from 'vue'
import { DURATION } from '../../composables/motion'
import { useTween } from '../../composables/useTween'
import { TRAINING } from '../../data/experiments'
import { languageSegments, lockedShareOf } from '../../data/languages'
import EmbeddingTable from './EmbeddingTable.vue'
import LanguageBand from './LanguageBand.vue'
import { FIGURE, ROW, rowCenter } from './modelFigure'
import PinMark from './PinMark.vue'

/**
 * The language model of the November story. Reading: 「書」 → its row in the
 * table → Transformer. Predicting: Transformer → inner product with every row →
 * one score per row. Both ends use the same table (weight tying).
 */
const props = withDefaults(defineProps<{
  x?: number
  y?: number
  scale?: number
  /** Highlighted table rows */
  shu?: boolean
  book?: boolean
  /** Left side: 「書」 and its way into the Transformer */
  showInput?: boolean
  /** Right side: from the Transformer back to the table and to the scores */
  showOutput?: boolean
  /** Bar length per row, 0–1 */
  scores?: number[]
  showScores?: boolean
  /** Rows without a bar: removed from the softmax during training */
  maskedRows?: number[]
  /** Way of the gradient: only into the Transformer, or also into the row 「書」 */
  gradient?: 'none' | 'transformer' | 'table'
  /** Row whose score the gradient starts from */
  gradientRow?: number
  /** Languages the Transformer has read; empty = randomly initialised */
  trainedOn?: LanguageId[]
  /** Languages the table was trained on, as a labelled band below it; empty = not shown */
  tableTrainedOn?: LanguageId[]
  /** Solid outline for a finished model whose training languages are not listed */
  trained?: boolean
  size?: string
  pinned?: boolean
  /** Training data above the Transformer */
  bandLanguages?: LanguageId[]
  bandAmount?: string
  showBand?: boolean
  /** The training data also reaches the table, not only the Transformer */
  bandToTable?: boolean
  showTransformer?: boolean
  showTable?: boolean
  /** Amount of change in the trainable rows, 0–1 */
  drift?: number
  lockedRows?: number[]
  tableColor?: string
  tableSeed?: number
}>(), {
  x: 0,
  y: 0,
  scale: 1,
  shu: false,
  book: false,
  showInput: false,
  showOutput: false,
  scores: () => [0.3, 0.18, 0.5, 0.24, 0.12, 0.85, 0.36, 0.2],
  showScores: false,
  maskedRows: () => [],
  gradient: 'none',
  gradientRow: ROW.shu,
  trainedOn: () => [],
  tableTrainedOn: () => [],
  size: TRAINING.modelSize,
  pinned: false,
  bandLanguages: () => [],
  showBand: false,
  bandToTable: false,
  showTransformer: true,
  showTable: true,
  drift: 0,
  lockedRows: () => [],
  tableColor: 'var(--lang-zh)',
  tableSeed: 11,
})

const { band, transformer, table, tableBand, tableLabel, readX, writeX, inputX, scoreX, scoreWidth, scoreLabelX } = FIGURE

const placement = useTween(() => [props.x, props.y, props.scale], { duration: DURATION.move })
const gradientY = useTween(() => rowCenter(props.gradientRow))
const bars = useTween(() => [...props.scores])

const fade = (on: boolean) => ({ opacity: on ? 1 : 0, transition: 'opacity var(--motion-fade) ease' })

const highlights = computed(() => [
  { row: ROW.shu, color: 'var(--lang-zh)', show: props.shu },
  { row: ROW.book, color: 'var(--lang-en)', show: props.book },
])

const barColor = (row: number) => row === ROW.shu
  ? 'var(--lang-zh)'
  : row === ROW.book && props.book ? 'var(--lang-en)' : 'var(--google-gray)'

const shuY = rowCenter(ROW.shu)
const transformerBottom = transformer.y + transformer.height
const layers = [0, 1, 2, 3]

/** Lines up with the band above, the locked part included */
const STRIP_WIDTH = transformer.width - 40
const lockedStrip = computed(() => STRIP_WIDTH * lockedShareOf(props.trainedOn))
const strip = computed(() => languageSegments(props.trainedOn, STRIP_WIDTH - lockedStrip.value))

/** From the band around the Transformer to the side of the table */
const tableArm = `M${band.x - 8} ${band.y + band.height / 2}H${band.x - 38}V${table.y + table.height / 2}H${table.x - 10}m-8 -6l8 6l-8 6`
</script>

<template>
  <g :transform="`translate(${placement[0]} ${placement[1]}) scale(${placement[2]})`">
    <!-- Training data -->
    <g :style="fade(showBand)">
      <LanguageBand v-if="bandLanguages.length" v-bind="band" :languages="bandLanguages" :locked-share="lockedShareOf(bandLanguages)" :amount="bandAmount" />
      <path :d="`M490 ${band.y + band.height + 6}V${transformer.y - 8}m-6 -8l6 8l6 -8`" fill="none" stroke="var(--google-gray)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <path :d="tableArm" :style="fade(bandToTable)" fill="none" stroke="var(--google-gray)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
    </g>

    <!-- Transformer -->
    <g :style="fade(showTransformer)">
      <rect v-bind="transformer" rx="14" fill="white" stroke="var(--google-gray)" stroke-width="2" :stroke-dasharray="trained || trainedOn.length ? '0' : '7 6'" />
      <line
        v-for="layer in layers"
        :key="layer"
        :x1="transformer.x + 20"
        :x2="transformer.x + transformer.width - 20"
        :y1="transformer.y + 58 + layer * 11"
        :y2="transformer.y + 58 + layer * 11"
        stroke="var(--stage-line)"
        stroke-width="4"
        stroke-linecap="round"
      />
      <rect
        v-for="segment in strip"
        :key="segment.id"
        :x="transformer.x + 20 + segment.x"
        :y="transformer.y + transformer.height - 18"
        :width="segment.width"
        height="7"
        :style="{ fill: segment.color }"
      />
      <rect
        v-if="lockedStrip"
        :x="transformer.x + 20 + STRIP_WIDTH - lockedStrip"
        :y="transformer.y + transformer.height - 18"
        :width="lockedStrip"
        height="7"
        fill="var(--lang-zh)"
        opacity="0.2"
      />
      <text class="t-heading" :x="transformer.x + 20" :y="transformer.y + 36">Transformer</text>
      <text class="t-label muted end" :x="transformer.x + transformer.width - 20" :y="transformer.y + 35">{{ size }}</text>
    </g>

    <!-- Embedding table -->
    <g :style="fade(showTable)">
      <EmbeddingTable
        v-bind="table"
        :highlights="highlights"
        :color="tableColor"
        :seed="tableSeed"
        :drift="drift"
        :locked-rows="lockedRows"
      />
      <LanguageBand
        v-if="tableTrainedOn.length"
        :x="table.x"
        :y="table.y + table.height + tableBand.gap"
        :width="table.width"
        :height="tableBand.height"
        :languages="tableTrainedOn"
        :locked-share="lockedShareOf(tableTrainedOn)"
      />
      <text class="t-label muted middle" x="490" :y="table.y + table.height + (tableTrainedOn.length ? tableLabel.belowBand : tableLabel.plain)">Embedding</text>
      <g :style="fade(pinned)">
        <PinMark :x="table.x" :y="table.y" :size="32" />
      </g>
    </g>

    <!-- Reading -->
    <g :style="fade(showInput)">
      <text class="end" :x="inputX" :y="shuY" dominant-baseline="central" style="font-size: 44px; font-weight: 500">書</text>
      <path
        :d="`M${inputX + 16} ${shuY}H${table.x - 8}M${readX} ${shuY}V${transformerBottom + 10}m-7 9l7 -9l7 9`"
        fill="none"
        stroke="var(--lang-zh)"
        stroke-width="3"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <circle :cx="readX" :cy="shuY" r="5" fill="var(--lang-zh)" />
    </g>

    <!-- Predicting -->
    <g :style="fade(showOutput)">
      <path
        :d="`M${writeX} ${transformerBottom + 8}V${table.y - 10}m-7 -9l7 9l7 -9`"
        fill="none"
        stroke="var(--google-ink)"
        stroke-width="3"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </g>
    <g :style="fade(showScores)">
      <g
        v-for="(bar, row) in bars"
        :key="row"
        :style="{ opacity: maskedRows.includes(row) ? 0 : 1, transition: 'opacity 500ms ease' }"
      >
        <rect
          :x="scoreX"
          :y="rowCenter(row) - 6"
          :width="Math.max(bar * scoreWidth, 2)"
          height="12"
          rx="4"
          :style="{ fill: barColor(row), transition: 'fill var(--motion-fade) ease, opacity var(--motion-fade) ease' }"
          :opacity="row === ROW.shu || (row === ROW.book && book) ? 1 : 0.4"
        />
      </g>
      <text :x="scoreLabelX" :y="shuY" dominant-baseline="central" :style="{ fontSize: '30px', fontWeight: 500, ...fade(shu && !maskedRows.includes(ROW.shu)) }">書</text>
      <text :x="scoreLabelX" :y="rowCenter(ROW.book)" dominant-baseline="central" :style="{ fontSize: '24px', fontWeight: 500, ...fade(book) }">book</text>
    </g>

    <!-- Gradient: runs against the arrows above -->
    <g fill="none" stroke="#d93025" stroke-width="3.5" stroke-linecap="round">
      <path class="gradient-flow" :d="`M${scoreX - 4} ${gradientY}H${writeX}V${transformerBottom + 6}`" :style="fade(gradient !== 'none')" />
      <path class="gradient-flow" :d="`M${writeX} ${shuY}H${table.x + 6}`" :style="fade(gradient === 'table')" />
    </g>

    <slot />
  </g>
</template>

<style scoped>
.gradient-flow {
  stroke-dasharray: 2 10;
  animation: gradient-flow 900ms linear infinite;
}

@keyframes gradient-flow {
  to {
    stroke-dashoffset: -12;
  }
}
</style>
