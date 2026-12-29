<script setup lang="ts">
import { chinese, english } from '../../data/geometry'
import { QWEN } from './qwen'

/**
 * The two behaviour rows of ChartBehaviorResults, for Frozen and the model
 * with Qwen3's embedding. Frozen from the start; Qwen3 joins the reading row
 * at step 2 and the shuffle row at step 3. Each row keeps the scale of the
 * earlier slides, zero to Frozen.
 */
defineProps<{ step: number }>()

const gain = ({ unrelated, correct }: typeof english.frozen) => unrelated.value - correct.value
const shuffleCost = ({ original, shuffle }: { original: { value: number }, shuffle: { value: number } }) => shuffle.value - original.value

const MODELS = [
  { id: 'frozen', label: 'Frozen', note: '自訓表', color: 'var(--lang-zh)', valueColor: 'var(--lang-zh-dark)' },
  { id: 'qwen', label: 'Qwen3', note: '借來的表', color: QWEN.color, valueColor: QWEN.dark },
] as const
type ModelId = typeof MODELS[number]['id']

const ROWS: { metric: string, unit: string, question: string, values: Record<ModelId, number>, format: (value: number) => string, reveal: number }[] = [
  {
    metric: '原文幫助',
    unit: '（BPB，越大幫助越多）',
    question: '讀得到中文的資訊嗎？',
    values: { frozen: gain(english.frozen), qwen: gain(english.qwen) },
    format: value => value.toFixed(3),
    reveal: 2,
  },
  {
    metric: '洗牌代價',
    unit: '（BPB，越大越依賴原配對）',
    question: '選中文字時有用到原配對嗎？',
    values: { frozen: shuffleCost(chinese.frozen), qwen: shuffleCost(chinese.qwen) },
    format: value => `+${value.toFixed(3)}`,
    reveal: 3,
  },
]

const ROW_HEIGHT = 160
const FIRST_BAR = 52
const BAR_STEP = 30
const BAR = { x: 156, width: 280, height: 24 }
const HEIGHT = ROW_HEIGHT + FIRST_BAR + BAR_STEP + BAR.height + 2
const barY = (row: number, model: number) => row * ROW_HEIGHT + FIRST_BAR + model * BAR_STEP
const width = (row: typeof ROWS[number], model: ModelId) => Math.max(row.values[model] / row.values.frozen * BAR.width, 2)
</script>

<template>
  <svg class="dense-svg borrowed-results" :viewBox="`0 0 520 ${HEIGHT}`" role="img" aria-label="Frozen 與借用 Qwen3 Embedding 的模型：原文幫助與洗牌代價">
    <g v-for="(row, r) in ROWS" :key="row.metric">
      <text class="metric" x="0" :y="r * ROW_HEIGHT + 20">{{ row.metric }}<tspan class="unit">{{ row.unit }}</tspan></text>
      <text class="question" x="0" :y="r * ROW_HEIGHT + 42">{{ row.question }}</text>
      <g v-for="(model, m) in MODELS" :key="model.id">
        <text class="model" x="0" :y="barY(r, m) + BAR.height - 7">{{ model.label }}<tspan class="model-note">{{ ` ${model.note}` }}</tspan></text>
        <Fade :show="model.id !== 'qwen' || step >= row.reveal">
          <rect :x="BAR.x" :y="barY(r, m)" :width="width(row, model.id)" :height="BAR.height" :fill="model.color" />
          <text class="value" :x="BAR.x + width(row, model.id) + 10" :y="barY(r, m) + BAR.height - 6" :style="{ fill: model.valueColor }">{{ row.format(row.values[model.id]) }}</text>
        </Fade>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.borrowed-results text {
  font-size: 16px;
}

.borrowed-results .metric {
  font-size: 19px;
  font-weight: 600;
}

.borrowed-results .unit {
  fill: var(--google-muted);
  font-size: 14px;
  font-weight: 400;
}

.borrowed-results .question {
  fill: var(--google-muted);
  font-size: 14px;
}

.borrowed-results .model {
  font-size: 16px;
  font-weight: 600;
}

.borrowed-results .model-note {
  fill: var(--google-muted);
  font-size: 14px;
  font-weight: 400;
  white-space: pre;
}

.borrowed-results .value {
  font-size: 20px;
  font-weight: 600;
}
</style>
