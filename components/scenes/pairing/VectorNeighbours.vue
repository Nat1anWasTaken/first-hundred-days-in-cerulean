<script setup lang="ts">
import { computed } from 'vue'
import { useTween } from '../../../composables/useTween'
import { FILM_PICTURES } from '../../geometry/filmstrip'
import { POINT_A, POINT_B } from '../../geometry/pairing'
import PairingDiagram from '../../geometry/PairingDiagram.vue'
import Fade from '../../stage/Fade.vue'

/**
 * What lies around the vector of 「書」: book and other Chinese characters.
 * After the swap all distances start from the other vector; the original
 * pairing stays underneath. Positions are illustrative.
 */
const props = defineProps<{ show: boolean, swapped: boolean }>()

const { x, y, scale } = FILM_PICTURES.pairing
/** Local coordinates of PairingDiagram */
const BOOK = { x: -100, y: 86 }
const CHINESE = [{ x: -122, y: 34 }, { x: -8, y: 90 }, { x: 122, y: 80 }]
const neighbours = [BOOK, ...CHINESE]

const shu = computed(() => props.swapped ? POINT_B : POINT_A)
const start = useTween(() => ({ ...shu.value }))
</script>

<template>
  <Fade :show="show">
    <Fade dim :dim-to="0.25">
      <PairingDiagram v-bind="FILM_PICTURES.pairing" pairing="original" />
    </Fade>
    <g :transform="`translate(${x} ${y}) scale(${scale})`" stroke-linecap="round">
      <g v-for="(to, i) in neighbours" :key="i" :stroke="i ? 'var(--lang-zh)' : 'var(--lang-en)'">
        <line :x1="POINT_A.x" :y1="POINT_A.y" :x2="to.x" :y2="to.y" stroke-width="0.8" stroke-dasharray="2 3" opacity="0.5" />
        <line :x1="start.x" :y1="start.y" :x2="to.x" :y2="to.y" stroke-width="1.2" />
      </g>
      <circle v-for="(point, i) in CHINESE" :key="i" :cx="point.x" :cy="point.y" r="5" fill="#8ab4f8" />
      <circle :cx="BOOK.x" :cy="BOOK.y" r="5" fill="var(--lang-en)" />
    </g>
    <text class="t-heading end" :x="x + BOOK.x * scale - 20" :y="y + BOOK.y * scale" dominant-baseline="central">book</text>
    <text class="t-label muted" :x="x + CHINESE[2].x * scale + 20" :y="y + CHINESE[2].y * scale" dominant-baseline="central">其他中文字</text>
  </Fade>
</template>
