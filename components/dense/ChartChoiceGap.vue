<script setup lang="ts">
import type { Score } from '../../data/geometry'
import { computed } from 'vue'
import { chinese, english } from '../../data/geometry'
import { QWEN } from './qwen'

/**
 * Frozen against Qwen3, picking the right token among Chinese candidates:
 * the original pairing above, a change made during evaluation below, with
 * the gap between the two models under each pair. Both variants share one
 * scale, so the bars of the two slides compare.
 * `shuffle`: step 0 Frozen, 1 Qwen3 and the gap, 3 both after shuffling.
 * `center`: the original pair from the start, step 3 both after centering,
 * step 5 the reading gain of the own table before and after centering.
 */
const props = defineProps<{ step: number, variant: 'shuffle' | 'center' }>()

const MODELS = [
  { id: 'frozen', label: 'Frozen', note: '自訓表', color: 'var(--lang-zh)', valueColor: 'var(--lang-zh-dark)' },
  { id: 'qwen', label: 'Qwen3', note: '借來的表', color: QWEN.color, valueColor: QWEN.dark },
] as const
type ModelId = typeof MODELS[number]['id']

interface Block { label: string, values: Record<ModelId, Score>, reveal: Record<ModelId, number> }

const BLOCKS: Record<typeof props.variant, Block[]> = {
  shuffle: [
    { label: '原配對', values: { frozen: chinese.frozen.original, qwen: chinese.qwen.original }, reveal: { frozen: 0, qwen: 1 } },
    { label: '兩邊都洗牌', values: { frozen: chinese.frozen.shuffle, qwen: chinese.qwen.shuffle }, reveal: { frozen: 3, qwen: 3 } },
  ],
  center: [
    { label: '原配對', values: { frozen: chinese.frozen.original, qwen: chinese.qwen.original }, reveal: { frozen: 0, qwen: 0 } },
    { label: '兩邊都平移', values: { frozen: chinese.frozenCentered.byFrequency, qwen: chinese.qwen.centered }, reveal: { frozen: 3, qwen: 3 } },
  ],
}
const blocks = computed(() => BLOCKS[props.variant])

/** The reading gain of the own table, the only model it was measured on here */
const gain = ({ unrelated, correct }: typeof english.frozen) => unrelated.value - correct.value
const READING = [
  { label: '平移前', value: gain(english.frozen) },
  { label: '平移後', value: gain(english.frozenCentered) },
]
const READING_REVEAL = 5

const TOP = 62
const BLOCK_HEIGHT = 128
const BAR = { x: 128, width: 290, height: 24, max: 5 }
const blockY = (b: number) => TOP + b * BLOCK_HEIGHT
const barY = (b: number, m: number) => blockY(b) + 28 + m * 30
const end = (score: Score) => BAR.x + score.value / BAR.max * BAR.width
const value = (score: Score) => `${score.approx ? '約 ' : ''}${score.value.toFixed(3)}`

const gapOf = (block: Block) => {
  const approx = block.values.frozen.approx || block.values.qwen.approx
  const size = block.values.qwen.value - block.values.frozen.value
  return { from: end(block.values.frozen), to: end(block.values.qwen), label: `差${approx ? '約' : ''} ${size.toFixed(3)}` }
}

const READING_TOP = TOP + 2 * BLOCK_HEIGHT + 6
const READING_BAR = { x: 128, width: 280 }
const readingY = (i: number) => READING_TOP + 52 + i * 30
const readingWidth = (v: number) => v / READING[0].value * READING_BAR.width

const height = computed(() => props.variant === 'center' ? READING_TOP + 52 + 30 + BAR.height + 2 : TOP + 2 * BLOCK_HEIGHT + 4)
const ARIA = {
  shuffle: 'Frozen 與 Qwen3 的中文候選內選字誤差：原配對與兩邊都洗牌後，兩表的差距',
  center: 'Frozen 與 Qwen3 的中文候選內選字誤差：原配對與兩邊都平移後的差距，以及自訓 Frozen 平移前後的原文幫助',
}
</script>

