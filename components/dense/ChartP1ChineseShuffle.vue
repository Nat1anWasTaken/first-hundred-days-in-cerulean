<script setup lang="ts">
import { chinese } from '../../data/geometry'

/**
 * 「書、雨、書」 in the same Frozen, without Mean: the original pairing and
 * Shuffle (書 and 雨 swap vectors), then the error of each.
 * Steps: 0 the original pairing and its error, 1 Shuffle, 2 its error, the
 * shuffle cost, measured from the original pairing.
 */
defineProps<{ step: number }>()

/** Same vectors and opacities as the shuffle slide of the reading experiment */
const VECTORS = {
  a: { color: 'var(--vector-a)', cells: [1, 0.35, 0.75, 0.2, 0.9] },
  b: { color: 'var(--vector-b)', cells: [0.3, 0.9, 0.2, 1, 0.55] },
}
type VectorName = keyof typeof VECTORS

const CHARACTERS = ['書', '雨', '書']
const CELL = 22
const TOKEN_X = [200, 370, 540]

const { original, shuffle } = chinese.frozen

/** `variant` is a change made during evaluation, without retraining, as in 「Shuffle on Frozen」 */
const rows: { variant?: string, note: string, vectors: VectorName[], same: string, sameClass: string, y: number, reveal: number }[] = [
  { note: '原配對', vectors: ['a', 'b', 'a'], same: '兩個「書」向量相同', sameClass: 'same', y: 34, reveal: 0 },
  { variant: 'Shuffle', note: '評測時打亂配對', vectors: ['b', 'a', 'b'], same: '兩個「書」仍然相同', sameClass: 'same', y: 104, reveal: 1 },
]

const BAR = { x: 200, width: 400, height: 36 }
const scale = (value: number) => value / shuffle.value * BAR.width
const bars = [
  { score: original, cost: 0, color: '', y: 210, reveal: 0 },
  { variant: 'Shuffle', score: shuffle, cost: shuffle.value - original.value, color: 'var(--google-red)', y: 256, reveal: 2 },
]
const valueX = (value: number) => BAR.x + scale(value) + 12
</script>

<template>
  <svg class="dense-svg chinese-shuffle" viewBox="0 0 884 304" role="img" aria-label="書、雨、書：同一個 Frozen 在原配對與 Shuffle 下的向量，以及各自的中文候選內選字誤差">
    <Fade v-for="row in rows" :key="row.y" :show="step >= row.reveal">
      <text class="model" x="0" :y="row.y + 4"><template v-if="row.variant">{{ row.variant }}<tspan class="on">{{ ' on ' }}</tspan></template>Frozen</text>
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
    <Fade v-for="bar in bars" :key="bar.y" :show="step >= bar.reveal">
      <text :data-morph="bar.variant ? undefined : 'choice-name-Frozen'" x="0" :y="bar.y + 25"><template v-if="bar.variant">{{ bar.variant }}<tspan class="on">{{ ' on ' }}</tspan></template>Frozen</text>
      <rect :data-morph="bar.variant ? undefined : 'choice-bar-Frozen'" :x="BAR.x" :y="bar.y" :width="scale(original.value)" :height="BAR.height" fill="var(--lang-zh)" />
      <template v-if="bar.cost">
        <rect :x="BAR.x + scale(original.value)" :y="bar.y" :width="scale(bar.cost)" :height="BAR.height" :fill="bar.color" />
        <text class="value" :x="valueX(bar.score.value)" :y="bar.y + 26">約 {{ bar.score.value.toFixed(3) }}</text>
        <text class="cost" :x="valueX(bar.score.value) + 104" :y="bar.y + 26" :style="{ fill: bar.color }">+{{ bar.cost.toFixed(3) }} BPB</text>
      </template>
      <text v-else class="value end on-bar" data-morph="choice-value-Frozen" :x="BAR.x + scale(original.value) - 12" :y="bar.y + 26">{{ original.value.toFixed(3) }}</text>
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
  font-size: 22px;
  font-weight: 700;
}
</style>
