<script setup lang="ts">
import { chinese, english, lookup, UNMASKED_SHUFFLE_INCREASE } from '../../data/geometry'

/**
 * One question per row, each answered by the same models in the same order.
 * The rows reveal one per click: step 1 the lookup, 2 the reading gain,
 * 3 the shuffle cost. Each row has its own scale, from zero to its largest value.
 */
defineProps<{ step: number }>()

const MODELS = [
  { id: 'frozen', label: 'Frozen', note: '詞表凍結版', color: 'var(--lang-zh)' },
  { id: 'unmasked', label: 'Unfrozen', note: '無遮罩', color: 'var(--google-muted)' },
] as const
type ModelId = typeof MODELS[number]['id']

const gain = ({ unrelated, correct }: typeof english.frozen) => unrelated.value - correct.value

const ROWS: { question: string, metric: string, values: Record<ModelId, number>, format: (value: number) => string, reveal: number }[] = [
  {
    question: '表裡還查得到翻譯嗎？',
    metric: '英查中 BLI P@1（%，越高越好）',
    values: { frozen: lookup.frozen.enToZh, unmasked: lookup.unmasked.enToZh },
    format: value => `${value.toFixed(1)}%`,
    reveal: 1,
  },
  {
    question: '讀得到中文的資訊嗎？',
    metric: '原文幫助（BPB，越大幫助越多）',
    values: { frozen: gain(english.frozen), unmasked: gain(english.unmasked) },
    format: value => value.toFixed(3),
    reveal: 2,
  },
  {
    question: '選中文字時有用到原配對嗎？',
    metric: '洗牌代價（BPB，越大越依賴原配對）',
    values: { frozen: chinese.frozen.shuffle.value - chinese.frozen.original.value, unmasked: UNMASKED_SHUFFLE_INCREASE },
    format: value => value < 0.001 ? '約 0' : `+${value.toFixed(3)}`,
    reveal: 3,
  },
]

const BAR = { x: 156, width: 280, height: 26 }
const ROW_HEIGHT = 136
const barY = (row: number, model: number) => row * ROW_HEIGHT + 56 + model * 34
const width = (row: typeof ROWS[number], model: ModelId) => {
  const max = Math.max(...Object.values(row.values))
  return row.values[model] / max * BAR.width
}
</script>

<template>
  <svg class="dense-svg alignment-results" viewBox="0 0 520 402" role="img" aria-label="Frozen 與拿掉遮罩並解凍的 Unfrozen：英查中命中率、原文幫助與洗牌代價">
    <Fade v-for="(row, r) in ROWS" :key="row.question" :show="step >= row.reveal">
      <text class="question" x="0" :y="r * ROW_HEIGHT + 20">{{ row.question }}</text>
      <text class="metric" x="0" :y="r * ROW_HEIGHT + 42">{{ row.metric }}</text>
      <g v-for="(model, m) in MODELS" :key="model.id">
        <text class="model" x="0" :y="barY(r, m) + 19">{{ model.label }}<tspan v-if="model.note" class="model-note">{{ ` ${model.note}` }}</tspan></text>
        <rect :x="BAR.x" :y="barY(r, m)" :width="Math.max(width(row, model.id), 2)" :height="BAR.height" :fill="model.color" />
        <text class="value" :class="{ faded: m > 0 }" :x="BAR.x + Math.max(width(row, model.id), 2) + 10" :y="barY(r, m) + 20">{{ row.format(row.values[model.id]) }}</text>
      </g>
    </Fade>
  </svg>
</template>

<style scoped>
.alignment-results text {
  font-size: 16px;
}

.alignment-results .question {
  font-size: 19px;
  font-weight: 600;
}

.alignment-results .metric {
  fill: var(--google-muted);
  font-size: 14px;
}

.alignment-results .model {
  font-size: 16px;
  font-weight: 600;
}

.alignment-results .model-note {
  fill: var(--google-muted);
  font-size: 14px;
  font-weight: 400;
  white-space: pre;
}

.alignment-results .value {
  fill: var(--lang-zh-dark);
  font-size: 20px;
  font-weight: 600;
}

.alignment-results .value.faded {
  fill: var(--google-ink);
}
</style>
