<script setup lang="ts">
import type { Highlight, TechniqueColumn } from '../../../data/labs'
import Fade from '../../stage/Fade.vue'
import { COLUMN_X, GRID } from '../shared/octoberLayout'

/** Everything a lab tried, in three columns. `focus` leaves only the highlights lit. */
const props = withDefaults(defineProps<{
  columns: TechniqueColumn[]
  highlights: Highlight[]
  show?: boolean
  focus?: boolean
  /** Wait before the lists appear */
  delay?: number
}>(), { show: true, delay: 0 })

/** The second note follows a moment after the first */
const NOTE_DELAYS = [400, 1000]

const isHighlight = (technique: string) => props.highlights.some(h => h.technique === technique)
const columnOf = (technique: string) => props.columns.findIndex(c => c.techniques.includes(technique))
</script>

<template>
  <Fade :show="show" :delay="delay">
    <g v-for="(column, i) in columns" :key="column.name">
      <Fade :dim="focus" :duration="300">
        <text class="t-label muted" :x="COLUMN_X[i]" :y="GRID.nameY">{{ column.name }}</text>
      </Fade>
      <Fade
        v-for="(technique, row) in column.techniques"
        :key="technique"
        :dim="focus && !isHighlight(technique)"
        :duration="300"
      >
        <text
          class="t-body technique"
          :class="{ accent: focus && isHighlight(technique) }"
          :x="COLUMN_X[i]"
          :y="GRID.firstRowY + row * GRID.rowGap"
        >{{ technique }}</text>
      </Fade>
    </g>
    <Fade v-for="(highlight, i) in highlights" :key="highlight.technique" :show="focus" :delay="NOTE_DELAYS[i]">
      <text class="t-label" :x="COLUMN_X[columnOf(highlight.technique)]" :y="GRID.noteY">{{ highlight.note }}</text>
    </Fade>
  </Fade>
</template>

<style scoped>
.technique {
  transition: fill 300ms ease;
}

.stage-root svg .accent {
  fill: var(--google-blue-dark);
}
</style>
