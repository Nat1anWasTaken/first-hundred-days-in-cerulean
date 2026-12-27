<script setup lang="ts">
import { trainedScaleRatio } from '../../../data/geometry'
import Fade from '../../stage/Fade.vue'
import { MARGIN } from '../../stage/layout'
import VectorArrow from './VectorArrow.vue'

/**
 * Overall scale (RMS length) of the trained and the untouched vectors. The rulers
 * are to scale; the arrows around them are drawn so that their RMS matches.
 */
defineProps<{ show?: boolean }>()

const ORIGIN_X = 250
/** Ruler length of the Chinese vectors */
const UNIT = 100

/** Relative length and direction of the arrows in one group */
const FAN = [
  { length: 0.92, angle: 11 },
  { length: 1.06, angle: 7.5 },
  { length: 0.88, angle: 4.5 },
  { length: 1.1, angle: 1.5 },
  { length: 0.96, angle: -1.5 },
  { length: 1.08, angle: -4.5 },
  { length: 0.9, angle: -7.5 },
  { length: 1.03, angle: -11 },
]
const rms = Math.sqrt(FAN.reduce((sum, { length }) => sum + length ** 2, 0) / FAN.length)
const TRAINED_COLORS = ['var(--lang-en)', 'var(--lang-es)', 'var(--lang-de)', 'var(--lang-ru)']

const GROUPS = [
  { name: '英、西、德、俄', y: 210, ruler: 350, length: UNIT * trainedScaleRatio, spread: 1, colors: TRAINED_COLORS },
  { name: '中文', y: 432, ruler: 484, length: UNIT, spread: 2.4, colors: ['var(--lang-zh)'] },
]
</script>

<template>
  <Fade :show="show">
    <text class="t-heading" :x="MARGIN" y="62">訓練結束時，整組向量的尺度（RMS）</text>
    <g v-for="group in GROUPS" :key="group.name">
      <text class="t-body" :x="MARGIN" :y="group.y" dominant-baseline="central">{{ group.name }}</text>
      <VectorArrow
        v-for="(arrow, i) in FAN"
        :key="i"
        :x="ORIGIN_X"
        :y="group.y"
        :length="show ? arrow.length / rms * group.length : UNIT / 2"
        :angle="arrow.angle * group.spread"
        :color="group.colors[i % group.colors.length]"
        :thickness="3"
      />
      <path :d="`M${ORIGIN_X} ${group.ruler - 6}v12m0 -6h${group.length}m0 -6v12`" fill="none" stroke="var(--google-ink)" stroke-width="2" />
    </g>
    <text class="t-title" :x="ORIGIN_X + GROUPS[0].length + 16" :y="GROUPS[0].ruler" dominant-baseline="central">{{ trainedScaleRatio }} 倍</text>
  </Fade>
</template>
