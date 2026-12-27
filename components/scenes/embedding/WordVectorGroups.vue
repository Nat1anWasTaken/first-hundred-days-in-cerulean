<script setup lang="ts">
import { computed } from 'vue'
import { DURATION } from '../../../composables/motion'
import { useTween } from '../../../composables/useTween'
import PinMark from '../../geometry/PinMark.vue'
import Fade from '../../stage/Fade.vue'

/**
 * Word vectors of two languages, learned separately: each group has its own
 * axes. Aligning rotates and moves both into one coordinate system, where they
 * are fixed and an English BERT is trained on top. Illustration.
 */
const props = defineProps<{
  layout: 'apart' | 'aligned' /** Aligned, small in the left half */ | 'aside'
}>()

/** Words with the same meaning in both languages, slightly apart after aligning */
const WORDS = [
  { a: { text: 'book', x: -64, y: -66 }, b: { text: '書', x: -52, y: -72 } },
  { a: { text: 'rain', x: 40, y: -96 }, b: { text: '雨', x: 52, y: -90 } },
  { a: { text: 'house', x: 66, y: -30 }, b: { text: '家', x: 78, y: -38 } },
  { a: { text: 'water', x: -42, y: 18 }, b: { text: '水', x: -30, y: 26 } },
  { a: { text: 'dog', x: -66, y: 80 }, b: { text: '狗', x: -54, y: 72 } },
  { a: { text: 'sister', x: 58, y: 56 }, b: { text: '姐姐', x: 70, y: 62 } },
]
const AXIS = 124
const BERT = { width: 236, height: 72, y: 96 }

const LAYOUTS = {
  apart: { ax: 270, ay: 284, ar: -38, bx: 710, by: 284, br: 24, scale: 1 },
  aligned: { ax: 490, ay: 336, ar: 0, bx: 490, by: 336, br: 0, scale: 1 },
  aside: { ax: 212, ay: 336, ar: 0, bx: 212, by: 336, br: 0, scale: 0.8 },
}
const pose = useTween(() => LAYOUTS[props.layout], { duration: DURATION.slow })
const isAligned = computed(() => props.layout !== 'apart')

/** Turned by hand instead of with `rotate()`, so that the words stay upright */
const groups = computed(() => ([
  { id: 'a', x: pose.value.ax, y: pose.value.ay, turn: pose.value.ar, color: 'var(--lang-en)', name: '英文' },
  { id: 'b', x: pose.value.bx, y: pose.value.by, turn: pose.value.br, color: 'var(--lang-zh)', name: '中文' },
] as const).map((group) => {
  const angle = group.turn * Math.PI / 180
  return {
    ...group,
    words: WORDS.map(({ [group.id]: word }) => ({
      text: word.text,
      x: (word.x * Math.cos(angle) - word.y * Math.sin(angle)) * pose.value.scale,
      y: (word.x * Math.sin(angle) + word.y * Math.cos(angle)) * pose.value.scale,
    })),
  }
}))
const axis = computed(() => AXIS * pose.value.scale)
</script>

<template>
  <g>
    <g v-for="group in groups" :key="group.id" :transform="`translate(${group.x} ${group.y})`">
      <path :d="`M${-axis} 0H${axis}M0 ${-axis}V${axis}`" :transform="`rotate(${group.turn})`" stroke="var(--stage-line)" stroke-width="2" />
      <g v-for="word in group.words" :key="word.text">
        <circle :cx="word.x" :cy="word.y" r="7" :fill="group.color" />
        <Fade :show="layout !== 'aside'">
          <text
            class="t-note"
            :class="{ end: group.id === 'a' }"
            :x="word.x + (group.id === 'a' ? -12 : 12)"
            :y="word.y"
            dominant-baseline="central"
          >{{ word.text }}</text>
        </Fade>
      </g>
      <Fade :show="!isAligned">
        <text class="t-label middle" y="176">{{ group.name }}</text>
      </Fade>
    </g>

    <Fade :show="isAligned" :delay="1200">
      <g :transform="`translate(${pose.ax} 0)`">
        <rect :x="-BERT.width / 2" :y="BERT.y" :width="BERT.width" :height="BERT.height" rx="12" fill="white" stroke="var(--google-gray)" stroke-width="2" />
        <text class="t-heading" :x="-BERT.width / 2 + 18" :y="BERT.y + 32">BERT</text>
        <text class="t-label muted end" :x="BERT.width / 2 - 18" :y="BERT.y + 31">只讀英文</text>
        <rect :x="-BERT.width / 2 + 18" :y="BERT.y + 50" :width="BERT.width - 36" height="7" fill="var(--lang-en)" />
        <path :d="`M0 ${pose.ay - axis - 8}V${BERT.y + BERT.height + 9}m-6 8l6 -8l6 8`" fill="none" stroke="var(--google-gray)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        <PinMark :x="-axis" :y="pose.ay - axis" :size="32" />
        <text class="t-label muted middle" :y="pose.ay + axis + 26">對齊後固定的詞向量</text>
      </g>
    </Fade>
  </g>
</template>
