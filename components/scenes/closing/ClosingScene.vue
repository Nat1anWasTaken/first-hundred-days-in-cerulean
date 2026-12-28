<script setup lang="ts">
import type { SceneRange } from '../../../composables/useScene'
import { computed } from 'vue'
import { useScene } from '../../../composables/useScene'
import { LANGUAGE_SHARES } from '../../../data/languageShare'
import Filmstrip from '../../geometry/Filmstrip.vue'
import Fade from '../../stage/Fade.vue'
import { CENTER } from '../../stage/layout'
import SceneStage from '../../stage/SceneStage.vue'
import ResearchQuestion from '../shared/ResearchQuestion.vue'
import AnswerChart from './AnswerChart.vue'
import ChineseShareChart from './ChineseShareChart.vue'
import KeyDiscoveries from './KeyDiscoveries.vue'
import QuestionField from './QuestionField.vue'

/**
 * End of the talk: the answer to the first question, the key discoveries,
 * how little Chinese there is in training data and what to do about it, then the camera pulls back from the finished parts until they are lost among all the open questions.
 */
const STEPS = [
  'filmstrip', // prelude: last picture of EnglishAfterCenteringScene
  'question',
  'answer',
  'shuffled',
  'recap-1',
  'recap-2',
  'recap-3',
  'recap-4',
  'share-web',
  'share-models',
  'share-zoom',
  'direction',
  'four-parts',
  'many-questions',
  'q-and-a',
] as const

const props = defineProps<SceneRange>()
const scene = useScene(STEPS, props)

const questionY = scene.tween({ question: 262, answer: 72 })
/** Number of key discoveries on the slide */
const discoveries = scene.keyframes({ 'question': 0, 'recap-1': 1, 'recap-2': 2, 'recap-3': 3, 'recap-4': 4 })
/** Rows of the Chinese share chart, and the right end of its scale in percent */
const shares = scene.keyframes({ 'question': 0, 'share-web': 1, 'share-models': LANGUAGE_SHARES.length })
const shareScale = scene.tween({ 'question': 100, 'share-zoom': 5 }, { duration: 1600 })

/** Size of the pictures once everything is in view */
const FILM_SCALE = 0.26
/** 0 = the pictures fill the slide, 1 = everything is in view */
const pullBack = scene.tween({ 'filmstrip': 0, 'many-questions': 1 }, { duration: 4200 })
/** Clock for the questions, which appear one after another; ends after the last one */
const FIELD_TIME = 4600
const elapsed = scene.tween({ 'filmstrip': 0, 'many-questions': FIELD_TIME }, { duration: FIELD_TIME, ease: t => t })
const zoomAround = (scale: number) => `translate(${CENTER.x} ${CENTER.y}) scale(${scale}) translate(${-CENTER.x} ${-CENTER.y})`
/** Constant perceived speed */
const zoom = computed(() => FILM_SCALE ** (pullBack.value - 1))

/** 「Q&A」 takes the place of the pictures and drives the questions off the slide, ever faster */
const scatter = scene.tween({ 'filmstrip': 0, 'q-and-a': 1 }, {
  duration: 1400,
  // They set off at some speed: starting from rest looks like a hitch after 「Q&A」 has appeared.
  // Stepping back, they come in fast and settle slowly.
  ease: t => scene.forward.value ? 0.4 * t + 0.6 * t ** 2 : 1 - (1 - t) ** 2,
})
</script>

<template>
  <SceneStage>
    <Fade :show="scene.within('question', 'shuffled')" :delay="scene.at('question') ? 300 : 0">
      <ResearchQuestion :y="questionY" :emphasis="scene.since('answer')" />
    </Fade>
    <AnswerChart :show="scene.within('answer', 'shuffled')" :shuffled="scene.since('shuffled')" />
    <Fade :show="scene.within('recap-1', 'recap-4')" :delay="scene.at('recap-1') ? 300 : 0">
      <KeyDiscoveries
        :shown="discoveries"
      />
    </Fade>
    <Fade :show="scene.within('share-web', 'direction')" :delay="scene.at('share-web') ? 300 : 0">
      <ChineseShareChart :shown="shares" :scale-max="shareScale" />
      <Fade :show="scene.at('direction')" :delay="300" :dy="12">
        <text class="t-heading middle" :x="CENTER.x" y="482">如果固定 Transformer，只學一種新語言的 Embedding，</text>
        <text class="t-heading middle" :x="CENTER.x" y="516">最少需要<tspan class="direction">多少資料</tspan>，模型就能用上它？</text>
      </Fade>
    </Fade>

    <g class="camera" :transform="zoomAround(zoom)">
      <Fade :show="scene.at('filmstrip', 'four-parts', 'many-questions')" :delay="scene.at('four-parts') ? 300 : 0">
        <g :transform="zoomAround(FILM_SCALE)">
          <Filmstrip :parts="[1, 2, 4]" :done="3" />
        </g>
      </Fade>
    </g>

    <Fade :show="scene.since('q-and-a')" :duration="300">
      <text class="t-display middle" :x="CENTER.x" :y="CENTER.y" dominant-baseline="central">Q&amp;A</text>
    </Fade>

    <template #html>
      <QuestionField :zoom="zoom" :elapsed="elapsed" :scatter="scatter" />
    </template>
  </SceneStage>
</template>

<style scoped>
.stage-root svg .direction {
  fill: var(--lang-zh-dark);
}

/* Otherwise the browser lays out every text again for each frame of the zoom */
.camera {
  text-rendering: geometricPrecision;
}
</style>
