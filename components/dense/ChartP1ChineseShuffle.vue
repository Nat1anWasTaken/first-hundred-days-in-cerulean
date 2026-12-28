<script setup lang="ts">
import { chinese } from '../../data/geometry'

/**
 * 「書、雨、書」: in Random the two 書 share one random vector; in Frozen they
 * still share one after 書 and 雨 swap vectors. Then Frozen's error before and
 * after the swap. Steps: 0 Random, 1 Frozen with both pairings, 2 the errors.
 */
defineProps<{ step: number }>()

/** Same vectors and opacities as the shuffle slide of the reading experiment */
const VECTORS = {
  a: { color: 'var(--vector-a)', cells: [1, 0.35, 0.75, 0.2, 0.9] },
  b: { color: 'var(--vector-b)', cells: [0.3, 0.9, 0.2, 1, 0.55] },
  randomA: { color: 'var(--google-muted)', cells: [0.85, 0.3, 0.6, 1, 0.2] },
  randomB: { color: 'var(--google-muted)', cells: [0.25, 1, 0.45, 0.15, 0.7] },
}
type VectorName = keyof typeof VECTORS

const CHARACTERS = ['書', '雨', '書']
const CELL = 22
const TOKEN_X = [200, 370, 540]

/** `variant` is a change made during evaluation, without retraining, as in 「Shuffle on Frozen」 */
const rows: { model: string, variant?: string, note: string, vectors: VectorName[], y: number, reveal: number }[] = [
  { model: 'Random', note: '隨機詞表版', vectors: ['randomA', 'randomB', 'randomA'], y: 40, reveal: 0 },
  { model: 'Frozen', note: '詞表凍結版', vectors: ['a', 'b', 'a'], y: 126, reveal: 1 },
  { model: 'Frozen', variant: 'Shuffle', note: '評測時打亂配對', vectors: ['b', 'a', 'b'], y: 196, reveal: 1 },
]

const { original, shuffle } = chinese.frozen
const BAR = { x: 200, width: 480, height: 40 }
const scale = (value: number) => value / shuffle.value * BAR.width
const bars = [
  { model: 'Frozen', value: original.value, approx: false, y: 300 },
  { model: 'Frozen', variant: 'Shuffle', value: shuffle.value, approx: true, y: 352 },
]
const gap = { x: BAR.x + scale(original.value), width: scale(shuffle.value - original.value) }
</script>

<template>
  <svg class="dense-svg chinese-shuffle" viewBox="0 0 884 404" role="img" aria-label="書、雨、書：同一個字拿到同一個向量；Shuffle on Frozen 交換書與雨的向量後，中文候選內選字誤差上升">
    <Fade v-for="row in rows" :key="row.y" :show="step >= row.reveal" :dim="row.reveal < 1 && step >= 1" :dim-to="0.35">
      <text class="model" x="0" :y="row.y + 4"><template v-if="row.variant">{{ row.variant }}<tspan class="on">{{ ' on ' }}</tspan></template>{{ row.model }}</text>
      <text class="muted" x="0" :y="row.y + 28">{{ row.note }}</text>
      <g v-for="(character, i) in CHARACTERS" :key="i" :transform="`translate(${TOKEN_X[i]} ${row.y})`">
        <text class="character middle" x="18" y="14">{{ character }}</text>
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
    </Fade>

    <Fade :show="step >= 0" :dim="step >= 1" :dim-to="0.35">
      <text class="same" x="716" :y="rows[0].y + 8">兩個「書」向量相同</text>
    </Fade>
    <Fade :show="step >= 1">
      <line x1="0" x2="884" y1="84" y2="84" stroke="var(--google-border)" />
      <text class="same" x="716" :y="rows[2].y + 8">互換後仍然相同</text>
    </Fade>

    <Fade :show="step >= 2">
      <text class="strong" x="0" y="278">中文候選內選字誤差（BPB ↓）</text>
      <g v-for="bar in bars" :key="bar.y">
        <text x="0" :y="bar.y + 26"><template v-if="bar.variant">{{ bar.variant }}<tspan class="on">{{ ' on ' }}</tspan></template>{{ bar.model }}</text>
        <rect :x="BAR.x" :y="bar.y" :width="scale(original.value)" :height="BAR.height" fill="var(--lang-zh)" />
        <text v-if="!bar.approx" class="value end on-bar" :x="BAR.x + scale(bar.value) - 12" :y="bar.y + 28">{{ bar.value.toFixed(3) }}</text>
      </g>
      <rect :x="gap.x" :y="bars[1].y" :width="gap.width" :height="BAR.height" fill="var(--google-red)" />
      <text class="value" :x="gap.x + gap.width + 12" :y="bars[1].y + 28">約 {{ shuffle.value.toFixed(3) }}</text>
      <text class="cost" :x="gap.x + gap.width + 12" :y="bars[1].y - 12">+{{ (shuffle.value - original.value).toFixed(3) }} BPB</text>
    </Fade>
  </svg>
</template>

<style scoped>
.chinese-shuffle {
  margin: auto 0;
}

.chinese-shuffle text {
  font-size: 18px;
}

.chinese-shuffle .model {
  font-size: 20px;
  font-weight: 600;
}

.chinese-shuffle .character {
  font-size: 32px;
  font-weight: 500;
}

.chinese-shuffle .on {
  fill: var(--google-muted);
  font-weight: 400;
  white-space: pre;
}

.chinese-shuffle .same {
  fill: var(--lang-zh-dark);
  font-weight: 600;
}

.chinese-shuffle .value {
  font-size: 22px;
  font-weight: 600;
}

.chinese-shuffle .on-bar {
  fill: white;
}

.chinese-shuffle .cost {
  fill: var(--google-red);
  font-size: 26px;
  font-weight: 700;
}
</style>
