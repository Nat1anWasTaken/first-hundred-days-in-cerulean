<script setup lang="ts">
import { computed } from 'vue'
import { useTween } from '../../composables/useTween'
import { createRandom } from './random'

/**
 * The Chinese vectors and the vectors of the training languages as two groups
 * of points, in stage coordinates. `shift` moves the whole Chinese group until
 * both centres coincide. Illustration only, not measured positions.
 */
const props = withDefaults(defineProps<{
  /** 0 = original position, 1 = centres coincide */
  shift?: number
  /** 1 = point size and centre follow token frequency, 0 = every token counts the same */
  frequency?: number
  showTraining?: boolean
  showCenters?: boolean
  /** Parallel arrows from the old to the new position */
  showArrows?: boolean
  /** Swap which point 「書」 and 「雨」 label */
  swapped?: boolean
  /** Line between 「書」 and 「雨」 */
  showDistance?: boolean
  /** Line between 「書」 and book */
  showBookLink?: boolean
  /** Moves the whole picture, e.g. to keep the result centred */
  panX?: number
  panY?: number
  /** Enlarges only the lettering, for thumbnails */
  labelScale?: number
}>(), {
  panX: 0,
  panY: 0,
  labelScale: 1,
  shift: 0,
  frequency: 1,
  showTraining: true,
  showCenters: true,
  showArrows: false,
  swapped: false,
  showDistance: false,
  showBookLink: false,
})

const CHINESE_CENTER = { x: 270, y: 350 }
const TRAINING_CENTER = { x: 650, y: 235 }
/** Points that carry a label */
const BOOK = { x: TRAINING_CENTER.x - 58, y: TRAINING_CENTER.y - 104 }
const LABELLED = [
  { x: CHINESE_CENTER.x + 38, y: CHINESE_CENTER.y - 74, weight: 0.55 },
  { x: CHINESE_CENTER.x + 92, y: CHINESE_CENTER.y + 18, weight: 0.4 },
]

const random = createRandom(7)
const cloud = (center: { x: number, y: number }, count: number, spreadX: number, spreadY: number) =>
  Array.from({ length: count }, () => ({
    x: center.x + random.normal() * spreadX,
    y: center.y + random.normal() * spreadY,
    // Few tokens are frequent, most are rare
    weight: random.next() ** 4,
  }))

const chinese = [...LABELLED, ...cloud(CHINESE_CENTER, 58, 62, 46)]
const training = cloud(TRAINING_CENTER, 90, 88, 58)

function centerOf(points: { x: number, y: number, weight: number }[], frequency: number) {
  const weights = points.map(p => frequency * p.weight + (1 - frequency) * 0.2)
  const total = weights.reduce((a, b) => a + b, 0)
  return {
    x: points.reduce((sum, p, i) => sum + p.x * weights[i], 0) / total,
    y: points.reduce((sum, p, i) => sum + p.y * weights[i], 0) / total,
  }
}

/** Slower than other moves: the whole cloud travels */
const MOVE = { duration: 1400 }
const pan = useTween(() => [props.panX, props.panY], MOVE)
const labelScale = useTween(() => props.labelScale, MOVE)
const frequency = useTween(() => props.frequency, { duration: 800 })
const shift = useTween(() => props.shift, MOVE)

const chineseCenter = computed(() => centerOf(chinese, frequency.value))
const trainingCenter = computed(() => centerOf(training, frequency.value))
const offset = computed(() => ({
  x: (trainingCenter.value.x - chineseCenter.value.x) * shift.value,
  y: (trainingCenter.value.y - chineseCenter.value.y) * shift.value,
}))

const radius = (weight: number) => 3 + frequency.value * weight * 9 + (1 - frequency.value) * 1.6

const labelSwap = useTween(() => props.swapped ? 1 : 0)
const shuAt = computed(() => mix(LABELLED[0], LABELLED[1], labelSwap.value))
const rainAt = computed(() => mix(LABELLED[1], LABELLED[0], labelSwap.value))
function mix(a: { x: number, y: number }, b: { x: number, y: number }, t: number) {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
}

const fade = (on: boolean) => ({ opacity: on ? 1 : 0, transition: 'opacity 500ms ease' })
const ARROWS = [0, 1, 6, 13, 22, 37]
</script>

<template>
  <g :transform="`translate(${pan[0]} ${pan[1]})`">
    <g :style="fade(showTraining)">
      <circle v-for="(p, i) in training" :key="i" :cx="p.x" :cy="p.y" :r="radius(p.weight)" fill="var(--google-gray)" opacity="0.45" />
      <circle :cx="BOOK.x" :cy="BOOK.y" r="7" fill="var(--lang-en)" />
      <text class="end" :x="BOOK.x - 13" :y="BOOK.y" dominant-baseline="central" :style="{ fontSize: `${24 * labelScale}px`, fontWeight: 500 }">book</text>
    </g>

    <g :style="fade(showArrows)">
      <line
        v-for="i in ARROWS"
        :key="i"
        :x1="chinese[i].x"
        :y1="chinese[i].y"
        :x2="chinese[i].x + offset.x"
        :y2="chinese[i].y + offset.y"
        stroke="var(--lang-zh)"
        stroke-width="1.6"
        stroke-dasharray="3 6"
        opacity="0.7"
      />
    </g>

    <line
      :x1="LABELLED[0].x + offset.x"
      :y1="LABELLED[0].y + offset.y"
      :x2="BOOK.x"
      :y2="BOOK.y"
      stroke="var(--google-ink)"
      stroke-width="1.6"
      stroke-dasharray="5 5"
      :style="fade(showBookLink)"
    />

    <g :transform="`translate(${offset.x} ${offset.y})`">
      <circle v-for="(p, i) in chinese" :key="i" :cx="p.x" :cy="p.y" :r="i < 2 ? Math.max(radius(p.weight), 7) : radius(p.weight)" fill="var(--lang-zh)" :opacity="i < 2 ? 1 : 0.45" />
      <line :x1="LABELLED[0].x" :y1="LABELLED[0].y" :x2="LABELLED[1].x" :y2="LABELLED[1].y" stroke="var(--lang-zh-dark)" stroke-width="2.5" :style="fade(showDistance)" />
      <g :style="{ fontSize: `${30 * labelScale}px`, fontWeight: 500 }">
        <text :x="shuAt.x + 13" :y="shuAt.y - 12 * labelScale" dominant-baseline="central">書</text>
        <text :x="rainAt.x + 13" :y="rainAt.y + 12 * (labelScale - 2)" dominant-baseline="central">雨</text>
      </g>
    </g>

    <g :style="fade(showCenters)" stroke-width="3.5" stroke-linecap="round">
      <path v-if="showTraining" :transform="`translate(${trainingCenter.x} ${trainingCenter.y})`" d="M-13 0H13M0 -13V13" stroke="var(--google-ink)" />
      <path :transform="`translate(${chineseCenter.x + offset.x} ${chineseCenter.y + offset.y}) rotate(45)`" d="M-12 0H12M0 -12V12" stroke="var(--lang-zh-dark)" />
    </g>
  </g>
</template>
