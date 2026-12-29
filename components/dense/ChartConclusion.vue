<script setup lang="ts">
import { chinese, english } from '../../data/geometry'
import { QWEN } from './qwen'

/**
 * The summary answer, one metric per chart, in the form of ChartBorrowedResults:
 * Frozen and the model with Qwen3's embedding. The reading chart adds
 * Multilingual as the reference its two bars are measured against; the
 * shuffle chart keeps the scale of the earlier slides, zero to Frozen, and
 * leaves the third row empty so that both charts are the same height.
 */
const props = defineProps<{ metric: 'reading' | 'shuffle' }>()

const gain = ({ unrelated, correct }: typeof english.frozen) => unrelated.value - correct.value
const shuffleCost = ({ original, shuffle }: { original: { value: number }, shuffle: { value: number } }) => shuffle.value - original.value

const MULTILINGUAL_GAIN = gain(english.multilingual)

const MODELS = {
  frozen: { label: 'Frozen', note: '自訓表', color: 'var(--lang-zh)', valueColor: 'var(--lang-zh-dark)' },
  qwen: { label: 'Qwen3', note: '借來的表', color: QWEN.color, valueColor: QWEN.dark },
  multilingual: { label: 'Multilingual', note: '完整版', color: 'var(--google-border)', valueColor: 'var(--google-muted)' },
}

interface Row { id: keyof typeof MODELS, value: number, text: string, share?: string }

const CHARTS = {
  reading: {
    metric: '原文幫助',
    unit: '（BPB，越大幫助越多）',
    question: '讀得到中文的資訊嗎？',
    max: MULTILINGUAL_GAIN,
    rows: ([
      ['frozen', gain(english.frozen)],
      ['qwen', gain(english.qwen)],
      ['multilingual', MULTILINGUAL_GAIN],
    ] as const).map(([id, value]): Row => ({
      id,
      value,
      text: value.toFixed(3),
      share: id === 'multilingual' ? undefined : `${Math.round(value / MULTILINGUAL_GAIN * 100)}%`,
    })),
  },
  shuffle: {
    metric: '洗牌代價',
    unit: '（BPB，越大越依賴原配對）',
    question: '選中文字時有用到原配對嗎？',
    max: shuffleCost(chinese.frozen),
    rows: ([
      ['frozen', shuffleCost(chinese.frozen)],
      ['qwen', shuffleCost(chinese.qwen)],
    ] as const).map(([id, value]): Row => ({ id, value, text: `+${value.toFixed(3)}` })),
  },
}
const chart = CHARTS[props.metric]

const FIRST_BAR = 56
const BAR_STEP = 34
const BAR = { x: 150, width: 210, height: 24 }
const HEIGHT = FIRST_BAR + 2 * BAR_STEP + BAR.height + 2
const barY = (i: number) => FIRST_BAR + i * BAR_STEP
const width = (value: number) => Math.max(value / chart.max * BAR.width, 2)
/** Rough width of a value label, to place the share after it */
const VALUE_WIDTH = 60
</script>

<template>
  <svg class="dense-svg conclusion-chart" :viewBox="`0 0 440 ${HEIGHT}`" role="img" :aria-label="`Frozen 與借用 Qwen3 Embedding 的模型：${chart.metric}`">
    <text class="metric" x="0" y="20">{{ chart.metric }}<tspan class="unit">{{ chart.unit }}</tspan></text>
    <text class="question" x="0" y="44">{{ chart.question }}</text>
    <g v-for="(row, i) in chart.rows" :key="row.id">
      <text class="model" :class="{ reference: row.id === 'multilingual' }" x="0" :y="barY(i) + BAR.height - 7">{{ MODELS[row.id].label }}<tspan class="model-note">{{ ` ${MODELS[row.id].note}` }}</tspan></text>
      <rect :x="BAR.x" :y="barY(i)" :width="width(row.value)" :height="BAR.height" :fill="MODELS[row.id].color" />
      <text class="value" :class="{ reference: row.id === 'multilingual' }" :x="BAR.x + width(row.value) + 10" :y="barY(i) + BAR.height - 6" :style="{ fill: MODELS[row.id].valueColor }">{{ row.text }}</text>
      <text v-if="row.share" class="share" :x="BAR.x + width(row.value) + 10 + VALUE_WIDTH" :y="barY(i) + BAR.height - 7">{{ row.share }}</text>
    </g>
  </svg>
</template>

<style scoped>
.conclusion-chart text {
  font-size: 16px;
}

.conclusion-chart .metric {
  font-size: 19px;
  font-weight: 600;
}

.conclusion-chart .unit {
  fill: var(--google-muted);
  font-size: 14px;
  font-weight: 400;
}

.conclusion-chart .question,
.conclusion-chart .share {
  fill: var(--google-muted);
  font-size: 14px;
}

.conclusion-chart .model {
  font-size: 16px;
  font-weight: 600;
}

.conclusion-chart .model.reference {
  fill: var(--google-muted);
}

.conclusion-chart .model-note {
  fill: var(--google-muted);
  font-size: 14px;
  font-weight: 400;
  white-space: pre;
}

.conclusion-chart .value {
  font-size: 20px;
  font-weight: 600;
}

.conclusion-chart .value.reference {
  font-size: 16px;
}
</style>
