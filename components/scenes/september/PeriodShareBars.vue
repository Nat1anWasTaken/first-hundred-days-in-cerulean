<script setup lang="ts">
import { computed } from 'vue'
import { DURATION } from '../../../composables/motion'
import { useTween } from '../../../composables/useTween'
import { HEADS, PERIOD_ATTENTION } from '../../../data/attention'
import { MARGIN, STAGE } from '../../stage/layout'

/** Average attention on periods, on a full 0–100% scale. The reference comes first. */
const props = defineProps<{
  showUniform: boolean
  showHead: boolean
}>()

const SCALE = { x: 180, width: STAGE.width - MARGIN - 180 }
const CAPTION_Y = 406
const BAND = { y: 424, height: 68 }
const BAR = { height: 20, firstY: BAND.y + 9, step: 30 }
const TICK_Y = BAND.y + BAND.height + 18
const CELL = 20 // percent
const CELLS = 100 / CELL

const toWidth = (percent: number) => percent / 100 * SCALE.width

const uniform = useTween(() => props.showUniform ? PERIOD_ATTENTION.uniform : 0)
const head = useTween(() => props.showHead ? PERIOD_ATTENTION.head : 0, { duration: DURATION.move })

const bars = computed(() => [
  { label: '均勻分配', value: PERIOD_ATTENTION.uniform, length: uniform.value, show: props.showUniform, color: 'var(--google-gray)' },
  { label: `${HEADS.period.name} 平均`, value: PERIOD_ATTENTION.head, length: head.value, show: props.showHead, color: 'var(--model-gpt2)' },
].map((bar, i) => ({ ...bar, y: BAR.firstY + i * BAR.step })))
</script>

<template>
  <g>
    <text class="t-label" :x="MARGIN" :y="CAPTION_Y">句點注意力占比（%）· GPT-2 實測 {{ PERIOD_ATTENTION.positions.toLocaleString('en-US') }} 個位置</text>

    <rect
      v-for="i in CELLS" :key="i"
      :x="SCALE.x + toWidth((i - 1) * CELL)" :y="BAND.y" :width="toWidth(CELL)" :height="BAND.height"
      :fill="i % 2 ? '#e8eaed' : 'var(--stage-faint)'"
    />
    <text
      v-for="i in CELLS + 1" :key="`tick-${i}`"
      class="t-note muted middle" :x="SCALE.x + toWidth((i - 1) * CELL)" :y="TICK_Y"
    >{{ (i - 1) * CELL }}</text>

    <g v-for="bar in bars" :key="bar.label" :style="{ opacity: bar.show ? 1 : 0, transition: 'opacity 300ms ease' }">
      <text class="t-label" :x="MARGIN" :y="bar.y + 16">{{ bar.label }}</text>
      <rect :x="SCALE.x" :y="bar.y" :width="toWidth(bar.length)" :height="BAR.height" :fill="bar.color" />
      <text class="t-value" :x="SCALE.x + toWidth(bar.length) + 12" :y="bar.y + 17">{{ bar.value.toFixed(2) }}%</text>
    </g>
  </g>
</template>
