<script setup lang="ts">
import { arrowPath } from './arrow'

/**
 * Meaning as vectors: king → queen and man → woman are the same step. Drawn
 * around (0, 0); positions are an illustration.
 */
defineProps<{
  /** The two parallel differences */
  showDifference: boolean
  /** The Chinese words next to the English ones */
  showChinese: boolean
}>()

interface Point { x: number, y: number }

const ORIGIN = { x: -290, y: 185 }
const AXIS = { x: 560, y: 350 }
const RADIUS = 9
/** From an English word to its Chinese translation */
const TO_CHINESE = { x: 24, y: -27 }

const MAN = { x: -140, y: 45 }
const KING = { x: -120, y: -125 }
const FEMALE = { x: 200, y: 40 }
const add = (a: Point, b: Point) => ({ x: a.x + b.x, y: a.y + b.y })

const words = [
  { en: 'man', zh: '男人', ...MAN, label: { x: -20, y: -26, anchor: 'middle' } },
  { en: 'king', zh: '國王', ...KING, label: { x: -18, y: 0, anchor: 'end' } },
  { en: 'woman', zh: '女人', ...add(MAN, FEMALE), label: { x: 18, y: 8, anchor: 'start' } },
  { en: 'queen', zh: '女王', ...add(KING, FEMALE), label: { x: 18, y: 8, anchor: 'start' } },
]

/** Arrow that stops short of the points at its ends */
function between(from: Point, to: Point, startGap: number, endGap: number, head: number) {
  const length = Math.hypot(to.x - from.x, to.y - from.y)
  const at = (distance: number) => ({
    x: from.x + (to.x - from.x) * distance / length,
    y: from.y + (to.y - from.y) * distance / length,
  })
  const start = at(startGap)
  const end = at(length - endGap)
  return arrowPath(start.x, start.y, end.x, end.y, head)
}

const differences = [MAN, KING].map(from => between(from, add(from, FEMALE), RADIUS + 5, RADIUS + 5, 13))
</script>

<template>
  <g>
    <path
      :d="`M${ORIGIN.x} ${ORIGIN.y - AXIS.y}V${ORIGIN.y}H${ORIGIN.x + AXIS.x}`"
      fill="none" stroke="var(--stage-line)" stroke-width="2"
    />
    <g :opacity="showDifference ? 0.35 : 1">
      <path
        v-for="word in words" :key="word.en" :d="between(ORIGIN, word, 0, RADIUS + 4, 10)"
        fill="none" stroke="var(--google-gray)" stroke-width="2"
      />
    </g>
    <g v-if="showDifference">
      <path v-for="d in differences" :key="d" :d="d" fill="none" stroke="var(--google-ink)" stroke-width="3.5" />
    </g>

    <g v-for="word in words" :key="word.en">
      <circle :cx="word.x" :cy="word.y" :r="RADIUS" fill="var(--lang-en)" />
      <text
        class="t-heading" :x="word.x + word.label.x" :y="word.y + word.label.y"
        :text-anchor="word.label.anchor" dominant-baseline="central"
      >{{ word.en }}</text>
    </g>
    <g v-if="showChinese">
      <g v-for="word in words" :key="word.zh">
        <circle :cx="word.x + TO_CHINESE.x" :cy="word.y + TO_CHINESE.y" :r="RADIUS" fill="var(--lang-zh)" />
        <text
          class="t-heading" :x="word.x + TO_CHINESE.x + 17" :y="word.y + TO_CHINESE.y"
          dominant-baseline="central"
        >{{ word.zh }}</text>
      </g>
    </g>
  </g>
</template>
