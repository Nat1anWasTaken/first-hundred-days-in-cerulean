<script setup lang="ts">
import { computed } from 'vue'
import { DURATION } from '../../../composables/motion'
import { useTween } from '../../../composables/useTween'
import { FRENCH_LOST_AT, lookup } from '../../../data/geometry'
import Fade from '../../stage/Fade.vue'
import { MARGIN } from '../../stage/layout'
import { formatRate, HEADER_Y, HIGHER_IS_BETTER, LOOKUP_METRIC } from './layout'

/**
 * Hit rates of the trainable, unmasked model before and after training. Levels
 * on a 0–100 scale: a fuller bar is better, unlike in the BPB charts.
 */
const props = withDefaults(defineProps<{
  show?: boolean
  /** Training has finished: the Chinese rate has fallen */
  trained?: boolean
  emphasizeFrench?: boolean
  /** The Fake-French rate has fallen too, and when that happened */
  frenchLost?: boolean
}>(), { show: true })

const BAR = { width: 64, gap: 48, top: 206, height: 190 }
const base = BAR.top + BAR.height
const level = (rate: number) => rate / 100 * BAR.height
const PROGRESS = { x: 202, width: 688, y: 480 }
const progressX = (percent: number) => PROGRESS.x + percent / 100 * PROGRESS.width

/** The table before training is the one the fixed model keeps */
const { frozen: before, unmasked: after } = lookup

const columns = computed(() => [
  {
    id: 'zh',
    title: '英文 → 中文',
    x: 202,
    color: 'var(--lang-zh)',
    before: before.enToZh,
    after: after.enToZh,
    fallen: props.trained,
    dim: props.emphasizeFrench,
  },
  {
    id: 'fakeFrench',
    title: 'Fake-French 新 ID → 原 token',
    x: 586,
    color: 'var(--lang-fake-fr)',
    before: before.newIdToOriginal,
    after: after.newIdToOriginal,
    fallen: props.frenchLost,
    dim: false,
  },
])

/** The second bar starts as a copy of the first and falls */
const levels = useTween(() => columns.value.map(c => c.fallen ? c.after : c.before), { duration: DURATION.slow, delay: 300 })
const progress = useTween(() => props.trained ? 100 : 0, { duration: DURATION.slow })
const afterX = BAR.width + BAR.gap
</script>

<template>
  <Fade :show="show">
    <text :x="MARGIN" :y="HEADER_Y">
      <tspan class="t-heading">查詞命中率 {{ LOOKUP_METRIC }}</tspan>
      <tspan class="t-label muted">{{ HIGHER_IS_BETTER }}</tspan>
    </text>

    <Fade v-for="(column, i) in columns" :key="column.id" :dim="column.dim">
      <g :transform="`translate(${column.x} 0)`">
        <text class="t-label" :y="BAR.top - 38">{{ column.title }}</text>
        <text class="t-note muted end" x="-12" :y="BAR.top + 5">100</text>
        <text class="t-note muted end" x="-12" :y="base + 5">0</text>

        <rect :y="BAR.top" :width="BAR.width" :height="BAR.height" fill="var(--stage-faint)" />
        <rect :y="base - level(column.before)" :width="BAR.width" :height="level(column.before)" :fill="column.color" opacity="0.45" />
        <text class="t-value middle" :x="BAR.width / 2" :y="base - level(column.before) - 10">{{ formatRate(column.before) }}</text>
        <text class="t-label middle" :x="BAR.width / 2" :y="base + 26">訓練前</text>

        <Fade :show="column.fallen">
          <g :transform="`translate(${afterX} 0)`">
            <rect :y="BAR.top" :width="BAR.width" :height="BAR.height" fill="var(--stage-faint)" />
            <rect :y="base - level(levels[i])" :width="BAR.width" :height="level(levels[i])" :fill="column.color" />
            <Fade :show="column.fallen" :delay="1300">
              <text class="t-value middle" :x="BAR.width / 2" :y="base - level(column.after) - 10">{{ formatRate(column.after) }}</text>
            </Fade>
            <text class="t-label middle" :x="BAR.width / 2" :y="base + 26">訓練後</text>
          </g>
        </Fade>
        <path :d="`M0 ${base}H${BAR.width}`" stroke="var(--google-gray)" stroke-width="1.5" />
      </g>
    </Fade>

    <text class="t-label muted" :x="MARGIN" :y="PROGRESS.y" dominant-baseline="central">訓練進度</text>
    <line :x1="PROGRESS.x" :x2="progressX(100)" :y1="PROGRESS.y" :y2="PROGRESS.y" stroke="var(--stage-line)" stroke-width="4" stroke-linecap="round" />
    <line :x1="PROGRESS.x" :x2="progressX(progress)" :y1="PROGRESS.y" :y2="PROGRESS.y" stroke="var(--google-ink)" stroke-width="4" stroke-linecap="round" />
    <circle :cx="progressX(progress)" :cy="PROGRESS.y" r="7" fill="var(--google-ink)" />
    <text class="t-note muted end" :x="progressX(100)" :y="PROGRESS.y + 28">100%</text>
    <Fade :show="frenchLost">
      <circle :cx="progressX(FRENCH_LOST_AT)" :cy="PROGRESS.y" r="7" fill="var(--lang-fake-fr)" />
      <text class="t-note" :x="progressX(FRENCH_LOST_AT) - 8" :y="PROGRESS.y + 28">{{ FRENCH_LOST_AT }}%　Fake-French {{ formatRate(after.newIdToOriginal) }}</text>
    </Fade>
  </Fade>
</template>
