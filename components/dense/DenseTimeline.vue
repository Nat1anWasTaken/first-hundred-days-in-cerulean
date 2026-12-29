<script setup lang="ts">
import { useSlideContext } from '@slidev/client'
import { computed } from 'vue'
import { JOURNEY } from '../../data/journey'

const { $clicks } = useSlideContext()
/** The November highlight and its callout appear together on the first click */
const revealed = computed(() => $clicks.value >= 1)

/**
 * The semester on one line. Events stand at equal distances and alternate
 * above and below, each side at two heights, so a title has the width of four
 * events. A wider gap sets November and December apart.
 */
const AXIS_Y = 165
const FIRST_X = 50
const STEP = 45
/** Extra space before November */
const GAP = 60
const EDGE = { left: 14, right: 866 }
/** Index in JOURNEY of the first highlighted month */
const FOCUS_MONTH = 2

/** Baseline of the date, and the end of the stem next to the text */
const LEVELS = {
  above: [{ dateY: 100, stem: 123 }, { dateY: 52, stem: 75 }],
  below: [{ dateY: 213, stem: 200 }, { dateY: 259, stem: 246 }],
}

const events = JOURNEY.flatMap((month, m) => month.events.map(event => ({ ...event, focus: m >= FOCUS_MONTH })))
  .map((event, i) => ({
    ...event,
    x: FIRST_X + i * STEP + (event.focus ? GAP : 0),
    ...LEVELS[i % 2 ? 'below' : 'above'][Math.floor(i / 2) % 2],
  }))

/** Months meet halfway between their neighbouring events */
let count = 0
const starts = JOURNEY.map((month) => {
  const start = count ? (events[count - 1].x + events[count].x) / 2 : EDGE.left
  count += month.events.length
  return start
})
const months = JOURNEY.map((month, m) => ({
  label: month.label,
  start: starts[m],
  end: starts[m + 1] ?? EDGE.right,
  focus: m >= FOCUS_MONTH,
}))
const focusX = starts[FOCUS_MONTH]
</script>

<template>
  <svg class="dense-svg" viewBox="0 0 880 340" role="img" aria-label="九月到十二月的時間軸，十一月起是 Seen Through Geometry">
    <rect v-click="1" data-door="geometry" style="--door-color: var(--cerulean)" :x="focusX" y="0" :width="EDGE.right - focusX" height="336" rx="8" fill="var(--google-blue-soft)" opacity="0.5" />

    <g v-for="month in months" :key="month.label">
      <text class="strong" :class="{ muted: !month.focus || !revealed }" :x="month.start + 8" y="19">{{ month.label }}</text>
      <line
        :x1="month.start + 8"
        :x2="month.end - 8"
        y1="28"
        y2="28"
        :stroke="month.focus && revealed ? 'var(--cerulean)' : 'var(--google-border)'"
      />
    </g>

    <line :x1="EDGE.left" :x2="focusX" :y1="AXIS_Y" :y2="AXIS_Y" stroke="var(--google-gray)" stroke-width="2" />
    <line
      :x1="focusX"
      :x2="EDGE.right"
      :y1="AXIS_Y"
      :y2="AXIS_Y"
      :stroke="revealed ? 'var(--cerulean)' : 'var(--google-gray)'"
      :stroke-width="revealed ? 3 : 2"
    />

    <g v-for="event in events" :key="event.date">
      <line :x1="event.x" :x2="event.x" :y1="AXIS_Y" :y2="event.stem" stroke="var(--google-border)" />
      <circle :cx="event.x" :cy="AXIS_Y" r="4" :fill="event.focus && revealed ? 'var(--cerulean)' : 'var(--google-gray)'" />
      <text class="small muted middle" :x="event.x" :y="event.dateY">{{ event.date }}</text>
      <text class="middle" :class="{ muted: !event.focus || !revealed }" :x="event.x" :y="event.dateY + 16">{{ event.title }}</text>
    </g>

    <!-- Runs from November to the end, starting at the node on the axis -->
    <circle v-click="1" :cx="focusX" :cy="AXIS_Y" r="7" fill="white" stroke="var(--cerulean)" stroke-width="3" />
    <g v-click="1" :transform="`translate(${focusX + 8} 286)`">
      <rect :width="EDGE.right - focusX - 16" height="44" rx="6" fill="var(--cerulean)" />
      <text class="callout strong" x="14" y="18">Seen Through Geometry</text>
      <text class="callout-sub" x="14" y="34">A curiosity-driven empirical study of cross-lingual transfer.</text>
    </g>
  </svg>
</template>

<style scoped>
.dense-svg :is(text, line, circle) {
  transition: fill 0.1s ease, stroke 0.1s ease, stroke-width 0.1s ease, opacity 0.1s ease;
}

.dense-svg .callout {
  fill: white;
  font-size: 16px;
}

.dense-svg .callout-sub {
  fill: white;
  font-size: 11px;
}
</style>
