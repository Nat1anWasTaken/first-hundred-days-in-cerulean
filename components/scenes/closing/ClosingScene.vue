<script setup lang="ts">
import type { SceneRange } from '../../../composables/useScene'
import { computed } from 'vue'
import { useScene } from '../../../composables/useScene'
import Filmstrip from '../../geometry/Filmstrip.vue'
import Fade from '../../stage/Fade.vue'
import { CENTER } from '../../stage/layout'
import SceneStage from '../../stage/SceneStage.vue'
import ResearchQuestion from '../shared/ResearchQuestion.vue'
import AnswerChart from './AnswerChart.vue'
import QuestionField from './QuestionField.vue'

/**
 * End of the talk: the answer to the first question, then the camera pulls back
 * from the four finished parts until they are lost among all the open questions.
 */
const STEPS = [
  'filmstrip', // prelude: last picture of EnglishAfterCenteringScene
  'question',
  'answer',
  'shuffled',
  'four-parts',
  'many-questions',
  'q-and-a',
] as const

const props = defineProps<SceneRange>()
const scene = useScene(STEPS, props)

const questionY = scene.tween({ question: 262, answer: 72 })

/** Size of the four pictures once everything is in view */
const FILM_SCALE = 0.26
/** 0 = the four pictures fill the slide, 1 = everything is in view */
const pullBack = scene.tween({ 'filmstrip': 0, 'many-questions': 1 }, { duration: 4200 })
const zoomAround = (scale: number) => `translate(${CENTER.x} ${CENTER.y}) scale(${scale}) translate(${-CENTER.x} ${-CENTER.y})`
/** Constant perceived speed */
const camera = computed(() => zoomAround(FILM_SCALE ** (pullBack.value - 1)))
</script>

<template>
  <SceneStage>
    <Fade :show="scene.within('question', 'shuffled')" :delay="scene.at('question') ? 300 : 0">
      <ResearchQuestion :y="questionY" :emphasis="scene.since('answer')" />
    </Fade>
    <AnswerChart :show="scene.within('answer', 'shuffled')" :shuffled="scene.since('shuffled')" />

    <g class="camera" :transform="camera">
      <Fade :show="scene.at('filmstrip', 'four-parts', 'many-questions')" :delay="scene.at('four-parts') ? 300 : 0">
        <g :transform="zoomAround(FILM_SCALE)">
          <Filmstrip :done="4" />
        </g>
      </Fade>
      <QuestionField :show="scene.since('many-questions')" :dim="scene.since('q-and-a')" />
    </g>

    <Fade :show="scene.since('q-and-a')" :delay="400">
      <text class="t-display middle" :x="CENTER.x" :y="CENTER.y" dominant-baseline="central">Q&amp;A</text>
    </Fade>
  </SceneStage>
</template>

<style scoped>
/* Otherwise the browser lays out every text again for each frame of the zoom */
.camera {
  text-rendering: geometricPrecision;
}
</style>
