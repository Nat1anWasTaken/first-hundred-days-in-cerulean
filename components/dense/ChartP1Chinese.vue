<script setup lang="ts">
import { chinese } from '../../data/geometry'

/**
 * Picking the right token among Chinese candidates, one model per row.
 * Steps: 0 the first two models, 1 Multilingual's error, 2 Frozen's,
 * 3 Random and what it has seen, 4 Random's error.
 */
defineProps<{ step: number }>()

const rows = [
  { label: 'Multilingual', note: '完整版', embedding: true, transformer: true, value: chinese.multilingual.value, reveal: 0, resultAt: 1 },
  { label: 'Frozen', note: '詞表凍結版', embedding: true, transformer: false, value: chinese.frozen.original.value, reveal: 0, resultAt: 2 },
  { label: 'Random', note: '隨機詞表版', embedding: false, transformer: false, value: chinese.random.original.value, reveal: 3, resultAt: 4 },
]
const [, frozen, random] = rows

const COLUMN = { embedding: 214, transformer: 330 }
const BAR = { x: 400, width: 400, height: 46 }
const MAX = 4
const scale = (value: number) => value / MAX * BAR.width
const rowY = (i: number) => 96 + i * 88

const frozenEnd = BAR.x + scale(frozen.value)
</script>

<template>
  <svg class="dense-svg chinese-choice" viewBox="0 0 884 368" role="img" aria-label="中文候選內選字的誤差：Multilingual、Frozen、Random，以及各自的 Embedding 與 Transformer 有沒有學過中文">
    <text class="head middle" :x="COLUMN.embedding" y="22">Embedding</text>
    <text class="head middle" :x="COLUMN.transformer" y="22">Transformer</text>
    <text class="sub middle" :x="(COLUMN.embedding + COLUMN.transformer) / 2" y="48">有沒有學過中文</text>
    <text class="head" :x="BAR.x" y="22">中文候選內選字誤差</text>
    <text class="sub" :x="BAR.x" y="48">BPB，越低越好</text>

    <Fade v-for="(row, i) in rows" :key="row.label" :show="step >= row.reveal">
      <text class="model" x="0" :y="rowY(i) + 22">{{ row.label }}</text>
      <text class="sub" x="0" :y="rowY(i) + 46">{{ row.note }}</text>
      <text
        v-for="part in (['embedding', 'transformer'] as const)"
        :key="part"
        class="mark middle"
        :class="row[part] ? 'yes' : 'no'"
        :x="COLUMN[part]"
        :y="rowY(i) + 33"
      >{{ row[part] ? '✓' : '✗' }}</text>
      <Fade :show="step >= row.resultAt">
        <rect :x="BAR.x" :y="rowY(i)" :width="scale(row.value)" :height="BAR.height" :fill="row.label === 'Random' ? 'var(--google-muted)' : 'var(--lang-zh)'" />
        <text class="value end" :x="BAR.x + scale(row.value) - 12" :y="rowY(i) + 32">{{ row.value.toFixed(3) }}</text>
      </Fade>
    </Fade>

    <Fade :show="step >= random.resultAt">
      <line :x1="frozenEnd" :y1="rowY(1)" :x2="frozenEnd" :y2="rowY(2) + BAR.height + 10" stroke="var(--google-ink)" stroke-width="1.5" stroke-dasharray="5 4" />
      <text class="compare end" :x="frozenEnd" :y="rowY(2) + BAR.height + 34">比 Frozen 低 {{ (frozen.value - random.value).toFixed(3) }}</text>
    </Fade>
  </svg>
</template>

<style scoped>
.chinese-choice {
  margin: auto 0;
}

.chinese-choice text {
  font-size: 18px;
}

.chinese-choice .head {
  font-weight: 600;
}

.chinese-choice .sub {
  fill: var(--google-muted);
  font-size: 14px;
}

.chinese-choice .model {
  font-size: 22px;
  font-weight: 600;
}

.chinese-choice .mark {
  font-size: 28px;
  font-weight: 600;
}

.chinese-choice .yes {
  fill: var(--google-green-dark);
}

.chinese-choice .no {
  fill: var(--google-red);
}

.chinese-choice .value {
  fill: white;
  font-size: 24px;
  font-weight: 600;
}

.chinese-choice .compare {
  font-size: 16px;
  font-weight: 600;
}
</style>
