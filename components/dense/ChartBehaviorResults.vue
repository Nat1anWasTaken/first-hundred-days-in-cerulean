<script setup lang="ts">
import { chinese, english, MASKED_TRANSLATION_GAIN, translationGain } from '../../data/geometry'

/**
 * The two behaviour rows of ChartAlignmentResults (keep), without the lookup:
 * Frozen and the masked Unfrozen from the start, a third bar kept free for
 * this slide's condition, which joins both rows together at step 3.
 * Each row keeps the scale of the earlier slides, zero to Frozen.
 */
const props = defineProps<{ step: number, condition: 'scaled' | 'direction' }>()

const REVEAL = 3
/** Same colour as on the slide before */
const MASKED = '#e37400'
const MASKED_DARK = '#b06000'
/** Colour of the condition new on this slide */
const NEW = '#00897b'
const NEW_DARK = '#00695c'

const shuffleCost = ({ original, shuffle }: typeof chinese.masked) => shuffle.value - original.value

const CONDITIONS = {
  scaled: { label: '放大輸入', note: '推論時', gain: translationGain.maskedScaled, cost: shuffleCost(chinese.maskedScaled) },
  direction: { label: '固定長度', note: '從頭重練', gain: translationGain.directionOnly, cost: shuffleCost(chinese.directionOnly) },
}
const condition = CONDITIONS[props.condition]

const MODELS = [
  { id: 'frozen', label: 'Frozen', note: '詞表凍結版', color: 'var(--lang-zh)', valueColor: 'var(--lang-zh-dark)' },
  { id: 'masked', label: 'Unfrozen', note: '有遮罩', color: MASKED, valueColor: MASKED_DARK },
  { id: 'new', label: condition.label, note: condition.note, color: NEW, valueColor: NEW_DARK },
] as const
type ModelId = typeof MODELS[number]['id']

const ROWS: { metric: string, unit: string, question: string, values: Record<ModelId, { value: number, approx?: boolean }>, format: (value: number) => string }[] = [
  {
    metric: '原文幫助',
    unit: '（BPB，越大幫助越多）',
    question: '讀得到中文的資訊嗎？',
    values: {
      frozen: { value: english.frozen.unrelated.value - english.frozen.correct.value },
      masked: MASKED_TRANSLATION_GAIN,
      new: condition.gain,
    },
    format: value => value.toFixed(3),
  },
  {
    metric: '洗牌代價',
    unit: '（BPB，越大越依賴原配對）',
    question: '選中文字時有用到原配對嗎？',
    values: {
      frozen: { value: shuffleCost(chinese.frozen) },
      masked: { value: shuffleCost(chinese.masked) },
      new: { value: condition.cost },
    },
    format: value => `+${value.toFixed(3)}`,
  },
]

const ROW_HEIGHT = 160
const FIRST_BAR = 52
const BAR_STEP = 30
const BAR = { x: 156, width: 280, height: 24 }
const HEIGHT = ROW_HEIGHT + FIRST_BAR + 2 * BAR_STEP + BAR.height + 2
const barY = (row: number, model: number) => row * ROW_HEIGHT + FIRST_BAR + model * BAR_STEP
const width = (row: typeof ROWS[number], model: ModelId) =>
  Math.max(row.values[model].value / row.values.frozen.value * BAR.width, 2)
const label = (row: typeof ROWS[number], model: ModelId) =>
  `${row.values[model].approx ? '約 ' : ''}${row.format(row.values[model].value)}`
</script>

<template>
  <svg class="dense-svg behavior-results" :viewBox="`0 0 520 ${HEIGHT}`" role="img" :aria-label="`Frozen、有遮罩的 Unfrozen 與${condition.label}：原文幫助與洗牌代價`">
    <g v-for="(row, r) in ROWS" :key="row.metric">
      <text class="metric" x="0" :y="r * ROW_HEIGHT + 20">{{ row.metric }}<tspan class="unit">{{ row.unit }}</tspan></text>
      <text class="question" x="0" :y="r * ROW_HEIGHT + 42">{{ row.question }}</text>
      <g v-for="(model, m) in MODELS" :key="model.id">
        <text class="model" x="0" :y="barY(r, m) + BAR.height - 7">{{ model.label }}<tspan class="model-note">{{ ` ${model.note}` }}</tspan></text>
        <Fade :show="model.id !== 'new' || step >= REVEAL">
          <rect :x="BAR.x" :y="barY(r, m)" :width="width(row, model.id)" :height="BAR.height" :fill="model.color" />
          <text class="value" :x="BAR.x + width(row, model.id) + 10" :y="barY(r, m) + BAR.height - 6" :style="{ fill: model.valueColor }">{{ label(row, model.id) }}</text>
        </Fade>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.behavior-results text {
  font-size: 16px;
}

.behavior-results .metric {
  font-size: 19px;
  font-weight: 600;
}

.behavior-results .unit {
  fill: var(--google-muted);
  font-size: 14px;
  font-weight: 400;
}

.behavior-results .question {
  fill: var(--google-muted);
  font-size: 14px;
}

.behavior-results .model {
  font-size: 16px;
  font-weight: 600;
}

.behavior-results .model-note {
  fill: var(--google-muted);
  font-size: 14px;
  font-weight: 400;
  white-space: pre;
}

.behavior-results .value {
  font-size: 20px;
  font-weight: 600;
}
</style>
