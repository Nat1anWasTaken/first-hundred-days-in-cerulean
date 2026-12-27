<script setup lang="ts">
import { computed } from 'vue'
import { DURATION } from '../../composables/motion'
import { useTween } from '../../composables/useTween'

/**
 * 「書」 and book as two arrows from one origin. Lengths are in SVG units,
 * angles in degrees above the horizontal.
 */
const props = withDefaults(defineProps<{
  x?: number
  y?: number
  scale?: number
  bookLength?: number
  bookAngle?: number
  shuLength?: number
  shuAngle?: number
  /** Arc between the two arrows */
  showAngle?: boolean
  /** Radius of a guide circle around the origin, 0 to hide */
  circle?: number
  /** Dashed copy of book at this angle */
  ghostAngle?: number
  /** Defaults to the current length of book */
  ghostLength?: number
  showGhost?: boolean
  /** Dashed continuation of 「書」 up to this length, its size during inference; 0 to hide */
  shuEnlarged?: number
  /** Enlarges only the lettering, for thumbnails */
  labelScale?: number
}>(), {
  x: 0,
  y: 0,
  scale: 1,
  bookLength: 150,
  bookAngle: 24,
  shuLength: 130,
  shuAngle: 48,
  showAngle: false,
  circle: 0,
  showGhost: false,
  shuEnlarged: 0,
  labelScale: 1,
})

const v = useTween(() => ({
  x: props.x,
  y: props.y,
  scale: props.scale,
  bookLength: props.bookLength,
  bookAngle: props.bookAngle,
  shuLength: props.shuLength,
  shuAngle: props.shuAngle,
  shuEnd: props.shuEnlarged || props.shuLength,
  labelScale: props.labelScale,
}), { duration: DURATION.move })

const tip = (length: number, angle: number) => {
  const a = angle * Math.PI / 180
  return { x: length * Math.cos(a), y: -length * Math.sin(a) }
}

function arrow(length: number, angle: number) {
  const end = tip(length, angle)
  const shaft = tip(Math.max(length - 10, 0), angle)
  const left = tip(length - 15, angle)
  const a = angle * Math.PI / 180
  const nx = Math.sin(a) * 7
  const ny = Math.cos(a) * 7
  return {
    end,
    shaft,
    head: `M${end.x} ${end.y}L${left.x + nx} ${left.y + ny}L${left.x - nx} ${left.y - ny}Z`,
  }
}

const book = computed(() => arrow(v.value.bookLength, v.value.bookAngle))
const shu = computed(() => arrow(v.value.shuLength, v.value.shuAngle))
const enlarged = computed(() => arrow(v.value.shuEnd, v.value.shuAngle))
/** Beside the middle of the dashed part */
const enlargedLabel = computed(() => tip((v.value.shuLength + v.value.shuEnd) / 2, v.value.shuAngle))
const ghost = computed(() => arrow(props.ghostLength ?? v.value.bookLength, props.ghostAngle ?? props.bookAngle))
const bookLabel = computed(() => tip(v.value.bookLength + 34 * v.value.labelScale, v.value.bookAngle))
const shuLabel = computed(() => tip(v.value.shuEnd + 24 * v.value.labelScale, v.value.shuAngle))

const ANGLE_RADIUS = 52
const angleArc = computed(() => {
  const a = tip(ANGLE_RADIUS, v.value.bookAngle)
  const b = tip(ANGLE_RADIUS, v.value.shuAngle)
  return `M${a.x} ${a.y}A${ANGLE_RADIUS} ${ANGLE_RADIUS} 0 0 0 ${b.x} ${b.y}`
})
</script>

<template>
  <g :transform="`translate(${v.x} ${v.y}) scale(${v.scale})`">
    <circle
      :r="circle || 1"
      fill="none"
      stroke="var(--google-gray)"
      stroke-width="1.5"
      stroke-dasharray="4 6"
      :style="{ opacity: circle ? 1 : 0, transition: 'opacity 500ms ease, r 700ms ease' }"
    />
    <path :d="angleArc" fill="none" stroke="var(--google-ink)" stroke-width="2" :style="{ opacity: showAngle ? 1 : 0, transition: 'opacity 400ms ease' }" />
    <g :style="{ opacity: showGhost ? 0.45 : 0, transition: 'opacity 400ms ease' }">
      <line x1="0" y1="0" :x2="ghost.shaft.x" :y2="ghost.shaft.y" stroke="var(--lang-en)" stroke-width="3" stroke-dasharray="6 7" />
    </g>
    <line x1="0" y1="0" :x2="book.shaft.x" :y2="book.shaft.y" stroke="var(--lang-en)" stroke-width="5" stroke-linecap="round" />
    <path :d="book.head" fill="var(--lang-en)" stroke="var(--lang-en)" stroke-width="2" stroke-linejoin="round" />
    <g :style="{ opacity: shuEnlarged ? 1 : 0, transition: 'opacity 400ms ease' }">
      <g opacity="0.5">
        <line :x1="shu.end.x" :y1="shu.end.y" :x2="enlarged.shaft.x" :y2="enlarged.shaft.y" stroke="var(--lang-zh)" stroke-width="3" stroke-dasharray="6 7" />
        <path :d="enlarged.head" fill="var(--lang-zh)" />
      </g>
      <text class="end" :x="enlargedLabel.x - 14" :y="enlargedLabel.y - 8" :style="{ fontSize: `${12 * v.labelScale}px` }">推論時放大</text>
    </g>
    <line x1="0" y1="0" :x2="shu.shaft.x" :y2="shu.shaft.y" stroke="var(--lang-zh)" stroke-width="5" stroke-linecap="round" />
    <path :d="shu.head" fill="var(--lang-zh)" stroke="var(--lang-zh)" stroke-width="2" stroke-linejoin="round" />
    <circle r="5" fill="var(--google-ink)" />
    <text class="middle" :x="bookLabel.x" :y="bookLabel.y" dominant-baseline="central" :style="{ fontSize: `${26 * v.labelScale}px`, fontWeight: 500 }">book</text>
    <text class="middle" :x="shuLabel.x" :y="shuLabel.y" dominant-baseline="central" :style="{ fontSize: `${32 * v.labelScale}px`, fontWeight: 500 }">書</text>
  </g>
</template>
