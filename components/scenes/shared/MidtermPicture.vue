<script setup lang="ts">
import { computed } from 'vue'
import { DURATION } from '../../../composables/motion'
import { useTween } from '../../../composables/useTween'
import { MIDTERM } from '../../../data/labs'
import Fade from '../../stage/Fade.vue'
import { MARGIN } from '../../stage/layout'
import { HEADER_Y } from './octoberLayout'

/**
 * The midterm page: the techniques used, or (`result`) the reproduced record.
 * The recap starts from the same picture.
 */
const props = defineProps<{ result?: boolean }>()

const RULES_Y = 118
const ROWS = { firstY: 206, gap: 54, prX: 842 }
const REPRODUCED = { y: 176, prX: 114, metricY: 262, stepsY: 362, runsY: 416 }

const rowY = (row: number) => ROWS.firstY + row * ROWS.gap
const lastRow = MIDTERM.techniques.length - 1

/** The number of the last pull request becomes the heading of the result */
const travellingPr = useTween(() => props.result
  ? { x: REPRODUCED.prX, y: REPRODUCED.y, size: 22 }
  : { x: ROWS.prX, y: rowY(lastRow), size: 19 }, { duration: DURATION.move, delay: 150 })

const otherRows = computed(() => MIDTERM.techniques.slice(0, lastRow))
</script>

<template>
  <text class="t-title" :x="MARGIN" :y="HEADER_Y">{{ MIDTERM.title }}</text>

  <Fade :show="!result" :duration="300">
    <text class="t-label muted rules" :x="MARGIN" :y="RULES_Y">{{ MIDTERM.rules }}</text>
    <g v-for="(technique, row) in MIDTERM.techniques" :key="technique.pr" :class="{ emphasis: technique.emphasis }">
      <text class="t-body" :x="MARGIN" :y="rowY(row)">{{ technique.name }}</text>
    </g>
    <g v-for="(technique, row) in otherRows" :key="technique.pr" :class="{ emphasis: technique.emphasis }">
      <text class="t-body pr" :x="ROWS.prX" :y="rowY(row)">{{ technique.pr }}</text>
    </g>
  </Fade>
  <text
    class="pr"
    :class="{ heading: result }"
    :x="travellingPr.x"
    :y="travellingPr.y"
    :style="{ fontSize: `${travellingPr.size}px` }"
  >{{ MIDTERM.reproduced.pr }}</text>

  <Fade :show="result" :delay="800">
    <text class="t-heading" :x="MARGIN" :y="REPRODUCED.y">重現</text>
  </Fade>
  <Fade :show="result" :delay="1000">
    <text class="t-label muted" :x="MARGIN" :y="REPRODUCED.metricY">{{ MIDTERM.reproduced.metric }}</text>
    <text class="steps" :x="MARGIN - 4" :y="REPRODUCED.stepsY">{{ MIDTERM.reproduced.steps }}</text>
    <text class="t-heading runs" :x="MARGIN" :y="REPRODUCED.runsY">{{ MIDTERM.reproduced.runs }}</text>
  </Fade>
</template>

<style scoped>
.rules {
  font-weight: 400;
}

.pr {
  font-variant-numeric: tabular-nums;
}

.pr.heading {
  font-weight: 600;
}

.stage-root svg .emphasis text {
  fill: var(--google-blue-dark);
  font-weight: 600;
}

.steps {
  font-size: 92px;
  font-weight: 700;
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
}

.runs {
  font-weight: 500;
}
</style>
