<script setup lang="ts">
import { english } from '../../data/geometry'

/** Steps: 0 original pairing, 1 the shuffled pairing next to it, 2 its result */
defineProps<{ step: number }>()

/** The vectors never move; the opacities only make each one recognisable */
const VECTORS = [
  { color: 'var(--vector-a)', cells: [1, 0.35, 0.75, 0.2, 0.9] },
  { color: 'var(--vector-b)', cells: [0.3, 0.9, 0.2, 1, 0.55] },
  { color: 'var(--google-muted)', cells: [0.7, 0.2, 1, 0.5, 0.25] },
]
const CHARACTERS = ['書', '雨', '貓']
const CELL = 30
const rowY = (i: number) => 72 + i * 62

/** `targets[i]` is the vector that character i gets */
const pairings = [
  { label: '原配對', x: 0, targets: [0, 1, 2], reveal: 0 },
  { label: 'Shuffle', x: 484, targets: [1, 0, 2], reveal: 1 },
]

const gain = ({ unrelated, correct }: typeof english.frozen) => unrelated.value - correct.value
const BAR = { x: 104, width: 660, height: 42 }
const bars = [
  { label: '原配對', morph: 'Frozen', value: gain(english.frozen), y: 288, reveal: 0, resultAt: 0 },
  { label: 'Shuffle', morph: 'Shuffle', value: gain(english.frozenShuffle), y: 348, reveal: 1, resultAt: 2 },
]
const scale = (value: number) => value / bars[0].value * BAR.width
</script>

<template>
  <svg class="dense-svg shuffle" viewBox="0 0 884 394" role="img" aria-label="Shuffle 交換書與雨的向量，貓不變，並比較洗牌前後的原文幫助">
    <Fade v-for="pairing in pairings" :key="pairing.label" :show="step >= pairing.reveal">
      <g :transform="`translate(${pairing.x} 0)`">
        <text class="heading" x="0" y="20">{{ pairing.label }}</text>
        <text class="muted middle" x="325" y="20">向量</text>
        <line
          v-for="(target, i) in pairing.targets"
          :key="i"
          x1="62"
          :y1="rowY(i)"
          x2="238"
          :y2="rowY(target)"
          :stroke="VECTORS[target].color"
          stroke-width="3"
          stroke-linecap="round"
        />
        <text v-for="(character, i) in CHARACTERS" :key="character" class="character middle" x="26" :y="rowY(i) + 14">{{ character }}</text>
        <g v-for="(vector, i) in VECTORS" :key="i" :fill="vector.color">
          <rect
            v-for="(opacity, j) in vector.cells"
            :key="j"
            :x="250 + j * CELL"
            :y="rowY(i) - CELL / 2"
            :width="CELL - 2"
            :height="CELL"
            :fill-opacity="opacity"
          />
        </g>
      </g>
    </Fade>

    <text class="strong" data-morph="gain-title" x="0" y="262">原文幫助（BPB ↑）</text>
    <Fade v-for="bar in bars" :key="bar.label" :show="step >= bar.reveal">
      <text x="0" :y="bar.y + 27">{{ bar.label }}</text>
      <Fade :show="step >= bar.resultAt">
        <rect :data-morph="`gain-bar-${bar.morph}`" :x="BAR.x" :y="bar.y" :width="scale(bar.value)" :height="BAR.height" fill="var(--lang-zh)" />
        <text class="value" :data-morph="`gain-value-${bar.morph}`" :x="BAR.x + scale(bar.value) + 14" :y="bar.y + 30">{{ bar.value.toFixed(3) }}</text>
      </Fade>
    </Fade>
  </svg>
</template>

<style scoped>
.shuffle {
  margin: auto 0;
}

.shuffle text {
  font-size: 18px;
}

.shuffle .heading {
  font-size: 22px;
  font-weight: 600;
}

.shuffle .character {
  font-size: 40px;
  font-weight: 500;
}

.shuffle .value {
  fill: var(--lang-zh-dark);
  font-size: 26px;
  font-weight: 600;
}
</style>
