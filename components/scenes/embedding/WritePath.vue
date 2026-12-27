<script setup lang="ts">
import { FIGURE, ROW, rowCenter } from '../../geometry/modelFigure'
import Fade from '../../stage/Fade.vue'

/**
 * Goes into the slot of `ModelFigure`: continues the way out of the Transformer
 * down to the row 「書」 and on to its score, so both ends meet in one row.
 */
defineProps<{ show: boolean }>()

const { table, writeX, scoreX } = FIGURE
const y = rowCenter(ROW.shu)
</script>

<template>
  <Fade :show="show" :delay="350">
    <path
      :d="`M${writeX} ${table.y - 10}V${y}M${table.x + table.width + 8} ${y}H${scoreX - 5}`"
      fill="none" stroke="var(--google-ink)" stroke-width="3" stroke-linecap="round"
    />
    <circle :cx="writeX" :cy="y" r="5" fill="var(--google-ink)" />
  </Fade>
</template>
