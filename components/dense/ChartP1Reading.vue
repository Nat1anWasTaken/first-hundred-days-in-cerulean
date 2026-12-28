<script setup lang="ts">
import { english, FLORES_LABEL } from '../../data/geometry'
import { BOOK_INDEX, ENGLISH_WORDS, SCORED } from '../../data/prompts'

/** Steps: 0 empty, 1 the task, 2 error after the unrelated sentence, 3 after the correct one and the difference */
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
      <text class="strong" x="0" y="214">英文預測誤差（BPB ↓）</text>
      <text class="note muted end" x="884" y="214">{{ FLORES_LABEL }} · 3-shot</text>
    </Fade>
    <Fade v-for="bar in bars" :key="bar.label" :show="step >= bar.reveal">
      <text x="0" :y="bar.y + 27">{{ bar.label }}</text>
      <rect :x="BAR.x" :y="bar.y" :width="scale(bar.value)" :height="BAR.height" fill="var(--google-muted)" />
      <text class="value end on-bar" :x="BAR.x + scale(bar.value) - 14" :y="bar.y + 29">{{ bar.value.toFixed(3) }}</text>
    </Fade>
    <Fade :show="step >= 3">
      <rect :x="gap.x + 1" :y="gap.y + 1" :width="gap.width - 2" :height="BAR.height - 2" fill="var(--google-blue-soft)" stroke="var(--lang-zh)" stroke-width="2" stroke-dasharray="5 4" />
      <text class="value middle help" :x="gap.x + gap.width / 2" :y="gap.y + 76">原文幫助：降低 {{ (unrelated - correct).toFixed(3) }} BPB</text>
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
