<script setup lang="ts">
import { arrowPath } from '../dense/arrow'
import PinMark from '../geometry/PinMark.vue'

/**
 * What an experiment changes, as a small drawing: the embedding table and the
 * Transformer, or 「書」 and book as points. Never a result. Illustration only.
 */
defineProps<{ id: string }>()

const FOUR = ['var(--lang-en)', 'var(--lang-es)', 'var(--lang-de)', 'var(--lang-ru)']
const ZH = 'var(--lang-zh)'
const EN = 'var(--lang-en)'

/** Questions about which table meets which Transformer */
const MODELS: Record<string, { rows: string[], reads: string[], borrowed?: boolean }> = {
  root: { rows: [...FOUR, ZH], reads: FOUR },
  experience: { rows: [...FOUR, ZH], reads: [EN] },
  source: { rows: [...FOUR, ZH], reads: FOUR, borrowed: true },
}

const TRAIN_CLOUD = [[106, 25], [118, 20], [131, 27], [137, 38], [128, 47], [113, 48], [102, 38], [116, 34], [125, 36]]
const ZH_CLOUD = [[24, 52], [34, 46], [45, 51], [47, 62], [36, 68], [25, 63], [36, 57]]
</script>

<template>
  <svg class="map-icon" viewBox="0 0 158 84" aria-hidden="true">
    <template v-if="MODELS[id]">
      <g :transform="MODELS[id].borrowed ? 'translate(6 13) scale(0.9)' : undefined">
        <rect v-for="(color, i) in MODELS[id].rows" :key="i" x="27" :y="14 + i * 11" width="24" height="9.5" rx="1.5" :fill="color" />
        <template v-if="MODELS[id].borrowed">
          <rect x="22.5" y="9.5" width="33" height="63" rx="4" fill="none" stroke="var(--google-ink)" stroke-width="1.5" stroke-dasharray="4 3" />
          <text class="small middle" x="39" y="4">Qwen3</text>
        </template>
        <PinMark v-else :x="27" :y="14" :size="15" />
        <path :d="arrowPath(60, 41, 75, 41, 5)" stroke="var(--google-muted)" />
        <rect x="82" y="14" width="52" height="40" rx="5" fill="white" stroke="var(--google-muted)" stroke-width="1.5" />
        <rect v-for="i in 4" :key="i" :x="79 + i * 10.4" y="20" width="6" height="28" rx="1.5" fill="var(--google-border)" />
        <rect
          v-for="(color, i) in MODELS[id].reads" :key="color"
          :x="82 + i * 52 / MODELS[id].reads.length" y="60" :width="52 / MODELS[id].reads.length" height="8.5" :fill="color"
        />
      </g>
    </template>

    <template v-else-if="id === 'read'">
      <rect x="18" y="26" width="34" height="32" rx="5" :fill="ZH" />
      <text class="on-color big middle" x="35" y="49">書</text>
      <path :d="arrowPath(60, 42, 82, 42)" stroke="var(--google-muted)" />
      <rect x="90" y="26" width="50" height="32" rx="5" :fill="EN" />
      <text class="on-color middle" x="115" y="47">book</text>
    </template>

    <template v-else-if="id === 'write'">
      <text class="big end" x="73" y="49">一場大</text>
      <path :d="arrowPath(80, 42, 97, 42)" stroke="var(--google-muted)" />
      <g v-for="(word, i) in ['書', '雨', '貓']" :key="word" :transform="`translate(105 ${6 + i * 25})`">
        <rect width="26" height="22" rx="4" :fill="word === '雨' ? ZH : 'white'" :stroke="ZH" />
        <text class="middle" :class="{ 'on-color': word === '雨' }" x="13" y="16">{{ word }}</text>
      </g>
    </template>

    <template v-else-if="id === 'align'">
      <circle v-for="[x, y] in [[22, 20], [38, 62], [26, 44], [126, 18], [138, 52], [118, 68]]" :key="x" :cx="x" :cy="y" r="3" fill="var(--google-border)" />
      <ellipse cx="79" cy="42" rx="37" ry="25" fill="none" stroke="var(--google-gray)" stroke-dasharray="4 3" />
      <circle cx="68" cy="49" r="5" :fill="ZH" />
      <circle cx="90" cy="49" r="5" :fill="EN" />
      <text class="middle" x="63" y="39">書</text>
      <text class="middle" x="92" y="39">book</text>
    </template>

    <template v-else-if="id === 'break'">
      <circle cx="40" cy="50" r="5" :fill="EN" />
      <text class="middle" x="38" y="39">book</text>
      <circle cx="62" cy="50" r="4.5" fill="white" :stroke="ZH" stroke-dasharray="2.5 2" />
      <path :d="arrowPath(71, 48, 116, 36, 7)" stroke="var(--google-red)" stroke-width="2" />
      <circle cx="125" cy="34" r="5" :fill="ZH" />
      <text class="middle" x="125" y="23">書</text>
    </template>

    <template v-else-if="id === 'keep'">
      <circle cx="36" cy="50" r="5" :fill="ZH" />
      <text class="middle" x="28" y="39">書</text>
      <PinMark :x="45" :y="34" :size="15" />
      <circle cx="60" cy="50" r="4.5" fill="white" :stroke="EN" stroke-dasharray="2.5 2" />
      <path :d="arrowPath(69, 49, 106, 43, 7)" :stroke="EN" stroke-width="2" />
      <circle cx="116" cy="41" r="5" :fill="EN" />
      <text class="middle" x="118" y="30">book</text>
    </template>

    <template v-else-if="id === 'length'">
      <path :d="arrowPath(20, 52, 108, 22, 8)" :stroke="EN" stroke-width="2.5" />
      <path :d="arrowPath(26, 70, 54, 60.5, 7)" :stroke="ZH" stroke-width="2.5" />
      <text x="113" y="23">book</text>
      <text x="61" y="65">書</text>
    </template>

    <template v-else-if="id === 'direction'">
      <path d="M99 72A62 62 0 0 0 37 10" stroke="var(--google-border)" stroke-width="1.5" />
      <path :d="arrowPath(37, 72, 96, 53, 7)" :stroke="ZH" stroke-width="2.5" />
      <path :d="arrowPath(37, 72, 87, 35.3, 7)" stroke="var(--google-gray)" stroke-width="1.5" stroke-dasharray="4 3" />
      <path :d="arrowPath(37, 72, 56, 13, 8)" :stroke="EN" stroke-width="2.5" />
      <text x="103" y="56">書</text>
      <text x="64" y="14">book</text>
    </template>

    <template v-else-if="id === 'center'">
      <ellipse cx="119" cy="34" rx="28" ry="23" fill="var(--google-surface)" stroke="var(--google-border)" />
      <circle v-for="[x, y] in TRAIN_CLOUD" :key="`t${x}`" :cx="x" :cy="y" r="2.5" fill="var(--google-gray)" />
      <ellipse cx="36" cy="57" rx="21" ry="17" fill="var(--google-blue-soft)" :stroke="ZH" />
      <circle v-for="[x, y] in ZH_CLOUD" :key="`z${x}-${y}`" :cx="x" :cy="y" r="2.5" :fill="ZH" />
      <ellipse cx="119" cy="34" rx="21" ry="17" fill="none" :stroke="ZH" stroke-dasharray="4 3" />
      <path :d="arrowPath(60, 51, 88, 42, 7)" stroke="var(--lang-zh-dark)" stroke-width="2" />
    </template>
  </svg>
</template>

<style scoped>
.map-icon {
  display: block;
  width: 100%;
  height: 100%;
}

path {
  fill: none;
}

text {
  fill: var(--google-ink);
  font-family: var(--deck-font-sans);
  font-size: 14px;
  font-weight: 500;
}

.big {
  font-size: 19px;
}

.small {
  font-size: 11.5px;
}

.middle {
  text-anchor: middle;
}

.end {
  text-anchor: end;
}

.on-color {
  fill: white;
}
</style>
