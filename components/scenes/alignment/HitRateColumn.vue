<script setup lang="ts">
import type { PairingModel } from '../shared/PairingChart.vue'
import { useTween } from '../../../composables/useTween'
import { lookup } from '../../../data/geometry'
import Fade from '../../stage/Fade.vue'
import { formatRate, HEADER_Y, HIGHER_IS_BETTER, ROW_ORDER, ROW_X, rowY } from './layout'

/** English → Chinese hit rate next to the model names. A row without a number stays empty. */
const props = withDefaults(defineProps<{
  models: PairingModel[]
  revealed: PairingModel[]
  dimmed?: PairingModel[]
  show?: boolean
}>(), { dimmed: () => [], show: true })

const BAR = { x: 420, width: 420, height: 16 }

const rates = ROW_ORDER.map(id => lookup[id as keyof typeof lookup].enToZh)
const lengths = useTween(() => ROW_ORDER.map((id, i) => props.revealed.includes(id) ? rates[i] / 100 * BAR.width : 0))
</script>

<template>
  <Fade :show="show" :delay="250">
    <text :x="ROW_X" :y="HEADER_Y">
      <tspan class="t-heading">英查中命中率</tspan>
      <tspan class="t-label muted">{{ HIGHER_IS_BETTER }}</tspan>
    </text>
    <Fade v-for="(id, i) in ROW_ORDER" :key="id" :show="models.includes(id)" :dim="dimmed.includes(id)">
      <g :transform="`translate(0 ${rowY(i)})`">
        <rect :x="BAR.x" :y="-BAR.height / 2" :width="BAR.width" :height="BAR.height" fill="var(--stage-faint)" />
        <rect :x="BAR.x" :y="-BAR.height / 2" :width="lengths[i]" :height="BAR.height" fill="var(--lang-zh)" />
        <Fade :show="revealed.includes(id)">
          <text class="t-value end" :x="BAR.x - 18" dominant-baseline="central">{{ formatRate(rates[i]) }}</text>
        </Fade>
      </g>
    </Fade>
    <text class="t-note muted" :x="BAR.x" :y="rowY(models.length - 1) + 42">0</text>
    <text class="t-note muted end" :x="BAR.x + BAR.width" :y="rowY(models.length - 1) + 42">100</text>
  </Fade>
</template>
