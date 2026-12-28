<script setup lang="ts">
import { FOUR_LANGUAGES, LANGUAGES, languageSegments } from '../../data/languages'
import PinMark from '../geometry/PinMark.vue'
import { QWEN } from './qwen'

/**
 * Where the frozen embedding comes from. Steps: 0 Frozen, its own
 * multilingual table frozen under a Transformer; 1 the table swapped for
 * Qwen3-0.6B-Base's, frozen, under a new 300M Transformer trained from
 * scratch. Steps 2 and 3 belong to the chart. Proportions are illustrative.
 */
defineProps<{ step: number }>()

const SOURCE = { x: 50, y: 44, width: 300, height: 56 }
const TABLE = { x: 50, y: 150, width: 300, height: 50 }
const BODY = { x: 50, y: 252, width: 300, height: 82 }

/** The own table holds rows of every language, Fake-French included */
const OWN_ROWS = [
  ...(['en', 'es', 'de', 'ru', 'zh'] as const).map(id => ({ id, color: LANGUAGES[id].color, short: LANGUAGES[id].short })),
  { id: 'fake-fr', color: 'var(--lang-fake-fr)', short: '假法' },
]
const rowWidth = TABLE.width / OWN_ROWS.length

const strip = languageSegments(FOUR_LANGUAGES, BODY.width)
const LAYERS = 7
const layerWidth = (BODY.width - 20) / LAYERS
</script>

<template>
  <svg class="dense-svg borrowed-table" viewBox="0 0 400 440" role="img" aria-label="Frozen 凍結自訓的多語表；換成 Qwen3-0.6B-Base 的 Embedding 並凍結，接上新的 300M Transformer，以四語 20B 從頭訓練">
    <text class="muted" x="0" y="20">模型結構（示意）</text>

    <!-- Where the table comes from -->
    <Fade :show="step === 0" :dy="-8">
      <rect :x="SOURCE.x" :y="SOURCE.y" :width="SOURCE.width" :height="SOURCE.height" rx="10" fill="white" stroke="var(--google-gray)" stroke-width="1.5" />
      <text class="source middle" :x="SOURCE.x + SOURCE.width / 2" :y="SOURCE.y + 25">自訓 Multilingual 模型</text>
      <text class="small muted middle" :x="SOURCE.x + SOURCE.width / 2" :y="SOURCE.y + 45">得先用 24B tokens 從頭練</text>
    </Fade>
    <Fade :show="step >= 1" :dy="8">
      <rect :x="SOURCE.x" :y="SOURCE.y" :width="SOURCE.width" :height="SOURCE.height" rx="10" fill="white" :stroke="QWEN.color" stroke-width="2" />
      <text class="source middle" :x="SOURCE.x + SOURCE.width / 2" :y="SOURCE.y + 25" :style="{ fill: QWEN.dark }">Qwen3-0.6B-Base</text>
      <text class="small muted middle" :x="SOURCE.x + SOURCE.width / 2" :y="SOURCE.y + 45">現成的開源模型</text>
    </Fade>
    <path d="M200 106V140m-6 -7l6 7l6 -7" class="flow" />
    <text class="small muted" x="212" y="128">取出 Embedding</text>

    <!-- The frozen table -->
    <Fade :show="step === 0">
      <g v-for="(row, i) in OWN_ROWS" :key="row.id">
        <rect :x="TABLE.x + i * rowWidth" :y="TABLE.y" :width="rowWidth" :height="TABLE.height" :fill="row.color" opacity="0.85" />
        <text class="band middle" :x="TABLE.x + (i + 0.5) * rowWidth" :y="TABLE.y + 31" :class="{ dark: row.id === 'es' }">{{ row.short }}</text>
      </g>
    </Fade>
    <Fade :show="step >= 1">
      <rect :x="TABLE.x" :y="TABLE.y" :width="TABLE.width" :height="TABLE.height" :fill="QWEN.color" opacity="0.85" />
      <text class="band middle" :x="TABLE.x + TABLE.width / 2" :y="TABLE.y + 31">Qwen3 的 Embedding</text>
    </Fade>
    <rect :x="TABLE.x" :y="TABLE.y" :width="TABLE.width" :height="TABLE.height" rx="3" fill="none" stroke="var(--google-ink)" stroke-width="3" stroke-dasharray="7 5" />
    <PinMark :x="TABLE.x" :y="TABLE.y" :size="26" />
    <text class="note strong" :x="TABLE.x + TABLE.width + 10" :y="TABLE.y + 31">凍結</text>

    <path d="M200 206V244m-6 -7l6 7l6 -7" class="flow" />

    <!-- The Transformer on top of it -->
    <Fade :show="step === 0">
      <rect :x="BODY.x" :y="BODY.y" :width="BODY.width" :height="BODY.height" rx="10" fill="none" stroke="var(--google-ink)" stroke-width="2" />
      <rect v-for="i in LAYERS" :key="i" :x="BODY.x + 10 + (i - 1) * layerWidth" :y="BODY.y + 10" :width="layerWidth - 8" :height="BODY.height - 20" rx="5" class="layer" />
    </Fade>
    <Fade :show="step >= 1" :dy="12">
      <rect :x="BODY.x" :y="BODY.y" :width="BODY.width" :height="BODY.height" rx="10" fill="none" :stroke="QWEN.color" stroke-width="2.5" />
      <rect v-for="i in LAYERS" :key="i" :x="BODY.x + 10 + (i - 1) * layerWidth" :y="BODY.y + 10" :width="layerWidth - 8" :height="BODY.height - 20" rx="5" class="layer fresh" />
      <text class="note strong" :x="BODY.x + BODY.width + 10" :y="BODY.y + 48" :style="{ fill: QWEN.dark }">新的</text>
    </Fade>
    <rect v-for="segment in strip" :key="segment.id" :x="BODY.x + segment.x" :y="BODY.y + BODY.height + 6" :width="segment.width" height="9" :fill="segment.color" />
    <text class="small muted middle" :x="BODY.x + BODY.width / 2" :y="BODY.y + BODY.height + 34">300M Transformer · 四語 20B</text>

    <Fade :show="step === 0">
      <text class="caption" x="0" y="408">Frozen：自訓表凍結，只練 Transformer</text>
    </Fade>
    <Fade :show="step >= 1">
      <text class="caption" x="0" y="408">換成 Qwen3 的表，一樣凍結</text>
      <text class="note" x="0" y="432">接上新的 Transformer，四語 20B 從頭練</text>
    </Fade>
  </svg>
</template>

<style scoped>
.borrowed-table text {
  font-size: 16px;
}

.borrowed-table .source {
  font-size: 19px;
  font-weight: 600;
}

.borrowed-table .small {
  font-size: 14px;
}

.borrowed-table .band {
  fill: white;
  font-size: 16px;
  font-weight: 600;
}

.borrowed-table .band.dark {
  fill: var(--google-ink);
}

.borrowed-table .flow {
  fill: none;
  stroke: var(--google-gray);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.borrowed-table .layer {
  fill: var(--google-surface);
  stroke: var(--google-gray);
  stroke-width: 1.5;
}

.borrowed-table .layer.fresh {
  fill: #fce4ec;
  stroke: v-bind('QWEN.color');
}

.borrowed-table .caption {
  font-size: 18px;
  font-weight: 600;
}

.borrowed-table .note {
  font-size: 16px;
}
</style>
