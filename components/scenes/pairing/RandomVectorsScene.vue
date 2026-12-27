<script setup lang="ts">
import type { ModelId } from '../../../data/models'
import type { RainScore, RainView } from './RainScores.vue'
import { computed } from 'vue'
import { useScene } from '../../../composables/useScene'
import { FLORES_LABEL } from '../../../data/geometry'
import { CHINESE_SEGMENTS, RAIN_BAND } from '../../../data/probability'
import { ENGLISH_WORDS } from '../../../data/prompts'
import PairingDiagram from '../../geometry/PairingDiagram.vue'
import ProbabilityBand from '../../geometry/ProbabilityBand.vue'
import Fade from '../../stage/Fade.vue'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import FirstResultChart from '../shared/FirstResultChart.vue'
import PromptPair from '../shared/PromptPair.vue'
import RainSentence from '../shared/RainSentence.vue'
import { LARGE_DIAGRAM } from './layout'
import RainScores from './RainScores.vue'
import RandomTraining from './RandomTraining.vue'

/** Guessing 「雨」 with learned and with random vectors, and what random vectors still tell */
const STEPS = [
  'english-result', // prelude: last picture of FirstResultScene
  'rain-sentence',
  'rain-answer',
  'multilingual-score',
  'frozen-score',
  'random-model',
  'random-trained',
  'random-score',
  'shu-and-rain',
  'second-shu',
] as const

const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)

const view = scene.keyframes<RainView>({
  'english-result': 'three-models',
  'shu-and-rain': 'random-only',
})
const models = scene.keyframes<ModelId[]>({
  'english-result': ['multilingual', 'frozen'],
  'random-model': ['multilingual', 'frozen', 'random'],
  'shu-and-rain': ['random'],
})
const scores = scene.keyframes<RainScore[]>({
  'english-result': [],
  'multilingual-score': ['multilingual'],
  'frozen-score': ['multilingual', 'frozen'],
  'random-score': ['multilingual', 'frozen', 'random'],
  'shu-and-rain': ['random'],
})

const showTask = computed(() => scene.within('rain-sentence', 'random-score'))

/** Chinese candidates next to the sentence; 「雨」 lights up as the right one */
const CANDIDATES = { x: 330, y: 32, width: 560, height: 40 }
/** Colour of the candidates in data/probability.ts; 「雨」 looks the same until it is the answer */
const OTHER_CANDIDATE = RAIN_BAND.find(s => s.id === 'zh-雪')!.color
const candidates = computed(() => {
  const answered = scene.since('rain-answer')
  return RAIN_BAND.map((segment) => {
    const isAnswer = segment.id === 'zh-雨'
    return isAnswer && !answered
      ? { ...segment, color: OTHER_CANDIDATE, darkText: true }
      : { ...segment, dim: answered && !isAnswer }
  })
})

const revealBeats = scene.beats('shu-and-rain', [900, 1500])
const reveal = computed(() => scene.since('second-shu') ? 3 : scene.since('shu-and-rain') ? revealBeats.value : 0)
</script>

<template>
  <SceneStage>
    <RainSentence :show="showTask" :answer="scene.since('rain-answer')" />
    <Fade :show="showTask" :delay="300">
      <ProbabilityBand v-bind="CANDIDATES" :segments="candidates" :zoom="CHINESE_SEGMENTS" />
    </Fade>

    <!-- Below the English chart from the start, so the model names never blink -->
    <RainScores
      :view="view"
      :models="models"
      :scores="scores"
      :show-scale="scene.since('rain-sentence')"
      :quiet-reference="scene.since('random-score')"
    />
    <Fade :show="scene.at('english-result')">
      <FirstResultChart />
    </Fade>
    <RandomTraining :show="scene.within('random-model', 'random-trained')" :trained="scene.since('random-trained')" />

    <PairingDiagram v-bind="LARGE_DIAGRAM" :points="reveal > 0" :reveal="reveal" :lit-repeat="scene.since('second-shu')" />

    <StageNote side="left" :show="scene.at('english-result')">{{ FLORES_LABEL }}</StageNote>
    <StageNote :show="scene.since('rain-sentence')" />
    <template #html>
      <PromptPair layout="line" source="correct" :cursor="ENGLISH_WORDS.length" :show="scene.at('english-result')" />
    </template>
  </SceneStage>
</template>
