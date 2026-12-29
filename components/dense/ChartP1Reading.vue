<script setup lang="ts">
import { english, FLORES_LABEL } from '../../data/geometry'
import { BOOK_INDEX, ENGLISH_WORDS, SCORED } from '../../data/prompts'

/**
 * Steps: 0 empty, 1 the task, 2 error after the unrelated sentence, 3 after
 * the correct one and the difference, 4 the difference set against Random's,
 * 5 Random's.
 */
defineProps<{ step: number }>()

const unrelated = english.frozen.unrelated.value
const correct = english.frozen.correct.value

const englishLine = `${ENGLISH_WORDS.slice(0, BOOK_INDEX).join(' ')} _____ .`

const sources = [
  { label: '無關中文', text: SCORED.unrelated, x: 212 },
  { label: '正確原文', text: SCORED.correct, x: 672 },
]

const BAR = { x: 104, width: 640, height: 42 }
const scale = (value: number) => value / unrelated * BAR.width
const bars = [
  { label: '無關中文', value: unrelated, y: 238, reveal: 2 },
  { label: '正確原文', value: correct, y: 300, reveal: 3 },
]
const gap = { x: BAR.x + scale(correct), width: scale(unrelated - correct), y: bars[1].y }

/** Translation gain of Frozen and of Random, trained from scratch with random Chinese rows */
const gain = ({ unrelated, correct }: typeof english.frozen) => unrelated.value - correct.value
const GAIN_BAR = { x: 104, width: 520, height: 42 }
const gains = [
  { label: 'Frozen', pair: english.frozen, color: 'var(--lang-zh)', y: 238, reveal: 4 },
  { label: 'Random', pair: english.random, color: 'var(--google-muted)', y: 300, reveal: 5 },
].map(row => ({ ...row, value: gain(row.pair), width: gain(row.pair) / gain(english.frozen) * GAIN_BAR.width }))
</script>

<template>
  <svg class="dense-svg reading" viewBox="0 0 884 392" role="img" aria-label="固定同一句英文，比較前面放無關中文與正確原文時的整句預測誤差">
    <Fade :show="step >= 1">
      <g v-for="source in sources" :key="source.label">
        <text class="muted middle" :x="source.x" y="16">{{ source.label }}</text>
        <text class="sentence middle" :x="source.x" y="50">{{ source.text }}</text>
      </g>
      <path d="M212 66V72Q212 82 222 82H662Q672 82 672 72V66M442 82V104M435 97L442 104L449 97" fill="none" stroke="var(--google-gray)" stroke-width="2" />
      <text class="sentence middle" x="442" y="136">{{ englishLine }}</text>
      <text class="note muted middle" x="442" y="162">計算整句英文的誤差</text>
    </Fade>

    <Fade :show="step >= 2">
      <text class="note muted end" x="884" y="214">{{ FLORES_LABEL }} · 3-shot</text>
    </Fade>
    <Fade :show="step >= 2 && step < 4">
      <text class="strong" x="0" y="214">英文預測誤差（BPB ↓）</text>
    </Fade>
    <Fade v-for="bar in bars" :key="bar.label" :show="step >= bar.reveal && step < 4">
      <text x="0" :y="bar.y + 27">{{ bar.label }}</text>
      <rect :x="BAR.x" :y="bar.y" :width="scale(bar.value)" :height="BAR.height" fill="var(--google-muted)" />
      <text class="value end on-bar" :x="BAR.x + scale(bar.value) - 14" :y="bar.y + 29">{{ bar.value.toFixed(3) }}</text>
    </Fade>
    <Fade :show="step === 3">
      <rect :x="gap.x + 1" :y="gap.y + 1" :width="gap.width - 2" :height="BAR.height - 2" fill="var(--google-blue-soft)" stroke="var(--lang-zh)" stroke-width="2" stroke-dasharray="5 4" />
      <text class="value middle help" :x="gap.x + gap.width / 2" :y="gap.y + 76">原文幫助：降低 {{ (unrelated - correct).toFixed(3) }} BPB</text>
    </Fade>

    <Fade :show="step >= 4">
      <text class="strong" data-morph="gain-title" x="0" y="214">原文幫助（BPB ↑）</text>
    </Fade>
    <Fade v-for="row in gains" :key="row.label" :show="step >= 4">
      <text class="strong" x="0" :y="row.y + 20">{{ row.label }}</text>
      <text class="note muted" x="0" :y="row.y + 40">{{ row.label === 'Frozen' ? '詞表凍結版' : '從頭重練' }}</text>
      <Fade :show="step >= row.reveal">
        <rect :data-morph="`gain-bar-${row.label}`" :x="GAIN_BAR.x" :y="row.y" :width="row.width" :height="GAIN_BAR.height" :fill="row.color" />
        <text class="value" :data-morph="`gain-value-${row.label}`" :x="GAIN_BAR.x + row.width + 14" :y="row.y + 29" :style="{ fill: row.color }">{{ row.value.toFixed(3) }}</text>
        <text class="note muted" :x="GAIN_BAR.x + row.width + 90" :y="row.y + 28">{{ row.pair.unrelated.value.toFixed(3) }} → {{ row.pair.correct.value.toFixed(3) }}</text>
      </Fade>
    </Fade>
    <Fade :show="step >= 5">
      <text class="note muted" x="0" y="376">Random 的中文向量停在隨機初始值</text>
    </Fade>
  </svg>
</template>

<style scoped>
.reading {
  margin: auto 0;
}

.reading text {
  font-size: 18px;
}

.reading .sentence {
  font-size: 26px;
}

.reading .value {
  font-size: 24px;
  font-weight: 600;
}

.reading .note {
  font-size: 14px;
}

.reading .on-bar {
  fill: white;
}

.reading .help {
  fill: var(--lang-zh-dark);
}
</style>