<template>
  <svg class="dense-svg choice-gap" :viewBox="`0 0 520 ${height}`" role="img" :aria-label="ARIA[variant]">
    <text class="metric" x="0" y="20">中文候選內選字誤差<tspan class="unit">（BPB，越低越好）</tspan></text>
    <text class="question" x="0" y="42">選中文字有多準？</text>

    <g v-for="(block, b) in blocks" :key="block.label">
      <text class="block" x="0" :y="blockY(b) + 16">{{ block.label }}</text>
      <g v-for="(model, m) in MODELS" :key="model.id">
        <text class="model" x="0" :y="barY(b, m) + BAR.height - 7">{{ model.label }}<tspan class="model-note">{{ ` ${model.note}` }}</tspan></text>
        <Fade :show="step >= block.reveal[model.id]">
          <rect :x="BAR.x" :y="barY(b, m)" :width="end(block.values[model.id]) - BAR.x" :height="BAR.height" :fill="model.color" />
          <text class="value" :x="end(block.values[model.id]) + 10" :y="barY(b, m) + BAR.height - 6" :style="{ fill: model.valueColor }">{{ value(block.values[model.id]) }}</text>
        </Fade>
      </g>
      <Fade :show="step >= block.reveal.qwen">
        <line :x1="gapOf(block).from" :x2="gapOf(block).from" :y1="barY(b, 0) + BAR.height" :y2="barY(b, 1) + BAR.height + 14" stroke="var(--google-ink)" stroke-dasharray="3 3" />
        <path :d="`M${gapOf(block).from} ${barY(b, 1) + BAR.height + 8}v12M${gapOf(block).from} ${barY(b, 1) + BAR.height + 14}H${gapOf(block).to}M${gapOf(block).to} ${barY(b, 1) + BAR.height + 8}v12`" fill="none" stroke="var(--google-red)" stroke-width="2.5" />
        <text class="gap" :x="gapOf(block).to + 10" :y="barY(b, 1) + BAR.height + 20">{{ gapOf(block).label }}</text>
      </Fade>
    </g>

    <Fade v-if="variant === 'center'" :show="step >= READING_REVEAL">
      <line x1="0" x2="520" :y1="READING_TOP" :y2="READING_TOP" stroke="var(--google-border)" />
      <text class="metric" x="0" :y="READING_TOP + 22">中文原文對英文預測的幫助<tspan class="unit">（BPB，越大越好）</tspan></text>
      <text class="question" x="0" :y="READING_TOP + 42">讀中文：只看自訓 Frozen</text>
      <g v-for="(bar, i) in READING" :key="bar.label">
        <text class="model" x="0" :y="readingY(i) + BAR.height - 7">{{ bar.label }}</text>
        <rect :x="READING_BAR.x" :y="readingY(i)" :width="readingWidth(bar.value)" :height="BAR.height" fill="var(--lang-zh)" :opacity="i === 0 ? 0.45 : 1" />
        <text class="value" :x="READING_BAR.x + readingWidth(bar.value) + 10" :y="readingY(i) + BAR.height - 6" :style="{ fill: 'var(--lang-zh-dark)' }">{{ bar.value.toFixed(3) }}</text>
      </g>
    </Fade>
  </svg>
</template>

<style scoped>
.choice-gap text {
  font-size: 16px;
}

.choice-gap .metric {
  font-size: 19px;
  font-weight: 600;
}

.choice-gap .unit {
  fill: var(--google-muted);
  font-size: 14px;
  font-weight: 400;
}

.choice-gap .question {
  fill: var(--google-muted);
  font-size: 14px;
}

.choice-gap .block {
  fill: var(--google-muted);
  font-size: 15px;
  font-weight: 600;
}

.choice-gap .model {
  font-size: 16px;
  font-weight: 600;
}

.choice-gap .model-note {
  fill: var(--google-muted);
  font-size: 14px;
  font-weight: 400;
  white-space: pre;
}

.choice-gap .value {
  font-size: 20px;
  font-weight: 600;
}

.choice-gap .gap {
  fill: var(--google-red);
  font-size: 17px;
  font-weight: 700;
}
</style>
