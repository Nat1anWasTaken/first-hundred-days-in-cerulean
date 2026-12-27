<script setup lang="ts">
import { computed } from 'vue'
import { DURATION } from '../../composables/motion'
import { useTween } from '../../composables/useTween'
import { POINT_A, POINT_B, POINT_MEAN } from './pairing'

/**
 * 「書、雨、書」 and the vectors they point to. The two points never move; only
 * the lines are re-attached. Local size 300 × 170, origin at the centre.
 */
export type Pairing = 'original' | 'shuffle' | 'mean'
export interface PairingPoint { x: number, y: number, color: string }

const props = withDefaults(defineProps<{
  x?: number
  y?: number
  scale?: number
  pairing?: Pairing
  characters?: string[]
  /** How many of the characters are already shown with their line */
  reveal?: number
  /** Overlay a different random batch of vectors (hollow points) */
  ghosts?: boolean
  /** Show the points at all */
  points?: boolean
  /** The two vectors of a different embedding: position and colour */
  pointA?: PairingPoint
  pointB?: PairingPoint
  /** Colour both 「書」 like the vector they share */
  litRepeat?: boolean
  characterColor?: string
}>(), {
  x: 0,
  y: 0,
  scale: 1,
  pairing: 'original',
  characters: () => ['書', '雨', '書'],
  reveal: 3,
  ghosts: false,
  points: true,
  pointA: () => ({ ...POINT_A, color: 'var(--vector-a)' }),
  pointB: () => ({ ...POINT_B, color: 'var(--vector-b)' }),
  litRepeat: false,
  characterColor: 'var(--google-ink)',
})

const CHARACTER_X = [-110, 0, 110]
const CHARACTER_Y = -52
const LINE_TOP = -22

const isMean = computed(() => props.pairing === 'mean')

/** Vector each character points to; first and last are the same token */
const targets = computed(() => {
  const [book, rain] = {
    original: [props.pointA, props.pointB],
    shuffle: [props.pointB, props.pointA],
    mean: [POINT_MEAN, POINT_MEAN],
  }[props.pairing]
  return [book, rain, book]
})
const lineEnds = useTween(() => targets.value.flatMap(p => [p.x, p.y]))

const placement = useTween(() => [props.x, props.y, props.scale], { duration: DURATION.move })

const lineColor = (i: number) => {
  if (isMean.value)
    return 'var(--google-muted)'
  const isBook = i !== 1
  return isBook === (props.pairing === 'original') ? props.pointA.color : props.pointB.color
}
</script>

<template>
  <g :transform="`translate(${placement[0]} ${placement[1]}) scale(${placement[2]})`">
    <g v-for="(character, i) in characters" :key="i" :style="{ opacity: i < reveal ? 1 : 0, transition: 'opacity 400ms ease' }">
      <line
        :x1="CHARACTER_X[i]"
        :y1="LINE_TOP"
        :x2="lineEnds[i * 2]"
        :y2="lineEnds[i * 2 + 1]"
        stroke-width="3"
        stroke-linecap="round"
        :style="{ stroke: lineColor(i), opacity: points ? 1 : 0, transition: 'stroke 500ms ease, opacity 400ms ease' }"
      />
      <text class="middle" :x="CHARACTER_X[i]" :y="CHARACTER_Y" dominant-baseline="central" font-size="50" font-weight="500" :style="{ fill: litRepeat && i !== 1 ? lineColor(i) : characterColor, transition: 'fill 400ms ease' }">{{ character }}</text>
    </g>
    <g :style="{ opacity: points ? 1 : 0, transition: 'opacity 400ms ease' }">
      <g :style="{ opacity: isMean ? 0.22 : 1, transition: 'opacity 500ms ease' }">
        <circle :cx="pointA.x" :cy="pointA.y" r="10" :fill="pointA.color" />
        <circle :cx="pointB.x" :cy="pointB.y" r="10" :fill="pointB.color" :style="{ opacity: reveal > 1 ? 1 : 0, transition: 'opacity 400ms ease' }" />
      </g>
      <circle :cx="POINT_MEAN.x" :cy="POINT_MEAN.y" r="10" fill="var(--google-muted)" :style="{ opacity: isMean ? 1 : 0, transition: 'opacity 500ms ease' }" />
    </g>
    <g :style="{ opacity: ghosts ? 1 : 0, transition: 'opacity 500ms ease' }" fill="white" stroke="var(--google-gray)" stroke-width="2.5">
      <circle cx="-104" cy="30" r="9" />
      <circle cx="112" cy="76" r="9" />
      <path d="M-95 34.500L103 73" stroke-dasharray="5 6" fill="none" stroke-width="1.8" />
    </g>
  </g>
</template>
