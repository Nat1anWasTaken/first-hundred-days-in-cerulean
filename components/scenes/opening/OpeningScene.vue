<script setup lang="ts">
import type { MonthRegion } from '../shared/timeAxis'
import type { SceneRange } from '../../../composables/useScene'
import { computed } from 'vue'
import { DURATION } from '../../../composables/motion'
import { useScene } from '../../../composables/useScene'
import { JOURNEY } from '../../../data/journey'
import { resolveAssetUrl } from '../../../theme/layoutHelper'
import Fade from '../../stage/Fade.vue'
import SceneStage from '../../stage/SceneStage.vue'
import TimeAxis from '../shared/TimeAxis.vue'
import { AXIS } from '../shared/timeAxis'

/**
 * Avatar and name; the avatar then becomes the start of the time line. The
 * semester fills up, and in the end only the names of the three labs stay lit.
 */
const STEPS = ['who', 'september', 'october', 'november', 'labs'] as const

const props = defineProps<SceneRange>()
const scene = useScene(STEPS, props)

const PORTRAIT = { x: 364, y: AXIS.y, radius: 100 }
const NAME = { x: 508, y: AXIS.y + 22 }

/** Step in which each month appears; December comes with November */
const MONTH_STEPS = ['september', 'october', 'november', 'november'] as const

const FIRST_X = 72
const SPACING = 47
/** Length of the leaders. Outermost first, so a leader never runs through an earlier title. */
const ABOVE = [186, 130, 74]
const BELOW = [196, 140, 84]
/** Between two entries of the same month */
const STAGGER = 140

const entries = JOURNEY.flatMap((month, m) => month.events.map((event, order) => ({ ...event, step: MONTH_STEPS[m], order: order + (m === 3 ? JOURNEY[2].events.length : 0) })))
  .map((entry, i) => {
    const isAbove = i % 2 === 0
    const tier = Math.floor(i / 2) % 3
    // Both texts stand right of the leader, at its outer end
    const titleY = isAbove ? AXIS.y - ABOVE[tier] + 30 : AXIS.y + BELOW[tier]
    return { ...entry, x: FIRST_X + i * SPACING, titleY, end: isAbove ? AXIS.y - ABOVE[tier] : titleY + 4, delay: 350 + entry.order * STAGGER }
  })

/** Months end halfway between two entries */
const borders = JOURNEY.map((_, m) => {
  const before = JOURNEY.slice(0, m).reduce((sum, month) => sum + month.events.length, 0)
  return m === 0 ? 0 : (FIRST_X + (before - 0.5) * SPACING - AXIS.x) / AXIS.width
})
const months = computed<MonthRegion[]>(() => JOURNEY.map(({ label }, m) => ({
  label,
  from: borders[m],
  to: borders[m + 1] ?? 1,
  show: scene.since(MONTH_STEPS[m]),
})))
/** The line reaches as far as the months told */
const extent = scene.keyframes({ who: 0, september: borders[1], october: borders[2], november: 1 })

const isDimmed = (entry: { lab?: boolean }) => scene.since('labs') && !entry.lab

const portrait = scene.tween({
  who: PORTRAIT,
  september: { x: AXIS.x, y: AXIS.y, radius: 0 },
}, { duration: DURATION.move })
const portraitStyle = computed(() => {
  const { x, y, radius } = portrait.value
  return {
    left: `${x - radius}px`,
    top: `${y - radius}px`,
    width: `${radius * 2}px`,
    height: `${radius * 2}px`,
  }
})
</script>

<template>
  <SceneStage>
    <Fade :show="scene.at('who')" :duration="300">
      <text class="t-display" :x="NAME.x" :y="NAME.y">Nathan</text>
    </Fade>

    <!-- Leaders lie below everything: a text they pass covers them with its outline -->
    <Fade v-for="entry in entries" :key="entry.date" :show="scene.since(entry.step)" :delay="scene.at(entry.step) ? entry.delay : 0">
      <Fade :dim="isDimmed(entry)" :dim-to="0.25">
        <line :x1="entry.x" :x2="entry.x" :y1="AXIS.y" :y2="entry.end" stroke="var(--google-gray)" />
      </Fade>
    </Fade>

    <TimeAxis :months="months" :show="scene.since('september')" :extent="extent" />

    <Fade v-for="entry in entries" :key="entry.date" :show="scene.since(entry.step)" :delay="scene.at(entry.step) ? entry.delay : 0">
      <Fade :dim="isDimmed(entry)" :dim-to="0.25">
        <circle :cx="entry.x" :cy="AXIS.y" r="5" fill="var(--google-ink)" />
        <text class="t-note muted" :x="entry.x + 8" :y="entry.titleY - 20">{{ entry.date }}</text>
        <text class="t-label title" :class="{ lab: scene.since('labs') && entry.lab }" :x="entry.x + 8" :y="entry.titleY">{{ entry.title }}</text>
      </Fade>
    </Fade>

    <template #html>
      <img class="portrait" :src="resolveAssetUrl('/images/nathan.jpg')" alt="Nathan" :style="portraitStyle">
    </template>
  </SceneStage>
</template>

<style scoped>
.portrait {
  position: absolute;
  max-width: none;
  margin: 0;
  border: 0;
  border-radius: 50%;
  object-fit: cover;
}

.stage-root svg .lab {
  fill: var(--google-blue-dark);
  font-weight: 700;
}

.stage-root svg text:not(.t-display) {
  paint-order: stroke;
  stroke: white;
  stroke-width: 6px;
  stroke-linejoin: round;
}

.title {
  transition: fill var(--motion-fade) ease;
}
</style>
