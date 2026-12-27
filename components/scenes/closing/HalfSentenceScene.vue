<script setup lang="ts">
import { computed } from 'vue'
import { DURATION } from '../../../composables/motion'
import { useScene } from '../../../composables/useScene'
import { SCORED } from '../../../data/prompts'
import { CELL, CELL_TOP, cellX, FILM_PICTURES } from '../../geometry/filmstrip'
import Filmstrip from '../../geometry/Filmstrip.vue'
import Fade from '../../stage/Fade.vue'
import { CENTER, STAGE } from '../../stage/layout'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import ContinuationChart from './ContinuationChart.vue'
import ContinuationLines from './ContinuationLines.vue'
import MethodNote from './MethodNote.vue'

/** From 「書」 in the first film picture to half a sentence the model continues itself */
const STEPS = [
  'filmstrip', // prelude: end of part ④
  'sentence',
  'known-half',
  'score-borrow',
  'given-borrow',
  'half-only',
  'five-tries',
  'only-new',
  'empty-chart',
] as const
const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)

const characters = [...SCORED.correct]
const BOOK = characters.indexOf('書')
const BORROW = BOOK + 1

const TEXT = { size: 48, pitch: 60, y: 256, englishY: 330 }
const firstX = CENTER.x - (characters.length - 1) / 2 * TEXT.pitch
/** Where the first character stands once the half sentence has moved aside */
const ASIDE_X = 88

/** Left 「書」 of the first film picture, from PairingDiagram: 110 left, 52 up, size 50 */
const filmScale = CELL.width / STAGE.width
const { pairing } = FILM_PICTURES
const FILM_BOOK = {
  x: cellX(0) + (pairing.x - 110 * pairing.scale) * filmScale,
  y: CELL_TOP + (pairing.y - 52 * pairing.scale) * filmScale,
  scale: 50 * pairing.scale * filmScale / TEXT.size,
}

const left = scene.tween({ 'filmstrip': firstX, 'five-tries': ASIDE_X }, { duration: DURATION.move })
const characterX = (i: number) => left.value + i * TEXT.pitch
const lineY = scene.tween({ 'filmstrip': TEXT.y, 'five-tries': 264 }, { duration: DURATION.move })

/** 0 = 「書」 still in the film picture, 1 = in its sentence */
const unfold = scene.tween({ filmstrip: 0, sentence: 1 }, { duration: DURATION.slow })
const book = computed(() => {
  const t = unfold.value
  const mix = (from: number, to: number) => from + (to - from) * t
  return `translate(${mix(FILM_BOOK.x, characterX(BOOK))} ${mix(FILM_BOOK.y, lineY.value)}) scale(${mix(FILM_BOOK.scale, 1)})`
})

/** Number of characters the model has been given */
const known = scene.keyframes({ 'filmstrip': characters.length, 'known-half': BORROW, 'given-borrow': BORROW + 1, 'half-only': BORROW })
/** Index of the character right after the cursor */
const cursorAt = scene.tween({ 'filmstrip': BORROW, 'given-borrow': BORROW + 1, 'half-only': BORROW }, { duration: 500 })
const cursorX = computed(() => characterX(cursorAt.value) - TEXT.pitch / 2)

const hasGivenHalf = computed(() => !scene.since('only-new'))
const isVisible = (i: number) => hasGivenHalf.value
  && scene.since('sentence')
  && (i <= BOOK || !scene.since('half-only'))
</script>

<template>
  <SceneStage>
    <Fade :show="!scene.since('sentence')" :duration="600">
      <Filmstrip :done="4" :focus="null" />
    </Fade>

    <g class="sentence">
      <template v-for="(character, i) in characters" :key="i">
        <Fade v-if="i !== BOOK" :show="isVisible(i)" :dim="i >= known" :dim-to="0.25" :delay="scene.at('sentence') ? 850 + Math.abs(i - BOOK) * 60 : 0">
          <text class="middle" :x="characterX(i)" :y="lineY" dominant-baseline="central">{{ character }}</text>
        </Fade>
      </template>
      <Fade :show="hasGivenHalf">
        <text class="middle" :transform="book" dominant-baseline="central">{{ characters[BOOK] }}</text>
      </Fade>
    </g>
    <Fade :show="scene.at('sentence')" :delay="1300">
      <text class="middle english" :x="CENTER.x" :y="TEXT.englishY">{{ SCORED.english }}</text>
    </Fade>

    <Fade :show="scene.since('known-half') && hasGivenHalf" :delay="scene.at('known-half') ? 400 : 0">
      <line :x1="cursorX" :x2="cursorX" :y1="lineY - 32" :y2="lineY + 32" stroke="var(--google-ink)" stroke-width="3" stroke-linecap="round" />
    </Fade>
    <Fade :show="scene.at('score-borrow')">
      <rect :x="characterX(BORROW) - 24" :y="lineY - 30" width="50" height="60" rx="8" fill="none" stroke="var(--google-ink)" stroke-width="2.5" />
    </Fade>

    <Fade :show="!scene.since('empty-chart')">
      <ContinuationLines :show="scene.since('five-tries')" :judged="scene.since('only-new')" :from-x="cursorX" :from-y="lineY" />
    </Fade>

    <Fade :show="scene.since('empty-chart')" :delay="450">
      <ContinuationChart />
    </Fade>

    <MethodNote :show="scene.since('five-tries')" :judged="scene.since('empty-chart')" />
    <StageNote :show="scene.since('sentence') && !scene.since('empty-chart')" />
  </SceneStage>
</template>

<style scoped>
.sentence {
  font-size: 48px;
  font-weight: 500;
}

.english {
  font-size: 26px;
}
</style>
