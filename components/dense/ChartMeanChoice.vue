<script setup lang="ts">
import { chinese } from '../../data/geometry'

/**
 * 「書、雨、書」 in Random: random vectors, yet both 書 get the same one. Mean
 * gives all three the same vector: each model's average of its own
 * training-language rows, at evaluation. Then each model's error before and
 * after Mean.
 * Steps: 0 Random's vectors and both original errors, 1 Mean, 2 the errors
 * under Mean.
 */
defineProps<{ step: number }>()

/** Same random vectors as Random on the pairing slides */
const VECTORS = {
  randomA: { color: 'var(--google-muted)', cells: [0.85, 0.3, 0.6, 1, 0.2] },
  randomB: { color: 'var(--google-muted)', cells: [0.25, 1, 0.45, 0.15, 0.7] },
  mean: { color: 'var(--google-muted)', cells: [0.5, 0.5, 0.5, 0.5, 0.5] },
}
type VectorName = keyof typeof VECTORS

const CHARACTERS = ['書', '雨', '書']
const CELL = 22
const TOKEN_X = [200, 370, 540]

const rows: { model: string, variant?: string, note: string, vectors: VectorName[], same: string, sameClass: string, y: number, reveal: number }[] = [
  { model: 'Random', note: '隨機詞表版', vectors: ['randomA', 'randomB', 'randomA'], same: '兩個「書」向量相同', sameClass: 'same', y: 34, reveal: 0 },
  { model: 'Mean', note: '評測時換成平均向量', vectors: ['mean', 'mean', 'mean'], same: '三個字分不出來', sameClass: 'lost', y: 104, reveal: 1 },
]

const BAR = { x: 200, width: 400, height: 36 }
const scale = (value: number) => value / chinese.random.mean.value * BAR.width
const bars = [
  { model: 'Frozen', color: 'var(--lang-zh)', score: chinese.frozen, y: 210 },
  { model: 'Random', color: 'var(--google-muted)', score: chinese.random, y: 262 },
].map(bar => ({
  ...bar,
  originalWidth: scale(bar.score.original.value),
  meanWidth: scale(bar.score.mean.value - bar.score.original.value),
  cost: bar.score.mean.value - bar.score.original.value,
}))
/** Numbers in one column, after the longest bar */
const VALUE_X = BAR.x + BAR.width + 16
</script>

<template>
  <svg class="dense-svg mean-choice" viewBox="0 0 884 312" role="img" aria-label="書、雨、書：Random 的兩個書向量相同，Mean 讓三個字向量一模一樣；Frozen 與 Random 換成 Mean 前後的中文候選內選字誤差">
    <Fade v-for="row in rows" :key="row.y" :show="step >= row.reveal">
      <text class="model" x="0" :y="row.y + 4">{{ row.model }}</text>
      <text class="muted" x="0" :y="row.y + 28">{{ row.note }}</text>
      <g v-for="(character, i) in CHARACTERS" :key="i" :transform="`translate(${TOKEN_X[i]} ${row.y})`">
        <text class="character middle" :data-morph="row.reveal === 0 ? `token-${i}` : undefined" x="18" y="14">{{ character }}</text>
        <rect
          v-for="(opacity, j) in VECTORS[row.vectors[i]].cells"
          :key="j"
          :x="46 + j * CELL"
          :y="-CELL / 2"
          :width="CELL - 2"
          :height="CELL"
          :fill="VECTORS[row.vectors[i]].color"
          :fill-opacity="opacity"
        />
      </g>
      <text :class="row.sameClass" x="716" :y="row.y + 8">{{ row.same }}</text>
    </Fade>

    <line x1="0" x2="884" y1="152" y2="152" stroke="var(--google-border)" />
    <text class="strong" data-morph="choice-title" x="0" y="190">中文候選內選字誤差（BPB ↓）</text>
    <Fade :show="step >= 2">
      <g transform="translate(600 184)">
        <rect x="0" y="-11" width="22" height="14" fill="white" stroke="var(--google-ink)" stroke-width="1.5" stroke-dasharray="4 3" />
        <text class="legend" x="30" y="1">換成 Mean 後多出的誤差</text>
      </g>
    </Fade>
    <g v-for="bar in bars" :key="bar.model">
      <text :data-morph="`choice-name-${bar.model}`" :x="0" :y="bar.y + 25">{{ bar.model }}</text>
      <rect :data-morph="`choice-bar-${bar.model}`" :x="BAR.x" :y="bar.y" :width="bar.originalWidth" :height="BAR.height" :fill="bar.color" />
      <text class="value end on-bar" :data-morph="`choice-value-${bar.model}`" :x="BAR.x + bar.originalWidth - 12" :y="bar.y + 26">{{ bar.score.original.value.toFixed(3) }}</text>
      <Fade :show="step >= 2">
        <rect :x="BAR.x + bar.originalWidth + 1" :y="bar.y + 1" :width="bar.meanWidth - 2" :height="BAR.height - 2" fill="white" :stroke="bar.color" stroke-width="2" stroke-dasharray="5 4" />
        <text class="value" :x="VALUE_X" :y="bar.y + 26">{{ bar.score.mean.approx ? '約 ' : '' }}{{ bar.score.mean.value.toFixed(3) }}</text>
        <text class="cost" :x="VALUE_X + 104" :y="bar.y + 26" :style="{ fill: bar.model === 'Frozen' ? 'var(--lang-zh-dark)' : 'var(--google-ink)' }">+{{ bar.cost.toFixed(3) }}</text>
      </Fade>
    </g>
  </svg>
</template>

<style scoped>
.mean-choice {
  margin: auto 0;
}

.mean-choice text {
  font-size: 18px;
}

.mean-choice .model {
  font-size: 20px;
  font-weight: 600;
}

.mean-choice .character {
  font-size: 32px;
  font-weight: 500;
}

.mean-choice .same {
  fill: var(--google-ink);
  font-weight: 600;
}

.mean-choice .lost {
  fill: var(--google-muted);
  font-weight: 600;
}

.mean-choice .legend {
  fill: var(--google-muted);
  font-size: 14px;
}

.mean-choice .value {
  font-size: 22px;
  font-weight: 600;
}

.mean-choice .on-bar {
  fill: white;
}

.mean-choice .cost {
  font-size: 22px;
  font-weight: 700;
}
</style>
