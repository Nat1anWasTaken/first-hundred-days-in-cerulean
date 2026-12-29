<script setup lang="ts">
import { computed } from 'vue'
import { chinese, english, lookup, MASKED_TRANSLATION_GAIN, UNMASKED_SHUFFLE_INCREASE } from '../../data/geometry'

/**
 * One metric per row, with the question it answers below it, for the same
 * models in the same order.
 * Each row has its own scale, from zero to the largest of Frozen and the
 * unmasked Unfrozen, so both variants draw these two bars alike.
 * `break`: the rows reveal one per click: step 1 the lookup, 2 the reading
 * gain, 3 the shuffle cost.
 * `keep`: every row from the start, with room kept for a third bar; the
 * masked Unfrozen joins one row per click, in the same order.
 */
const props = withDefaults(defineProps<{ step: number, variant?: 'break' | 'keep' }>(), { variant: 'break' })

/** Colour of the masked Unfrozen, new on this slide */
const MASKED = '#e37400'
const MASKED_DARK = '#b06000'

const MODELS = [
  { id: 'frozen', label: 'Frozen', note: '詞表凍結版', color: 'var(--lang-zh)' },
  { id: 'unmasked', label: 'Unfrozen', note: '無遮罩', color: 'var(--google-muted)' },
  { id: 'masked', label: 'Unfrozen', note: '有遮罩', color: MASKED },
] as const
type ModelId = typeof MODELS[number]['id']

const gain = ({ unrelated, correct }: typeof english.frozen) => unrelated.value - correct.value

const ROWS: { metric: string, unit: string, question: string, values: Record<ModelId, number>, approx?: ModelId[], format: (value: number) => string, reveal: number }[] = [
  {
    metric: '英查中 BLI P@1',
    unit: '（%，越高越好）',
    question: '表裡還查得到翻譯嗎？',
    values: { frozen: lookup.frozen.enToZh, unmasked: lookup.unmasked.enToZh, masked: lookup.masked.enToZh },
    format: value => `${value.toFixed(1)}%`,
    reveal: 1,
  },
  {
    metric: '原文幫助',
    unit: '（BPB，越大幫助越多）',
    question: '讀得到中文的資訊嗎？',
    values: { frozen: gain(english.frozen), unmasked: gain(english.unmasked), masked: MASKED_TRANSLATION_GAIN.value },
    approx: MASKED_TRANSLATION_GAIN.approx ? ['masked'] : [],
    format: value => value.toFixed(3),
    reveal: 2,
  },
  {
    metric: '洗牌代價',
    unit: '（BPB，越大越依賴原配對）',
    question: '選中文字時有用到原配對嗎？',
    values: {
      frozen: chinese.frozen.shuffle.value - chinese.frozen.original.value,
      unmasked: UNMASKED_SHUFFLE_INCREASE,
      masked: chinese.masked.shuffle.value - chinese.masked.original.value,
    },
    format: value => value < 0.001 ? '約 0' : `+${value.toFixed(3)}`,
    reveal: 3,
  },
]

const keep = computed(() => props.variant === 'keep')
const models = computed(() => keep.value ? MODELS : MODELS.slice(0, 2))

/** Three bars need tighter rows to fit the same slide */
const LAYOUT = {
  break: { rowHeight: 136, firstBar: 56, barStep: 34, barHeight: 26, height: 402 },
  keep: { rowHeight: 148, firstBar: 52, barStep: 30, barHeight: 24, height: 434 },
}
const layout = computed(() => LAYOUT[props.variant])

const BAR = { x: 156, width: 280 }
const barY = (row: number, model: number) => row * layout.value.rowHeight + layout.value.firstBar + model * layout.value.barStep
const width = (row: typeof ROWS[number], model: ModelId) => {
  const max = Math.max(row.values.frozen, row.values.unmasked)
  return Math.max(row.values[model] / max * BAR.width, 2)
}
const label = (row: typeof ROWS[number], model: ModelId) =>
  `${row.approx?.includes(model) ? '約 ' : ''}${row.format(row.values[model])}`
const shown = (row: typeof ROWS[number], model: ModelId) => model !== 'masked' || props.step >= row.reveal

const ARIA = {
  break: 'Frozen 與拿掉遮罩並解凍的 Unfrozen：英查中命中率、原文幫助與洗牌代價',
  keep: 'Frozen、無遮罩與有遮罩的 Unfrozen：英查中命中率、原文幫助與洗牌代價',
}
</script>

<template>
  <svg class="dense-svg alignment-results" :viewBox="`0 0 520 ${layout.height}`" role="img" :aria-label="ARIA[variant]">
    <Fade v-for="(row, r) in ROWS" :key="row.metric" :show="keep || step >= row.reveal">
      <text class="metric" x="0" :y="r * layout.rowHeight + 20">{{ row.metric }}<tspan class="unit">{{ row.unit }}</tspan></text>
      <text class="question" x="0" :y="r * layout.rowHeight + 42">{{ row.question }}</text>
      <g v-for="(model, m) in models" :key="model.id">
        <text class="model" x="0" :y="barY(r, m) + layout.barHeight - 7">{{ model.label }}<tspan v-if="model.note" class="model-note">{{ ` ${model.note}` }}</tspan></text>
        <Fade :show="shown(row, model.id)">
          <rect :x="BAR.x" :y="barY(r, m)" :width="width(row, model.id)" :height="layout.barHeight" :fill="model.color" />
          <text class="value" :class="{ faded: model.id === 'unmasked', masked: model.id === 'masked' }" :x="BAR.x + width(row, model.id) + 10" :y="barY(r, m) + layout.barHeight - 6">{{ label(row, model.id) }}</text>
        </Fade>
      </g>
    </Fade>
  </svg>
</template>

<style scoped>
.alignment-results text {
  font-size: 16px;
}

.alignment-results .metric {
  font-size: 19px;
  font-weight: 600;
}

.alignment-results .unit {
  fill: var(--google-muted);
  font-size: 14px;
  font-weight: 400;
}

.alignment-results .question {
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

.alignment-results .value.masked {
  fill: v-bind(MASKED_DARK);
}
</style>
